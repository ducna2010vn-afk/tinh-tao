import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const POSES = ['idle', 'phone', 'surprised', 'worried', 'think', 'relieved', 'no', 'point']
const CAST = ['be', 'teen', 'teen-nam', 'nguoi-lon', 'nguoi-lon-nu', 'ba']
const AT = [0, 120, 260, 420, 700, 1500]
const BEATS = ['mo', 'toi', 'soi', 'chon', 'nho']

async function context(browser, opt, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } })
  await ctx.addInitScript(([age]) => {
    if (!localStorage.getItem('tinhtao:v2')) localStorage.setItem('tinhtao:v2', JSON.stringify({ settings: { sound: false, speak: false, size: 'md' }, profile: { age, consent: false, slow: false, asked: true }, player: 'p_chupman' }))
  }, [opt.tuoi])
  return ctx
}

async function sheet(browser, file, rows, cols, imgs, label) {
  const p = await browser.newPage({ viewport: { width: 150 * cols.length + 120, height: 200 } })
  const cell = f => `<img src="data:image/png;base64,${readFileSync(f).toString('base64')}">`
  const html = `<style>body{margin:8px;font:12px system-ui;background:#fff}table{border-collapse:collapse}td{padding:2px;text-align:center}img{width:146px;display:block;background:#e3f6fc}</style><table><tr><td></td>${cols.map(c => `<td>${c}</td>`).join('')}</tr>${rows.map(r => `<tr><td>${label(r)}</td>${cols.map(c => `<td>${cell(imgs(r, c))}</td>`).join('')}</tr>`).join('')}</table>`
  await p.setContent(html)
  await p.screenshot({ path: file, fullPage: true })
  await p.close()
}

async function hoatAnh({ opt, browser, OUT }) {
  const ctx = await context(browser, opt, 360, 520)
  const errs = []
  for (const who of opt.chi ? opt.chi.split(',') : CAST) {
    const page = await ctx.newPage()
    page.on('pageerror', e => errs.push(`${who}: ${e.message}`))
    page.on('console', m => { if (m.type() === 'error') errs.push(`${who}: ${m.text().slice(0, 160)}`) })
    await page.goto(`${opt.url}/xem-hoat-anh?f=nguoi/${who}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)
    const stage = page.locator('.stage')
    for (const pose of POSES) {
      await page.locator('[data-pose="idle"]').click()
      await page.waitForTimeout(900)
      const t0 = Date.now()
      await page.locator(`[data-pose="${pose}"]`).click()
      for (const [i, ms] of AT.entries()) {
        await page.waitForTimeout(Math.max(0, ms - (Date.now() - t0)))
        await stage.screenshot({ path: join(OUT, `${who}-${pose}-${i}.png`) })
      }
    }
    await page.locator('[data-talk]').click()
    for (let i = 0; i < 6; i++) { await page.waitForTimeout(84); await stage.screenshot({ path: join(OUT, `${who}-talk-${i}.png`) }) }
    await page.close()
    await sheet(browser, join(OUT, `to-${who}.png`), [...POSES, 'talk'], AT.map((ms, i) => `${i}: ${ms} ms`), (r, c) => join(OUT, `${who}-${r}-${AT.map((ms, i) => `${i}: ${ms} ms`).indexOf(c)}.png`), r => r)
    console.log(`${who}: ${POSES.length} tư thế × ${AT.length} khung, tờ ghép to-${who}.png`)
  }
  await ctx.close()
  writeFileSync(join(OUT, 'bao-cao.json'), JSON.stringify({ loi: errs }, null, 1))
  console.log(`${errs.length} lỗi console`)
  return errs.length
}

async function phim({ opt, browser, OUT, ROOT }) {
  if (!existsSync(join(ROOT, 'app/pages/phim.vue'))) { console.log('Bỏ qua: chưa có trang /phim'); return 0 }
  const errs = []
  const list = opt.chi ? opt.chi.split(',').map(s => s.replace(/.*c=/, '')) : [1, 2, 3, 4, 5, 6].map(String)
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const ctx = await context(browser, opt, w, h)
    for (const c of list) {
      const page = await ctx.newPage()
      page.on('pageerror', e => errs.push(`c${c}@${w}: ${e.message}`))
      page.on('console', m => { if (m.type() === 'error') errs.push(`c${c}@${w}: ${m.text().slice(0, 160)}`) })
      await page.goto(`${opt.url}/phim?c=${c}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(800)
      for (const [i, b] of BEATS.entries()) {
        const btn = page.locator(`[data-beat="${b}"]`)
        if (!(await btn.count())) { errs.push(`c${c}@${w}: thiếu nút nhịp ${b}`); continue }
        await btn.click()
        await page.locator('[data-film]').evaluate(el => el.dispatchEvent(new CustomEvent('film:pause')))
        await page.waitForTimeout(1400)
        await page.screenshot({ path: join(OUT, `c${c}-${i}-${b}@${w}.png`) })
      }
      await page.close()
    }
    await ctx.close()
  }
  for (const w of [390, 1440]) await sheet(browser, join(OUT, `to-phim@${w}.png`), list, BEATS, (c, b) => join(OUT, `c${c}-${BEATS.indexOf(b)}-${b}@${w}.png`), c => 'c' + c)
  writeFileSync(join(OUT, 'bao-cao.json'), JSON.stringify({ loi: errs }, null, 1))
  console.log(`${list.length} phim × 5 nhịp × 2 cỡ, ${errs.length} lỗi`)
  return errs.length
}

export async function run(a) {
  const n = a.mode === 'hoat-anh' ? await hoatAnh(a) : a.mode === 'phim' ? await phim(a) : (console.error(`Chế độ "${a.mode}" chưa có.`), 1)
  if (n) process.exitCode = 1
}
