// Mở web ở chế độ tiếng Anh (trình duyệt ẩn), bấm thử, báo mọi chữ Việt còn hiện và mọi câu phải nhờ dịch máy.
//   NUXT_FEATURES=cai,phim,nhi,src,gopy,en NUXT_ADMIN_PASSWORD=x npx nuxt dev --port 3123
//   node scripts/soi-en.mjs --url http://localhost:3123 --admin x [--luot 6] [--anh thư-mục]
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, VI } from './i18n-chuoi.mjs'

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d }
const URL0 = arg('url', 'http://localhost:3123'), LUOT = +arg('luot', 6), ANH = arg('anh', join(ROOT, '.cache/soi-en'))
const { chromium } = createRequire(join(ROOT, '.tools/package.json'))('playwright')
mkdirSync(ANH, { recursive: true })
const BARE = /\b(khong|duoc|tai khoan|chuyen khoan|vui long|quy khach|xong|lam lai|tiep tuc)\b/i
const sot = new Map(), may = new Map()
const ghi = (m, where, s) => { if (!m.has(s)) m.set(s, where) }

const b = await chromium.launch({ headless: true })
async function mo(opt = {}) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, ...opt })
  await ctx.addInitScript(age => {
    if (!localStorage.getItem('tinhtao:v2')) localStorage.setItem('tinhtao:v2', JSON.stringify({ settings: { sound: false, speak: false, size: 'md', lang: 'en' }, profile: { age, consent: false, slow: false, asked: true }, player: 'p_soien' }))
  }, opt.tuoi ?? '18-59')
  const p = await ctx.newPage()
  p.on('request', r => { if (r.url().endsWith('/api/dich')) for (const s of r.postDataJSON()?.q ?? []) ghi(may, new URL(p.url()).pathname, s) })
  return p
}
async function soi(p, where) {
  const got = await p.evaluate(({ vi, bare }) => {
    const V = new RegExp(vi, 'i'), B = new RegExp(bare, 'i'), out = []
    const hit = s => s && (V.test(s) || B.test(s)), skip = el => el?.closest('.lang, .lang-menu, script, style, noscript, .m.user')
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let n; (n = w.nextNode());) if (hit(n.nodeValue) && !skip(n.parentElement)) out.push(n.nodeValue.trim())
    for (const el of document.querySelectorAll('[alt],[title],[aria-label],[placeholder]')) for (const a of ['alt', 'title', 'aria-label', 'placeholder']) if (hit(el.getAttribute(a)) && !skip(el)) out.push(`@${a} ${el.getAttribute(a)}`)
    if (hit(document.title)) out.push('@tab ' + document.title)
    return out
  }, { vi: VI.source, bare: BARE.source }).catch(() => [])
  for (const s of got) ghi(sot, where, s.slice(0, 160))
}
const anh = (p, ten, full = false) => p.screenshot({ path: join(ANH, ten + '.png'), fullPage: full }).catch(() => {})
const di = async (p, path) => { await p.goto(URL0 + path, { waitUntil: 'networkidle', timeout: 60_000 }).catch(() => {}); await p.waitForTimeout(900) }

// 1. mọi trang
const p = await mo()
for (const path of ['/gioi-thieu', '/', '/chao', '/hang-ngay', '/thu-thach', '/ho-so', '/xep-hang', '/hoi', '/ve-cybersafe', '/chinh-sach', '/khao-sat', '/phim', '/phim?c=1', '/giai-lao?nut=1-3', '/khong-co-trang-nay']) {
  await di(p, path); await soi(p, path); await anh(p, 'trang-' + (path.replace(/[^a-z0-9-]+/gi, '_') || 'nha'))
  for (let y = 0; y < 24; y++) { await p.mouse.wheel(0, 700); await p.waitForTimeout(120); if (y % 3 === 2) await soi(p, path) }
}
await p.context().close()
{ // trang giới thiệu của khách mới, và các bước chào
  const k = await mo(); await k.addInitScript(() => localStorage.setItem('tinhtao:v2', JSON.stringify({ settings: { lang: 'en', sound: false, speak: false } })))
  await di(k, '/'); await soi(k, 'landing'); await anh(k, 'landing')
  for (let y = 0; y < 12; y++) { await k.mouse.wheel(0, 700); await k.waitForTimeout(150); await soi(k, 'landing') }
  await k.context().close()
}

