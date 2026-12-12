import { createHash, scryptSync } from 'node:crypto'

const arg = Object.fromEntries(process.argv.slice(2).map(s => s.split('=')))
const N = +(arg.N ?? 100), RAMP = +(arg.RAMP ?? 30) * 1000, LESSONS = +(arg.LESSONS ?? 2), ACC = +(arg.ACC ?? 0.7), REG = +(arg.REG ?? 0.2)
const IPMODE = arg.IP ?? 'unique', [T0, T1] = (arg.THINK ?? '4000-12000').split('-').map(Number)
const BASE = arg.BASE ?? 'http://127.0.0.1:3100', KV = arg.KV ?? 'http://127.0.0.1:8079', TIMEOUT = 15_000
const sleep = ms => new Promise(r => setTimeout(r, ms))
const rnd = (a, b) => a + Math.random() * (b - a)

const lat = {}, codes = {}, errs = {}
const note = (ep, ms, code) => { (lat[ep] ??= []).push(ms); const k = `${ep} ${code}`; codes[k] = (codes[k] ?? 0) + 1 }

async function call(p, ep, method = 'GET', body) {
  const t = performance.now()
  try {
    const r = await fetch(BASE + ep, {
      method, signal: AbortSignal.timeout(TIMEOUT),
      headers: { 'content-type': 'application/json', 'x-forwarded-for': p.ip, ...(p.cookie ? { cookie: p.cookie } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
    const sc = r.headers.getSetCookie?.() ?? []
    for (const c of sc) if (c.startsWith('tt-user=')) p.cookie = c.split(';')[0]
    const txt = await r.text()
    note(ep, performance.now() - t, r.status)
    let data = null; try { data = JSON.parse(txt) } catch {}
    return { status: r.status, data }
  } catch (e) {
    const k = `${ep} ${e.name}`; errs[k] = (errs[k] ?? 0) + 1
    note(ep, performance.now() - t, 'ERR')
    return { status: 0, data: null }
  }
}

function detailFor(it) {
  if (it.kind === 'call' || it.kind === 'branch') return { timeout: true }
  if (it.kind === 'choice') return { picked: Math.floor(Math.random() * (it.choices?.length ?? 3)) }
  if (it.kind === 'inbox') return { saidScam: Math.random() < 0.6 }
  if (it.kind === 'order') return { order: (it.steps ?? []).map((_, i) => i).sort(() => Math.random() - 0.5) }
  return { picked: [] }
}

async function lesson(p) {
  const r = await call(p, '/api/run', 'POST', { mode: 'bai', lesson: '1-0', guest: p.acc ? undefined : { did: [], wrong: [], age: '13-17', player: p.player } })
  if (r.status !== 200) return
  const { id, items } = r.data
  const queue = items.map((it, ri) => ({ it, ri, retry: false }))
  let n = 0
  while (queue.length) {
    const q = queue.shift()
    await sleep(rnd(T0, T1))
    let a
    for (let k = 0; k < 4; k++) { a = await call(p, '/api/run/answer', 'POST', { id, ri: q.ri, detail: detailFor(q.it), h: false, n, have: items.length }); if (a.status !== 429) break; await sleep(1600) }
    if (a.status !== 200) break
    n++; p.ev += 2
    if (!a.data.correct && !q.retry) queue.push({ ...q, retry: true })
  }
  await sleep(rnd(800, 2000))
  const events = p.consent ? Array.from({ length: p.ev }, () => ({ t: new Date().toISOString(), type: 'answer', mode: 'bai', lesson: '1-0', item: 'x', kind: 'choice', correct: true, rtMs: 6000, hearts: 3, combo: 1 })) : []
  const e = await call(p, '/api/run/end', 'POST', { id, player: p.player, age: '13-17', events, ctx: {}, progress: p.acc ? undefined : {} })
  if (e.data?.ev) p.ev = 0
  if (Math.random() < 0.3) await call(p, '/api/rank?p=week')
  await sleep(rnd(5000, 15000))
}

async function player(i) {
  const ip = IPMODE === 'single' ? '10.0.0.1' : IPMODE === 'class' ? `10.0.${Math.floor(i / 40)}.1` : `10.${i >> 16 & 255}.${i >> 8 & 255}.${i & 255}`
  const p = { i, ip, acc: Math.random() < ACC, consent: Math.random() < 0.7, player: 'p_' + (1e6 + i).toString(36), ev: 0, cookie: '' }
  await call(p, '/api/session?v=1')
  if (p.acc) {
    const reg = Math.random() < REG
    const r = reg ? await call(p, '/api/auth/register', 'POST', { name: `Bot ${i} ${Date.now() % 1e6}`, password: 'matkhau123' })
      : await call(p, '/api/auth/login', 'POST', { ident: Math.random() < 0.5 ? `hs${i}@bench.test` : `Học sinh ${i}`, password: 'matkhau123' })
    if (r.status !== 200) p.acc = false
  }
  for (let l = 0; l < LESSONS; l++) await lesson(p)
}

const salt = Buffer.alloc(16, 7), pass = `scrypt$${salt.toString('hex')}$${scryptSync('matkhau123', salt, 64).toString('hex')}`
const uid = e => 'e_' + createHash('sha256').update('u:' + e).digest().toString('hex').slice(0, 20)
for (let i = 0; i < N; i += 200) {
  const cmds = []
  for (let j = i; j < Math.min(N, i + 200); j++) { const email = `hs${j}@bench.test`, u = uid(email); cmds.push(['SET', `users:${u}`, JSON.stringify({ uid: u, email, name: `Học sinh ${j}`, pass, created: Date.now() })]) }
  await fetch(KV + '/pipeline', { method: 'POST', body: JSON.stringify(cmds) })
}
await fetch(BASE + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.255.255.254' }, body: JSON.stringify({ ident: 'Học sinh 0', password: 'sai' }) })
await fetch(BASE + '/api/rank?p=week', { headers: { 'x-forwarded-for': '10.255.255.254' } })
await fetch(KV + '/__reset')

const t0 = Date.now()
const live = { n: 0, max: 0 }
const all = []
for (let i = 0; i < N; i++) {
  all.push((async () => { await sleep(RAMP * i / N); live.n++; live.max = Math.max(live.max, live.n); try { await player(i) } finally { live.n-- } })())
}
const tick = setInterval(() => process.stderr.write(`  t=${((Date.now() - t0) / 1000).toFixed(0)}s đang chơi=${live.n}\n`), 15000)
await Promise.all(all)
clearInterval(tick)

const ends = codes['/api/run/end 200'] ?? 0
const q = (a, x) => { const s = [...a].sort((m, n) => m - n); return s[Math.min(s.length - 1, Math.floor(s.length * x))] ?? 0 }
const kv = await (await fetch(KV + '/__stats')).json()
const report = { N, IPMODE, LESSONS, durS: (Date.now() - t0) / 1000, peakLive: live.max, endpoints: {}, codes, errs, kv }
let total = 0, bad = 0
for (const [ep, a] of Object.entries(lat)) { report.endpoints[ep] = { n: a.length, p50: Math.round(q(a, 0.5)), p95: Math.round(q(a, 0.95)), p99: Math.round(q(a, 0.99)), max: Math.round(Math.max(...a)) }; total += a.length }
for (const [k, v] of Object.entries(codes)) if (!/ 200$/.test(k)) bad += v
report.total = total; report.errorRate = +(bad / total * 100).toFixed(2)
report.kvCmdsTotal = Object.values(kv.cmds).reduce((a, b) => a + b, 0)
report.lessons = ends
report.cmdsPerLesson = +(report.kvCmdsTotal / ends).toFixed(1)
report.bytesPerLesson = Math.round((kv.bytesIn + kv.bytesOut) / ends)
report.callsPerLesson = +(total / ends).toFixed(2)
console.log(JSON.stringify(report, null, 1))
process.exit(0)
