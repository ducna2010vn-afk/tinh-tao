import http from 'node:http'
import { fileURLToPath } from 'node:url'

const glob = (p) => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$')
const b64 = (v) => typeof v === 'string' ? Buffer.from(v).toString('base64') : Array.isArray(v) ? v.map(b64) : v

export function startMock(port = 8079, lat = 3) {
  const db = new Map()
  let stats = { cmds: {}, http: 0, bytesIn: 0, bytesOut: 0 }
  const alive = (k) => { const e = db.get(k); if (!e) return null; if (e.exp && e.exp <= Date.now()) { db.delete(k); return null } return e }
  const of = (k, make) => { let e = alive(k); if (!e) { e = { v: make() }; db.set(k, e) } return e }
  const zsorted = (z) => [...z.entries()].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1))

  function run(cmd) {
    const [name, ...a] = cmd.map(String)
    const c = name.toLowerCase()
    stats.cmds[c] = (stats.cmds[c] ?? 0) + 1
    switch (c) {
      case 'get': { const e = alive(a[0]); return e ? e.v : null }
      case 'getdel': { const e = alive(a[0]); db.delete(a[0]); return e ? e.v : null }
      case 'set': {
        let exp, nx = false, xx = false
        for (let i = 2; i < a.length; i++) {
          const o = a[i].toLowerCase()
          if (o === 'ex') exp = Date.now() + Number(a[++i]) * 1000
          else if (o === 'px') exp = Date.now() + Number(a[++i])
          else if (o === 'nx') nx = true
          else if (o === 'xx') xx = true
        }
        if (nx && alive(a[0])) return null
        if (xx && !alive(a[0])) return null
        db.set(a[0], { v: a[1], exp }); return 'OK'
      }
      case 'mget': return a.map(k => { const v = alive(k)?.v; return typeof v === 'string' ? v : null })
      case 'del': { let n = 0; for (const k of a) if (alive(k)) { db.delete(k); n++ } return n }
      case 'exists': return a.filter(k => alive(k)).length
      case 'incr': case 'incrby': {
        const e = alive(a[0]), n = Number(e?.v ?? 0) + (c === 'incr' ? 1 : Number(a[1]))
        db.set(a[0], { v: String(n), exp: e?.exp }); return n
      }
      case 'pexpire': case 'expire': { const e = alive(a[0]); if (!e) return 0; e.exp = Date.now() + Number(a[1]) * (c === 'expire' ? 1000 : 1); return 1 }
      case 'ttl': { const e = alive(a[0]); return !e ? -2 : e.exp ? Math.ceil((e.exp - Date.now()) / 1000) : -1 }
      case 'sadd': { const e = of(a[0], () => new Set()); let n = 0; for (const m of a.slice(1)) if (!e.v.has(m)) { e.v.add(m); n++ } return n }
      case 'srem': { const e = alive(a[0]); let n = 0; if (e) for (const m of a.slice(1)) if (e.v.delete(m)) n++; return n }
      case 'scard': return alive(a[0])?.v.size ?? 0
      case 'smembers': return [...(alive(a[0])?.v ?? [])]
      case 'srandmember': { const m = [...(alive(a[0])?.v ?? [])]; return m.length ? m[Math.floor(Math.random() * m.length)] : null }
      case 'zadd': {
        const e = of(a[0], () => new Map()); let i = 1, gt = false, lt = false, nx = false, xx = false, n = 0
        for (; i < a.length; i++) { const o = a[i].toLowerCase(); if (o === 'gt') gt = true; else if (o === 'lt') lt = true; else if (o === 'nx') nx = true; else if (o === 'xx') xx = true; else if (o !== 'ch') break }
        for (; i + 1 < a.length; i += 2) {
          const s = Number(a[i]), m = a[i + 1], old = e.v.get(m)
          if (old === undefined) { if (!xx) { e.v.set(m, s); n++ } continue }
          if (nx || (gt && s <= old) || (lt && s >= old)) continue
          e.v.set(m, s)
        }
        return n
      }
      case 'zincrby': { const e = of(a[0], () => new Map()), s = (e.v.get(a[2]) ?? 0) + Number(a[1]); e.v.set(a[2], s); return String(s) }
      case 'zscore': { const s = alive(a[0])?.v.get(a[1]); return s === undefined ? null : String(s) }
      case 'zrange': {
        const z = zsorted(alive(a[0])?.v ?? new Map()), ws = a.some(x => x.toLowerCase() === 'withscores')
        let lo = Number(a[1]), hi = Number(a[2]); if (lo < 0) lo += z.length; if (hi < 0) hi += z.length
        return z.slice(lo, hi + 1).flatMap(([m, s]) => ws ? [m, String(s)] : [m])
      }
      case 'zunion': {
        const n = Number(a[0]), keys = a.slice(1, 1 + n), ws = a.some(x => x.toLowerCase() === 'withscores'), sum = new Map()
        for (const k of keys) for (const [m, s] of alive(k)?.v ?? []) sum.set(m, (sum.get(m) ?? 0) + s)
        return zsorted(sum).flatMap(([m, s]) => ws ? [m, String(s)] : [m])
      }
      case 'hset': { const e = of(a[0], () => new Map()); let n = 0; for (let i = 1; i + 1 < a.length; i += 2) { if (!e.v.has(a[i])) n++; e.v.set(a[i], a[i + 1]) } return n }
      case 'hget': return alive(a[0])?.v.get(a[1]) ?? null
      case 'hincrby': { const e = of(a[0], () => new Map()); const v = Number(e.v.get(a[1]) ?? 0) + Number(a[2]); e.v.set(a[1], String(v)); return v }
      case 'hgetall': { const e = alive(a[0]); return e ? [...e.v].flat() : [] }
      case 'hdel': { const e = alive(a[0]); let n = 0; for (const f of a.slice(1)) if (e?.v.delete(f)) n++; return n }
      case 'ltrim': {
        const e = alive(a[0]); if (!e) return 'OK'; let lo = Number(a[1]), hi = Number(a[2]); if (lo < 0) lo += e.v.length; if (hi < 0) hi += e.v.length
        e.v = e.v.slice(Math.max(lo, 0), hi + 1); return 'OK'
      }
      case 'zrem': { const e = alive(a[0]); let n = 0; for (const m of a.slice(1)) if (e?.v.delete(m)) n++; return n }
      case 'sismember': return alive(a[0])?.v.has(a[1]) ? 1 : 0
      case 'hexists': return alive(a[0])?.v.has(a[1]) ? 1 : 0
      case 'hmget': return a.slice(1).map(f => alive(a[0])?.v.get(f) ?? null)
      case 'rpush': { const e = of(a[0], () => []); e.v.push(...a.slice(1)); return e.v.length }
      case 'llen': return alive(a[0])?.v.length ?? 0
      case 'lrange': {
        const l = alive(a[0])?.v ?? []; let lo = Number(a[1]), hi = Number(a[2]); if (lo < 0) lo += l.length; if (hi < 0) hi += l.length
        return l.slice(lo, hi + 1)
      }
      case 'scan': {
        let cur = Number(a[0]), match = '*', count = 10
        for (let i = 1; i < a.length; i++) { const o = a[i].toLowerCase(); if (o === 'match') match = a[++i]; else if (o === 'count') count = Number(a[++i]) }
        const keys = [...db.keys()], re = glob(match), out = []
        const end = Math.min(cur + count, keys.length)
        for (let i = cur; i < end; i++) if (re.test(keys[i]) && alive(keys[i])) out.push(keys[i])
        return [end >= keys.length ? '0' : String(end), out]
      }
      case 'keys': { const re = glob(a[0]); return [...db.keys()].filter(k => re.test(k) && alive(k)) }
      case 'flushdb': case 'flushall': db.clear(); return 'OK'
      case 'dbsize': return db.size
      default: throw new Error('ERR unknown command ' + c)
    }
  }
  const exec = (cmd, enc) => { try { const r = run(cmd); return { result: enc ? b64(r) : r } } catch (e) { return { error: e.message } } }

  const server = http.createServer((req, res) => {
    let body = ''
    req.on('data', d => (body += d))
    req.on('end', () => {
      if (req.url === '/__stats') { res.end(JSON.stringify({ ...stats, keys: db.size })); return }
      if (req.url === '/__reset') { stats = { cmds: {}, http: 0, bytesIn: 0, bytesOut: 0 }; res.end('{}'); return }
      if (req.url === '/__flush') { db.clear(); res.end('{}'); return }
      stats.http++; stats.bytesIn += body.length
      const enc = /base64/i.test(req.headers['upstash-encoding'] ?? '')
      const p = JSON.parse(body || '[]')
      const out = req.url.startsWith('/pipeline') || req.url.startsWith('/multi-exec') ? p.map(c => exec(c, enc)) : exec(p, enc)
      const s = JSON.stringify(out)
      stats.bytesOut += s.length
      setTimeout(() => { res.setHeader('content-type', 'application/json'); res.end(s) }, lat)
    })
  })
  return new Promise(ok => server.listen(port, () => ok({ server, db, port: server.address().port, stats: () => stats, close: () => server.close() })))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [port = 8079, lat = 3] = process.argv.slice(2).map(Number)
  await startMock(port, lat)
  console.log('kho giả Upstash', port, 'độ trễ', lat, 'ms')
}
