import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname
let pw
try { pw = createRequire(join(ROOT, '.tools/package.json'))('playwright') } catch {
  console.error('Thiếu Playwright. Chạy:\n  npm i --prefix .tools playwright@1\n  npx --prefix .tools playwright install webkit chromium')
  process.exit(2)
}

const argv = process.argv.slice(2)
const opt = { url: 'http://localhost:3000', lang: 'vi', tuoi: '18-59', may: 'webkit', chi: '', so: '' }
const pos = []
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]
  if (a.startsWith('--')) opt[a.slice(2)] = argv[++i] ?? ''
  else pos.push(a)
}
const mode = pos[0] ?? ''

export const SIZES = [[320, 568], [360, 800], [390, 844], [430, 932], [844, 390], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]]
const PAGES = ['/', '/chao', '/choi?bai=1-0', '/giai-lao?nut=1-3', '/hang-ngay', '/thu-thach', '/ho-so', '/xep-hang', '/hoi', '/gioi-thieu', '/ve-cybersafe', '/chinh-sach', '/phim?c=1']
const fileOf = p => { const n = p.split('?')[0].slice(1) || 'index'; return join(ROOT, 'app/pages', n + '.vue') }
const slug = p => (p.split('?')[0].slice(1) || 'trang-chu') + (p.includes('?') ? '-' + p.split('?')[1].replace(/[^a-z0-9]+/gi, '-') : '')

const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-')
const OUT = join(ROOT, '.cache/man-hinh', stamp + (mode ? '-' + mode : ''))

const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i

function checks({ lang, src }) {
  const path = el => {
    const out = []
    for (let e = el, i = 0; e && e !== document.body && i < 4; e = e.parentElement, i++) {
      const c = [...e.classList].slice(0, 2).map(x => '.' + x).join('')
      out.unshift(e.tagName.toLowerCase() + c)
    }
    return out.join(' > ')
  }
  const shown = el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0 && r.width > 2 && r.height > 2 && !el.closest('[aria-hidden=true], [inert], [data-bleed]') }
  const W = innerWidth, all = [...document.body.querySelectorAll('*')].filter(shown)
  const tran = []
  if (document.documentElement.scrollWidth > W + 1) {
    const over = all.filter(e => e.getBoundingClientRect().right > W + 1)
    for (const e of over.filter(e => ![...e.children].some(c => over.includes(c))).slice(0, 5)) tran.push({ sel: path(e), phai: Math.round(e.getBoundingClientRect().right) })
  }
  const taps = all.filter(e => e.matches('button, a[href], [role=button], input, select, textarea, label[for]') && getComputedStyle(e).display !== 'inline' && !e.closest('p') && !(e.matches('input') && e.closest('label')))
  const nho = taps.map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => Math.min(r.width, r.height) < 44).slice(0, 10).map(([e, r]) => ({ sel: path(e), w: Math.round(r.width), h: Math.round(r.height) }))
  const ngoai = taps.map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => (r.left < -1 && r.right > 0) || (r.right > W + 1 && r.left < W)).slice(0, 5).map(([e]) => ({ sel: path(e) }))
  const cat = all.filter(e => {
    const s = getComputedStyle(e)
    if (s.textOverflow === 'ellipsis' || (s.webkitLineClamp && s.webkitLineClamp !== 'none')) return false
    if (!/hidden|clip/.test(s.overflowX + s.overflowY)) return false
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return false
    if (e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1) return false
    const box = e.getBoundingClientRect(), rg = document.createRange()
    rg.selectNodeContents(e)
    const t = rg.getBoundingClientRect()
    return t.left < box.left - 1 || t.right > box.right + 1 || t.top < box.top - 1 || t.bottom > box.bottom + 1
  }).slice(0, 5).map(e => ({ sel: path(e) }))
  const out = { tran, nho, cat, ngoai }
  if (lang === 'en') {
    const re = new RegExp(src, 'i'), seen = new Set()
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let n; (n = walk.nextNode());) {
      const t = n.textContent.trim()
      if (t && re.test(t) && n.parentElement && shown(n.parentElement)) seen.add(t.slice(0, 80))
    }
    out.viet = [...seen].slice(0, 20)
  }
  return out
}

