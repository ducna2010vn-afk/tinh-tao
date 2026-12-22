import { createRiv, P, deg } from './riv.mjs'
export { P, deg }

const f1 = n => Math.round(n * 10) / 10
export function kit(name, W, H) {
  const R = createRiv({ name, width: W, height: H })
  const svg = [], defs = []
  let gid = 0
  const paint = f => {
    if (typeof f !== 'object') return f
    const id = `g${gid++}`, [x1, y1, x2, y2] = f.lin
    defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${f.stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c.slice(0, 7)}"${c.length === 9 ? ` stop-opacity="${(parseInt(c.slice(7), 16) / 255).toFixed(2)}"` : ''}/>`).join('')}</linearGradient>`)
    return `url(#${id})`
  }
  const hid = o => (o?.opacity === 0 ? ' opacity="0"' : '')
  const rc = c => (typeof c === 'string' && c.length === 9 ? '#' + c.slice(7) + c.slice(1, 7) : c)
  const rf = f => (f && typeof f === 'object' ? { ...f, stops: f.stops.map(([o, c]) => [o, rc(c)]) } : rc(f))
  const rs = st => ({ ...st, fill: rf(st.fill), stroke: rc(st.stroke) })
  const node = (nm, parent, pivot, o) => R.node(nm, parent, pivot, o)
  const path = (nm, parent, pivot, d, style, o) => {
    svg.push(style.fill ? `<path d="${d}" fill="${paint(style.fill)}"${hid(o)}/>` : `<path d="${d}" fill="none" stroke="${style.stroke}" stroke-width="${style.width ?? 3}" stroke-linecap="round" stroke-linejoin="round"${hid(o)}/>`)
    return R.path(nm, parent, pivot, d, rs(style), o)
  }
  const ell = (nm, parent, cx, cy, rx, ry, fill, o) => { svg.push(`<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${paint(fill)}"${hid(o)}/>`); return R.shape(nm, parent, [cx, cy], { ellipse: [rx, ry] }, { fill: rf(fill) }, o) }
  const rect = (nm, parent, x, y, w, h, r, fill, o) => { svg.push(`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="${paint(fill)}"${hid(o)}/>`); return R.shape(nm, parent, [x + w / 2, y + h / 2], { rect: [w, h, r] }, { fill: rf(fill) }, o) }
  const poly = (nm, parent, pts, fill, o) => {
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length
    return path(nm, parent, [cx, cy], 'M' + pts.map(p => `${f1(p[0])} ${f1(p[1])}`).join(' L') + ' Z', { fill }, o)
  }
  const box = (nm, parent, x, y, w, h, d, c) => {
    const k = 0.55
    poly(nm + 'Side', parent, [[x + w, y], [x + w + d, y - d * k], [x + w + d, y + h - d * k], [x + w, y + h]], c[1])
    poly(nm + 'Top', parent, [[x, y], [x + d, y - d * k], [x + w + d, y - d * k], [x + w, y]], c[2])
    return rect(nm, parent, x, y, w, h, 0, c[0])
  }
  const shadow = (parent, cx, cy, rx) => ell('shadow', parent, cx, cy, rx, rx * 0.18, '#0b3b4024')
  const spark = (nm, parent, cx, cy, r, fill, o) => path(nm, parent, [cx, cy], `M${cx} ${cy - r} C${cx + r * 0.15} ${cy - r * 0.15} ${cx + r * 0.15} ${cy - r * 0.15} ${cx + r} ${cy} C${cx + r * 0.15} ${cy + r * 0.15} ${cx + r * 0.15} ${cy + r * 0.15} ${cx} ${cy + r} C${cx - r * 0.15} ${cy + r * 0.15} ${cx - r * 0.15} ${cy + r * 0.15} ${cx - r} ${cy} C${cx - r * 0.15} ${cy - r * 0.15} ${cx - r * 0.15} ${cy - r * 0.15} ${cx} ${cy - r} Z`, { fill }, o)
  // Vật nào cũng một màu đặc và một đáy sẫm cắt ngang, cùng chất liệu với nút bấm; không chuyển màu
  const mid = (a, b, p) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - p) + parseInt(b.slice(i, i + 2), 16) * p).toString(16).padStart(2, '0')).join('')
  const lg = (y1, y2, c1, c2) => {
    const [top, base] = c1 === '#ffffff' ? ['#edf3f8', '#cbd8e2'] : [mid(c1, c2, 0.15), c2], at = Math.max(0.6, 1 - 7 / Math.abs(y2 - y1))
    return { lin: [0, y1, 0, y2], stops: [[0, top], [at, top], [at + 0.001, base], [1, base]] }
  }
  const lgx = (x1, x2, c1, c2) => mid(c1, c2, 0.15)
  const lgd = (x1, y1, x2, y2, c1, c2) => lg(y1, y2, c1, c2)
  const toSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${defs.length ? `<defs>${defs.join('')}</defs>` : ''}${svg.join('')}</svg>`
  return { R, node, path, ell, rect, poly, box, shadow, spark, lg, lgx, lgd, toSvg }
}