// 2. chơi thử: bấm ngẫu nhiên trong lượt
const bam = async (q, where, buoc, chup) => {
  for (let i = 0; i < buoc; i++) {
    await soi(q, where)
    if (chup && i % 6 === 2) await anh(q, `${chup}-${i}`)
    const hs = await q.$$('button:not([disabled]):visible, [role=button]:visible')
    const ok = []
    for (const h of hs.slice(0, 40)) { const t = await h.evaluate(e => `${e.className} ${e.getAttribute('aria-label') ?? ''} ${e.textContent}`).catch(() => 'x lang'); if (!/lang|Quit|Close|Exit|sound|Sound|Menu|share|Log ?out|SOS/i.test(t)) ok.push(h) }
    if (!ok.length) { await q.waitForTimeout(600); continue }
    const h = Math.random() < 0.45 ? ok.at(-1) : ok[Math.floor(Math.random() * ok.length)]
    await h.click({ timeout: 900 }).catch(() => {})
    await q.waitForTimeout(350)
    if (!/choi|giai-lao|pre-test|chao|phim/.test(q.url())) break
  }
}
const BAI = ['/choi?bai=1-0', '/choi?bai=1-0', '/giai-lao?nut=1-3', '/choi?che-do=thich-ung', '/choi?che-do=60s', '/chao', '/phim?c=2', '/choi?bai=1-0']
for (let i = 0; i < LUOT; i++) for (const [j, path] of BAI.entries()) {
  const q = await mo({ tuoi: ['18-59', '13-17', '60+', '<13'][(i + j) % 4], ...(j % 2 ? { viewport: { width: 390, height: 844 } } : {}) })
  await di(q, path); await bam(q, path, 45, i ? '' : `choi${j}`); await q.context().close()
}

// 3. bài khảo sát: giả trạng thái cần làm, không ghi gì lên máy chủ
for (const need of ['pre', 'mid', 'post']) {
  const q = await mo(), st = { research: false, asked: true, need, pre: null, mid: null, post: null, midAt: null, dueAt: null }
  await q.route('**/api/pretest**', r => r.fulfill({ json: st })); await q.route('**/api/pretest/**', r => r.fulfill({ json: { ok: true } }))
  await q.route('**/api/session**', r => r.fulfill({ json: { user: { uid: 'soi', name: 'Test', email: 'a@b.c' }, features: { cai: true, phim: true, nhi: true, src: true, gopy: true, en: true }, pretest: st, progress: null } }))
  await di(q, '/pre-test'); await anh(q, `khao-sat-${need}`)
  for (let i = 0; i < 90; i++) {
    await soi(q, `/pre-test ${need}`); if (i === 20 || i === 70) await anh(q, `khao-sat-${need}-${i}`)
    await q.keyboard.press('1'); await q.waitForTimeout(120)
    const n = await q.$$('button:not([disabled]):visible'); for (const h of n.reverse()) if (/next|start|continue|begin|skip|go to/i.test(await h.textContent().catch(() => ''))) { await h.click({ timeout: 700 }).catch(() => {}); break }
    await q.waitForTimeout(260)
  }
  console.log(need, 'tới:', (await q.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 120))
  await q.context().close()
}

// 4. trang quản trị
if (arg('admin')) {
  const q = await mo(); await di(q, '/admin'); await soi(q, '/admin')
  await q.fill('input[type=password]', arg('admin')); await q.keyboard.press('Enter'); await q.waitForTimeout(2500)
  const n = (await q.$$('[role=tab]')).length
  for (let i = 0; i < n; i++) { await (await q.$$('[role=tab]'))[i]?.click().catch(() => {}); await q.waitForTimeout(1200); for (const d of await q.$$('details:not([open]) > summary')) await d.click({ timeout: 500 }).catch(() => {}); await soi(q, `/admin tab ${i}`); await anh(q, `admin-${i}`, true) }
  console.log('admin tab', n)
  await q.context().close()
}
await b.close()
console.log(`còn chữ Việt: ${sot.size}`); for (const [s, w] of [...sot].slice(0, 60)) console.log(`  ${w}: ${s}`)
console.log(`phải dịch máy: ${may.size}`); for (const [s, w] of [...may].slice(0, 40)) console.log(`  ${w}: ${s.slice(0, 160)}`)
process.exit(sot.size || may.size ? 1 : 0)