async function shoot(browser, pages, sizes) {
  const rows = []
  for (const [w, h] of sizes) {
    const mobile = w <= 932
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 2 : 1, ...(opt.may === 'webkit' || mobile ? { isMobile: mobile && opt.may !== 'firefox', hasTouch: mobile } : {}) })
    if (opt.lang === 'en') await ctx.addCookies([{ name: 'lang', value: 'en', url: opt.url }])
    await ctx.addInitScript(([age, lang]) => {
      if (location.pathname === '/chao') return
      if (!localStorage.getItem('tinhtao:v2')) localStorage.setItem('tinhtao:v2', JSON.stringify({ settings: { sound: false, speak: false, size: 'md', lang }, profile: { age, consent: false, slow: false, asked: true }, player: 'p_chupman' }))
    }, [opt.tuoi, opt.lang])
    const page = await ctx.newPage()
    let errs = []
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)) })
    page.on('pageerror', e => errs.push(String(e.message).slice(0, 200)))
    for (const p of pages) {
      errs = []
      await page.goto(opt.url + p, { waitUntil: 'networkidle', timeout: 45_000 }).catch(e => errs.push('goto: ' + e.message.slice(0, 120)))
      await page.waitForTimeout(700)
      const r = await page.evaluate(checks, { lang: opt.lang, src: VI.source }).catch(e => ({ tran: [], nho: [], cat: [], ngoai: [], eval: e.message }))
      const file = `${slug(p)}@${w}x${h}.png`
      await page.screenshot({ path: join(OUT, file) }).catch(() => {})
      rows.push({ url: p, may: opt.may, w, h, file, ...r, loi: errs })
    }
    await ctx.close()
  }
  return rows
}

const keysOf = r => ['tran', 'nho', 'cat', 'ngoai', 'loi', 'viet'].flatMap(t => (r[t] ?? []).map(x => `${r.url}|${r.w}x${r.h}|${t}|${typeof x === 'string' ? x : x.sel}`))

async function sheet(browser, rows) {
  const bad = r => keysOf(r).length > 0
  const html = `<!doctype html><meta charset="utf-8"><style>body{font:12px system-ui;margin:12px;background:#111;color:#eee}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}figure{margin:0;background:#222;padding:4px;border:2px solid #222}figure.x{border-color:#e2583e}img{width:100%;height:120px;object-fit:cover;object-position:top}figcaption{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style><div class="g">${rows.map(r => `<figure class="${bad(r) ? 'x' : ''}"><img src="${r.file}"><figcaption>${r.url} ${r.w}x${r.h}</figcaption></figure>`).join('')}</div>`
  writeFileSync(join(OUT, 'tong.html'), html)
  const p = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage()
  await p.goto('file://' + join(OUT, 'tong.html'), { waitUntil: 'load' })
  await p.waitForFunction(() => [...document.images].every(i => i.complete), null, { timeout: 30_000 }).catch(() => {})
  await p.screenshot({ path: join(OUT, 'tong.png'), fullPage: true })
}

async function main() {
  try { await fetch(opt.url, { signal: AbortSignal.timeout(8000) }) } catch { console.error(`Không mở được ${opt.url}. Chạy máy chủ dev hoặc bản build trước.`); process.exit(2) }
  mkdirSync(OUT, { recursive: true })
  const browser = await pw[opt.may].launch()
  let pages = PAGES, sizes = SIZES
  if (mode === 'phim' || mode === 'hoat-anh' || mode === 'bo-anh') {
    const extra = await import('./chup-man-che-do.mjs').catch(() => null)
    if (!extra) { console.error(`Chế độ "${mode}" chưa có.`); process.exit(2) }
    await extra.run({ mode, opt, browser, OUT, ROOT })
    await browser.close()
    console.log('Kết quả: ' + OUT)
    return
  }
  if (opt.chi) pages = opt.chi.split(',')
  const skipped = pages.filter(p => !existsSync(fileOf(p)))
  pages = pages.filter(p => existsSync(fileOf(p)))
  if (skipped.length) console.log('Bỏ qua (chưa có trang): ' + skipped.join(', '))
  const rows = await shoot(browser, pages, sizes)
  writeFileSync(join(OUT, 'bao-cao.json'), JSON.stringify(rows, null, 1))
  await sheet(browser, rows)
  await browser.close()
  const old = opt.so ? new Set(JSON.parse(readFileSync(join(opt.so, 'bao-cao.json'), 'utf8')).flatMap(keysOf)) : null
  const keys = rows.flatMap(keysOf).filter(k => !old || !old.has(k))
  const n = t => keys.filter(k => k.split('|')[2] === t).length
  console.log(`${pages.length} trang × ${sizes.length} cỡ${old ? ' (chỉ lỗi mới)' : ''}: ${n('tran')} lỗi tràn, ${n('nho')} nút nhỏ, ${n('cat')} chữ bị cắt, ${n('ngoai')} nút ngoài màn, ${n('loi')} lỗi console${opt.lang === 'en' ? `, ${n('viet')} chữ tiếng Việt lọt` : ''}`)
  console.log('Kết quả: ' + OUT)
  process.exit(keys.length ? 1 : 0)
}
main()
