// Văng vài món (ảnh 3D hoặc mảnh giấy màu) từ giữa một khung. Máy bật "giảm chuyển động" thì không chạy.
// Mảnh ăn mừng: lông vẹt, ruy băng, sao, quả ớt
export const GIAY = ['giay/long-do', 'giay/sao', 'giay/long-vang', 'giay/xoan-luc', 'giay/long-xanh', 'giay/ot', 'giay/xoan-vang', 'giay/xoan-do']
export function burst(box: HTMLElement, arts: string[], { n = 6, r = 0.45, spread = 2.1, up = -Math.PI / 2, size = 30 } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const w = Math.max(box.clientWidth, 120)
  for (let i = 0; i < n; i++) {
    const art = arts[i % arts.length]!, img = !/^(#|var)/.test(art)
    const p = document.createElement(img ? 'img' : 'i'), a = up + (n === 1 ? 0 : (i / (n - 1) - 0.5) * spread), d = w * r * (0.75 + ((i * 7) % 5) * 0.12)
    if (img) { (p as HTMLImageElement).src = `/art/${art.includes('/') ? art : `icon/${art}`}.webp`; (p as HTMLImageElement).alt = '' }
    const s = img ? size : size * 0.4
    Object.assign(p.style, { position: 'absolute', left: '50%', top: '45%', width: `${s}px`, height: `${img ? s : s * (i % 2 ? 1 : 1.7)}px`, borderRadius: img ? '' : i % 3 ? '4px' : '50%', background: img ? '' : art, pointerEvents: 'none', zIndex: '3' })
    box.append(p)
    const x = Math.cos(a) * d, y = Math.sin(a) * d
    p.animate([
      { transform: 'translate(-50%, -50%) scale(.2)', opacity: 1 },
      { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${i * 47 - 100}deg) scale(1)`, opacity: 1, offset: 0.42, easing: 'cubic-bezier(.5,0,.9,.6)' },
      { transform: `translate(calc(-50% + ${x * 1.3}px), calc(-50% + ${y * 0.35 + 90}px)) rotate(${i * 97 - 200}deg) scale(.7)`, opacity: 0 },
    ], { duration: 900 + (i % 5) * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }).onfinish = () => p.remove()
  }
}
