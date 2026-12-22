// Ảnh tĩnh của Ớt, vẽ bằng đúng bộ khớp trong app nên trùng khít với canvas lúc bắt đầu chạy.
// Chạy sau scripts/vet3d/dung.py: node scripts/make-vet-anh.mjs
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'

const root = new URL('../', import.meta.url), out = new URL('public/vet/', root)
const { chromium } = createRequire(new URL('.tools/package.json', root))('playwright')
const { outputFiles } = await build({
  stdin: { contents: `export * from './app/utils/vetRig.ts'; export { default as atlas } from './app/assets/vet/atlas.json'`, resolveDir: root.pathname },
  bundle: true, write: false, format: 'iife', globalName: 'V',
})
const browser = await chromium.launch(), page = await browser.newPage()
await page.addScriptTag({ content: outputFiles[0].text })
await page.evaluate(async (src) => { window.img = new Image(); img.src = src; await img.decode() }, `data:image/webp;base64,${readFileSync(new URL('app/assets/vet/atlas-640.webp', root)).toString('base64')}`)

/** view: [x, y, cạnh] trong khung 640. */
const shot = (mood, px, view, opt = {}, type = 'image/webp') => page.evaluate(({ mood, px, view, opt, type }) => {
  // vẽ to gấp đôi rồi thu lại một nửa, cỡ nhỏ mới nét
  const draw = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; return [c, g] }
  const [a, g] = draw(px * 2), k = px * 2 / view[2]
  if (opt.bg) { g.fillStyle = opt.bg; g.beginPath(); g.roundRect(0, 0, px * 2, px * 2, px * 2 * (opt.round ?? 0)); g.fill() }
  g.setTransform(k, 0, 0, k, -view[0] * k, -view[1] * k); V.vetDraw(g, img, V.atlas, V.vetState(mood, 1), 1, opt)
  const [b, h] = draw(px); h.drawImage(a, 0, 0, px, px)
  return b.toDataURL(type, px > 200 ? 0.93 : 1).split(',')[1]
}, { mood, px, view, opt, type }).then(s => Buffer.from(s, 'base64'))
const save = (name, buf) => { writeFileSync(new URL(name, name.startsWith('public/') ? root : out), buf); return buf.length }

mkdirSync(out, { recursive: true })
const moods = await page.evaluate(() => V.VET_MOODS)
const MINI = [-18, -62, 676]
let sum = 0
for (const m of moods) {
  for (const px of [320, 640]) sum += save(`${m}-${px}.webp`, await shot(m, px, [0, 0, 640]))
  sum += save(`mini-${m}.webp`, await shot(m, 160, MINI, { mini: true, shadow: false }))
}
console.log(`public/vet/: ${moods.length} tâm trạng, ${Math.round(sum / 1024)} KB`)

// logo cho chỗ đang gọi /vet.svg
const mini = await shot('idle', 160, MINI, { mini: true, shadow: false })
save('public/vet.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><image width="160" height="160" href="data:image/webp;base64,${mini.toString('base64')}"/></svg>`)

// icon app: nền xanh, chỉ khuôn mặt và mào. maskable chừa 10% mỗi cạnh cho máy cắt tròn.
const PNG = 'image/png', icon = { mini: true, shadow: false, bg: '#1a6bee' }, FACE = [58, -76, 524], SAFE = [16, -126, 608]
for (const [px, name] of [[512, 'icon-512'], [192, 'icon-192'], [32, 'favicon-32']]) save(`public/${name}.png`, await shot('idle', px, FACE, { ...icon, round: 0.22 }, PNG))
save('public/icon-maskable-512.png', await shot('idle', 512, SAFE, icon, PNG)); save('public/apple-touch-icon.png', await shot('idle', 180, FACE, icon, PNG))
const fav = await shot('idle', 32, FACE, { ...icon, round: 0.22 }, PNG), head = Buffer.alloc(22)
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head.set([32, 32, 0, 0, 1, 0, 32, 0], 6); head.writeUInt32LE(fav.length, 14); head.writeUInt32LE(22, 18)
save('public/favicon.ico', Buffer.concat([head, fav]))

// email và ảnh xem trước khi gửi link nhờ người thân
save('public/email/vet-chao.png', await shot('wave', 300, [0, 0, 640], {}, PNG)); save('public/email/vet-khoa.png', await shot('determined', 300, [0, 0, 640], {}, PNG))
save('public/email/logo.png', await shot('idle', 96, MINI, { mini: true, shadow: false }, PNG))
const og = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await og.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@500;800;900&subset=vietnamese">
<body style="margin:0;height:630px;background:#1a6bee;color:#fff;font:500 34px 'M PLUS Rounded 1c';display:grid;grid-template-columns:520px 1fr;align-items:center;gap:24px;padding:0 64px 0 48px;box-sizing:border-box">
<img width="520" src="data:image/webp;base64,${(await shot('think', 1040, [20, 10, 620])).toString('base64')}"><div><b style="font-weight:900;font-size:36px">CyberSafe</b>
<h1 style="font-weight:900;font-size:62px;line-height:1.2;margin:18px 0 14px;white-space:nowrap">Người thân nhờ<br>bạn xem giúp</h1><p style="margin:0 0 34px;font-size:30px">Tin nhắn này có phải lừa đảo không?</p>
<span style="background:#fff;color:#1558d6;font-weight:800;border-radius:18px;padding:16px 32px;box-shadow:0 6px 0 #1048ad">Bấm để xem</span></div>`, { waitUntil: 'networkidle' })
await og.evaluate(() => document.fonts.ready)
save('public/og-hoi.png', await og.screenshot())
await browser.close()
