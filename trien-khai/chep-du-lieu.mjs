// Chép toàn bộ dữ liệu từ Upstash sang Redis trên máy QCV (qua cổng REST srh), rồi đối chiếu từng khoá.
// Chạy trong container node trên mạng cybersafe_default:
//   docker run --rm --network cybersafe_default -v /srv/cybersafe:/w -w /w --env-file /srv/cybersafe/.env.chep \
//     node:22-alpine node chep-du-lieu.mjs [chep|doi-chieu]
// .env.chep cần: SRC_URL, SRC_TOKEN (Upstash), DST_URL=http://srh:80, DST_TOKEN (= SRH_TOKEN).
// "chep": xoá sạch đích (FLUSHDB) rồi chép; "doi-chieu": chỉ so, không ghi.
import { createHash } from 'node:crypto'

const { SRC_URL, SRC_TOKEN, DST_URL, DST_TOKEN } = process.env
const mode = process.argv[2] || 'doi-chieu'
if (!SRC_URL || !SRC_TOKEN || !DST_URL || !DST_TOKEN) { console.error('thiếu SRC_URL/SRC_TOKEN/DST_URL/DST_TOKEN'); process.exit(2) }

const b64 = s => Buffer.from(s, 'utf8').toString('base64')
const unb64 = v => v == null ? v : Array.isArray(v) ? v.map(unb64) : typeof v === 'string' ? Buffer.from(v, 'base64').toString('utf8') : v

async function pipe(url, token, cmds) {
  if (!cmds.length) return []
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(url.replace(/\/$/, '') + '/pipeline', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'Upstash-Encoding': 'base64' },
        body: JSON.stringify(cmds),
      })
      if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
      const out = await r.json()
      return out.map((x, i) => { if (x.error) throw new Error(`lệnh ${cmds[i][0]} ${cmds[i][1] ?? ''}: ${x.error}`); return x.result })
    } catch (e) {
      if (attempt >= 5) throw e
      await new Promise(res => setTimeout(res, 500 * attempt))
    }
  }
}
const src = cmds => pipe(SRC_URL, SRC_TOKEN, cmds)
const dst = cmds => pipe(DST_URL, DST_TOKEN, cmds)

async function allKeys(run) {
  const keys = []
  let cursor = '0'
  do {
    const [res] = await run([['SCAN', cursor, 'COUNT', '1000']])
    cursor = unb64(res[0]); keys.push(...unb64(res[1]))
  } while (cursor !== '0')
  return [...new Set(keys)].sort()
}

// Đọc khoá thành dạng chuẩn để vừa ghi lại vừa băm.
async function readKeys(run, keys) {
  const out = new Map()
  for (let i = 0; i < keys.length; i += 200) {
    const part = keys.slice(i, i + 200)
    const meta = await run(part.flatMap(k => [['TYPE', k], ['PTTL', k]]))
    const cmds = [], kinds = []
    part.forEach((k, j) => {
      const t = unb64(meta[2 * j])
      kinds.push(t)
      cmds.push(t === 'string' ? ['GET', k] : t === 'hash' ? ['HGETALL', k] : t === 'list' ? ['LRANGE', k, '0', '-1']
        : t === 'set' ? ['SMEMBERS', k] : t === 'zset' ? ['ZRANGE', k, '0', '-1', 'WITHSCORES'] : ['TYPE', k])
    })
    const vals = await run(cmds)
    part.forEach((k, j) => {
      const t = kinds[j]; let v = unb64(vals[j])
      if (t === 'set') v = [...v].sort()
      if (t === 'hash') { const p = []; for (let x = 0; x < v.length; x += 2) p.push([v[x], v[x + 1]]); v = p.sort((a, b) => a[0] < b[0] ? -1 : 1) }
      if (t === 'zset') { const p = []; for (let x = 0; x < v.length; x += 2) p.push([v[x], v[x + 1]]); v = p }
      if (!['string', 'hash', 'list', 'set', 'zset', 'none'].includes(t)) throw new Error(`kiểu chưa hỗ trợ: ${t} (${k})`)
      out.set(k, { t, ttl: Number(meta[2 * j + 1]), v })
    })
  }
  return out
}

const digest = rec => createHash('sha256').update(JSON.stringify([rec.t, rec.v])).digest('hex')

function writeCmds(k, rec) {
  const c = []
  if (rec.t === 'string') c.push(['SET', k, rec.v])
  if (rec.t === 'hash' && rec.v.length) c.push(['HSET', k, ...rec.v.flat()])
  if (rec.t === 'list') for (let i = 0; i < rec.v.length; i += 500) c.push(['RPUSH', k, ...rec.v.slice(i, i + 500)])
  if (rec.t === 'set') for (let i = 0; i < rec.v.length; i += 500) c.push(['SADD', k, ...rec.v.slice(i, i + 500)])
  if (rec.t === 'zset') for (let i = 0; i < rec.v.length; i += 500) c.push(['ZADD', k, ...rec.v.slice(i, i + 500).flatMap(([m, s]) => [s, m])])
  if (rec.ttl > 0) c.push(['PEXPIRE', k, String(rec.ttl)])
  return c
}

const t0 = Date.now()
const keys = await allKeys(src)
console.log(`nguồn: ${keys.length} khoá`)
const data = await readKeys(src, keys)
const byType = {}; for (const r of data.values()) byType[r.t] = (byType[r.t] || 0) + 1
console.log('theo kiểu:', JSON.stringify(byType))

if (mode === 'chep') {
  await dst([['FLUSHDB']])
  let batch = []
  for (const [k, rec] of data) {
    if (rec.t === 'none') continue
    batch.push(...writeCmds(k, rec))
    if (batch.length >= 300) { await dst(batch); batch = [] }
  }
  await dst(batch)
  console.log(`đã chép, ${((Date.now() - t0) / 1000).toFixed(1)} giây`)
}

const dkeys = await allKeys(dst)
const ddata = await readKeys(dst, dkeys)
let same = 0; const diff = []
for (const [k, rec] of data) {
  if (rec.t === 'none') { same++; continue }
  const d = ddata.get(k)
  if (d && digest(d) === digest(rec) && (rec.ttl > 0) === (d.ttl > 0)) same++; else diff.push(k)
}
const extra = dkeys.filter(k => !data.has(k))
console.log(`đối chiếu: khớp ${same}/${data.size}, lệch ${diff.length}, thừa ở đích ${extra.length}`)
if (diff.length) console.log('lệch (20 khoá đầu):', diff.slice(0, 20))
if (extra.length) console.log('thừa (20 khoá đầu):', extra.slice(0, 20))
process.exit(diff.length || extra.length ? 1 : 0)
