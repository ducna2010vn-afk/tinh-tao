// Logo app (PWA): mặt vẹt chia đôi theo đường zíc zắc — nửa trái vẹt Ớt (đỏ, nền trời sáng), nửa phải vẹt hải tặc
// (xanh lá, mũ ba góc, bịt mắt, nền biển đêm). Một khuôn mặt, hai vai: người chơi tỉnh táo và kẻ lừa đảo.
// node scripts/make-icons.mjs → public/icon.svg (bo góc), public/icon-maskable.svg (tràn viền, mặt thu 80% cho vùng an toàn),
// rồi qlmanage (WebKit của macOS) + sips xuất PNG: icon-192/512, icon-maskable-512, apple-touch-icon (180), favicon-32.
import { writeFileSync, mkdirSync, renameSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const SPLIT = 'M256 -10 L268 120 L246 236 L266 352 L250 522'
const L = `${SPLIT} L-10 522 L-10 -10 Z`, R = `${SPLIT} L522 522 L522 -10 Z`

// Mặt (toạ độ 512, tâm đầu 256,300)
const face = `
  <!-- nửa trái: vẹt Ớt -->
  <g clip-path="url(#cl)">
    <path d="M170 132 C150 96 158 60 186 46 C190 78 200 104 212 126 Z" fill="url(#redD)"/>
    <path d="M200 128 C190 78 212 40 252 32 C276 28 290 48 276 62 C262 72 250 62 254 52 C236 66 230 98 236 128 Z" fill="url(#red)"/>
    <circle cx="256" cy="300" r="176" fill="url(#red)"/>
    <path d="M80 300 A176 176 0 0 0 432 300 C420 410 350 456 256 456 C162 456 92 410 80 300 Z" fill="#c81d32" opacity=".45"/>
    <ellipse cx="256" cy="372" rx="118" ry="92" fill="url(#cream)"/>
    <ellipse cx="150" cy="318" rx="30" ry="18" fill="#ff8f8f" opacity=".75"/>
    <circle cx="190" cy="262" r="50" fill="#fff"/>
    <circle cx="198" cy="270" r="27" fill="#22303a"/>
    <circle cx="208" cy="258" r="10" fill="#fff"/>
    <path d="M140 196 q50 -30 100 -2" stroke="#9b1c27" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M112 214 C118 170 150 140 190 130" stroke="#fff" stroke-opacity=".45" stroke-width="12" fill="none" stroke-linecap="round"/>
  </g>
  <!-- nửa phải: vẹt hải tặc -->
  <g clip-path="url(#cr)">
    <circle cx="256" cy="300" r="176" fill="url(#green)"/>
    <path d="M80 300 A176 176 0 0 0 432 300 C420 410 350 456 256 456 C162 456 92 410 80 300 Z" fill="#1d6a35" opacity=".45"/>
    <ellipse cx="256" cy="372" rx="118" ry="92" fill="url(#belly)"/>
    <ellipse cx="364" cy="322" rx="28" ry="16" fill="#ff9f80" opacity=".7"/>
    <!-- dây bịt mắt -->
    <path d="M250 196 L436 300" stroke="#1c1d22" stroke-width="12" stroke-linecap="round"/>
    <ellipse cx="322" cy="264" rx="52" ry="46" fill="#1c1d22"/>
    <path d="M292 244 q20 -14 44 -6" stroke="#3a3d46" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M276 198 q48 -32 104 4" stroke="#1d5e30" stroke-width="14" fill="none" stroke-linecap="round"/>
    <!-- mũ ba góc -->
    <path d="M186 156 C196 92 246 60 300 66 C330 40 392 44 420 70 C440 92 450 116 452 142 C430 128 404 126 386 136 C346 112 280 116 232 150 Z" fill="url(#hat)"/>
    <path d="M300 66 C312 88 318 104 320 122" stroke="#4a4e5a" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M150 154 C230 118 360 108 452 134 C470 140 474 160 462 170 C440 160 420 160 404 166 C350 150 250 152 166 180 C156 176 150 166 150 154 Z" fill="#2a2c33"/>
    <path d="M156 158 C232 124 356 112 452 138" stroke="#f4b42a" stroke-width="9" fill="none" stroke-linecap="round"/>
    <g transform="translate(318 96)"><circle r="17" fill="#f6ecd2"/><rect x="-9" y="10" width="18" height="10" rx="3" fill="#f6ecd2"/><circle cx="-6" cy="-1" r="4.5" fill="#2a2c33"/><circle cx="6" cy="-1" r="4.5" fill="#2a2c33"/></g>
  </g>
  <!-- mỏ chung, chia đôi màu -->
  <g clip-path="url(#cl)"><path d="M220 312 C220 290 292 290 292 312 C292 348 270 372 256 388 C242 372 220 348 220 312 Z" fill="#ffc93c"/></g>
  <g clip-path="url(#cr)"><path d="M220 312 C220 290 292 290 292 312 C292 348 270 372 256 388 C242 372 220 348 220 312 Z" fill="#ffb703"/></g>
  <path d="M228 308 C236 298 276 298 284 308" stroke="#fff" stroke-opacity=".55" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="${SPLIT}" stroke="#fff6e8" stroke-width="7" fill="none" stroke-linejoin="round" opacity=".9"/>`

const defs = `<defs>
  <clipPath id="cl"><path d="${L}"/></clipPath><clipPath id="cr"><path d="${R}"/></clipPath>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd8f5"/><stop offset="1" stop-color="#1c9bc9"/></linearGradient>
  <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16395a"/><stop offset="1" stop-color="#0a1d33"/></linearGradient>
  <linearGradient id="red" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#ff7468"/><stop offset=".6" stop-color="#ef4444"/><stop offset="1" stop-color="#d12f3a"/></linearGradient>
  <linearGradient id="redD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0394a"/><stop offset="1" stop-color="#b81d2e"/></linearGradient>
  <linearGradient id="green" x1=".3" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#6fd083"/><stop offset=".6" stop-color="#43b35d"/><stop offset="1" stop-color="#2f9148"/></linearGradient>
  <linearGradient id="cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6c4"/><stop offset="1" stop-color="#ffc993"/></linearGradient>
  <linearGradient id="belly" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset="1" stop-color="#ffd76a"/></linearGradient>
  <linearGradient id="hat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4e5a"/><stop offset="1" stop-color="#24262d"/></linearGradient>
</defs>`

const bg = `<g clip-path="url(#cl)"><rect x="-10" y="-10" width="532" height="532" fill="url(#sky)"/><circle cx="96" cy="110" r="44" fill="#fff" opacity=".28"/><circle cx="60" cy="430" r="70" fill="#fff" opacity=".12"/></g>
<g clip-path="url(#cr)"><rect x="-10" y="-10" width="532" height="532" fill="url(#night)"/>
  <circle cx="440" cy="70" r="5" fill="#fff" opacity=".9"/><circle cx="470" cy="140" r="3" fill="#fff" opacity=".7"/><circle cx="392" cy="44" r="3" fill="#fff" opacity=".6"/>
  <path d="M260 470 C320 450 380 490 440 468 C470 458 500 466 522 476 L522 522 L260 522 Z" fill="#1d6fa5" opacity=".55"/></g>`

const svg = (body, rounded) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${defs}${rounded ? '<clipPath id="sq"><rect width="512" height="512" rx="116"/></clipPath><g clip-path="url(#sq)">' : '<g>'}${bg}${body}</g></svg>`
const anyIcon = svg(`<g transform="translate(256 262) scale(0.94) translate(-256 -272)">${face}</g>`, true)
const maskable = svg(`<g transform="translate(256 262) scale(0.78) translate(-256 -272)">${face}</g>`, false)

const pub = new URL('../public/', import.meta.url).pathname
writeFileSync(pub + 'icon.svg', anyIcon)
writeFileSync(pub + 'icon-maskable.svg', maskable)

// PNG qua WebKit (qlmanage). Chỉ chạy trên macOS; nơi khác thì giữ PNG đã commit.
const tmp = new URL('../.icons-tmp/', import.meta.url).pathname
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp)
const png = (src, size, out) => {
  execFileSync('qlmanage', ['-t', '-s', String(size), '-o', tmp, pub + src], { stdio: 'ignore' })
  renameSync(`${tmp}${src}.png`, pub + out)
}
png('icon.svg', 512, 'icon-512.png')
png('icon-maskable.svg', 512, 'icon-maskable-512.png')
for (const [n, out] of [[192, 'icon-192.png'], [180, 'apple-touch-icon.png'], [32, 'favicon-32.png']]) {
  execFileSync('sips', ['-z', String(n), String(n), pub + (out === 'apple-touch-icon.png' ? 'icon-maskable-512.png' : 'icon-512.png'), '--out', pub + out], { stdio: 'ignore' })
}
rmSync(tmp, { recursive: true, force: true })
console.log('public: icon.svg, icon-maskable.svg, icon-192/512.png, icon-maskable-512.png, apple-touch-icon.png, favicon-32.png')
