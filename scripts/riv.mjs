// Thư viện nhỏ ghi file Rive (.riv, định dạng 7.x) từ mã, không cần Rive Editor.
// Khóa đối tượng/thuộc tính lấy từ rive-runtime/include/rive/generated/*_base.hpp.
// Lưu ý đã kiểm chứng: Rive vẽ phần tử đứng TRƯỚC trong file lên TRÊN; builder tự đảo thứ tự nên khai báo hình theo thứ tự SVG (dưới → trên).

const T = { linGrad: 22, stop: 19, backboard: 23, artboard: 1, node: 2, shape: 3, ellipse: 4, rect: 7, points: 16, straight: 5, cubic: 6, fill: 20, stroke: 24, solid: 18, ease: 28, anim: 31, kobj: 25, kprop: 26, kfd: 30, sm: 53, smNum: 56, smTrig: 58, layer: 57, animState: 61, entry: 63, any: 62, exit: 64, trans: 65, condTrig: 68, condNum: 70 }
export const P = { x: 13, y: 14, rot: 15, sx: 16, sy: 17, opacity: 18 }
// u = varuint/id, d = float32, c = màu ARGB, s = chuỗi, b = bool 1 byte
const FIELD = {
  4: 's', 5: 'u', 7: 'd', 8: 'd', 11: 'd', 12: 'd', 13: 'd', 14: 'd', 15: 'd', 16: 'd', 17: 'd', 18: 'd', 196: 'b',
  20: 'd', 21: 'd', 31: 'd', 32: 'b', 24: 'd', 25: 'd', 84: 'd', 85: 'd', 86: 'd', 87: 'd',
  37: 'c', 47: 'd', 48: 'u', 49: 'u',
  42: 'd', 33: 'd', 34: 'd', 35: 'd', 46: 'd', 38: 'c', 39: 'd', // màu chuyển: start/end x,y, độ mờ; điểm dừng: màu, vị trí
  55: 's', 56: 'u', 57: 'u', 59: 'u', 51: 'u', 53: 'u', 67: 'u', 68: 'u', 69: 'u', 70: 'd', 63: 'd', 64: 'd', 65: 'd', 66: 'd',
  138: 's', 140: 'd', 149: 'u', 151: 'u', 152: 'u', 158: 'u', 160: 'u', 155: 'u', 156: 'u', 157: 'd',
}
export const deg = d => (d * Math.PI) / 180
export const col = hex => (hex.length === 9 ? parseInt(hex.slice(1), 16) : 0xff000000 | parseInt(hex.slice(1), 16)) >>> 0 // #AARRGGBB hoặc #RRGGBB

// ---------- đường SVG → các đoạn cubic tuyệt đối ----------
export function parsePath(d) {
  const tok = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)(?:e-?\d+)?/g)
  const subs = []; let i = 0, cmd = '', cx = 0, cy = 0, sx = 0, sy = 0, lastC = null, cur = null
  const num = () => +tok[i++]
  const seg = (c1, c2, p, line = false) => { cur.segs.push({ p0: [cx, cy], c1, c2, p1: p, line }); [cx, cy] = p }
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++]
    const rel = cmd === cmd.toLowerCase(), ox = rel ? cx : 0, oy = rel ? cy : 0
    switch (cmd.toLowerCase()) {
      case 'm': { const p = [num() + ox, num() + oy]; cur = { segs: [], closed: false }; subs.push(cur); [cx, cy] = p; [sx, sy] = p; cmd = rel ? 'l' : 'L'; lastC = null; break }
      case 'l': { const p = [num() + ox, num() + oy]; seg([cx, cy], p, p, true); lastC = null; break }
      case 'h': { const p = [num() + ox, cy]; seg([cx, cy], p, p, true); lastC = null; break }
      case 'v': { const p = [cx, num() + oy]; seg([cx, cy], p, p, true); lastC = null; break }
      case 'c': { const c1 = [num() + ox, num() + oy], c2 = [num() + ox, num() + oy], p = [num() + ox, num() + oy]; seg(c1, c2, p); lastC = c2; break }
      case 's': { const c1 = lastC ? [2 * cx - lastC[0], 2 * cy - lastC[1]] : [cx, cy]; const c2 = [num() + ox, num() + oy], p = [num() + ox, num() + oy]; seg(c1, c2, p); lastC = c2; break }
      case 'q': { const q = [num() + ox, num() + oy], p = [num() + ox, num() + oy]; seg([cx + (2 / 3) * (q[0] - cx), cy + (2 / 3) * (q[1] - cy)], [p[0] + (2 / 3) * (q[0] - p[0]), p[1] + (2 / 3) * (q[1] - p[1])], p); lastC = null; break }
      case 'z': cur.closed = true; if (Math.hypot(cx - sx, cy - sy) > 1e-6) seg([cx, cy], [sx, sy], [sx, sy], true); [cx, cy] = [sx, sy]; lastC = null; break
      default: throw new Error('lệnh SVG chưa hỗ trợ: ' + cmd)
    }
  }
  return subs
}
// Mỗi đỉnh nhận tay cầm vào (từ đoạn trước) và ra (đoạn sau).
function vertices(sub) {
  const n = sub.segs.length, out = []
  for (let k = 0; k < (sub.closed ? n : n + 1); k++) {
    const p = k < n ? sub.segs[k].p0 : sub.segs[n - 1].p1
    const prev = k > 0 ? sub.segs[k - 1] : sub.closed ? sub.segs[n - 1] : null, next = k < n ? sub.segs[k] : null
    out.push({ p, hin: prev && !prev.line ? prev.c2 : p, hout: next && !next.line ? next.c1 : p })
  }
  return out
}

export function createRiv({ name = 'Artboard', width, height, offset = [0, 0] }) {
  const nodes = [], drawables = [], anims = [], machines = []
  const A = (x, y) => [x + offset[0], y + offset[1]]
  // nút khung (để xoay/co giãn/ẩn hiện cả nhóm). parent = handle hoặc null (artboard)
  function node(nm, parent, pivot, { opacity = 1 } = {}) { const h = { kind: 'node', name: nm, parent, abs: A(...pivot), opacity }; nodes.push(h); return h }
  // hình: geom = { d } | { ellipse: [rx, ry] } | { rect: [w, h, r] } (tâm tại pivot); style = { fill, stroke, width, cap }
  function shape(nm, parent, pivot, geom, style, { opacity = 1 } = {}) { const h = { kind: 'shape', name: nm, parent, abs: A(...pivot), geom, style, opacity }; drawables.push(h); return h }
  const ellipse = (nm, parent, cx, cy, rx, ry, fill, o) => shape(nm, parent, [cx, cy], { ellipse: [rx, ry] }, { fill }, o)
  const path = (nm, parent, pivot, d, style, o) => shape(nm, parent, pivot, { d }, style, o)
  const rect = (nm, parent, x, y, w, h, r, fill, o) => shape(nm, parent, [x + w / 2, y + h / 2], { rect: [w, h, r] }, { fill }, o)
  // tracks: [handle, P.x|…, [[frame, value], …], 'ease'|'spring'|'hold'|'linear']; x/y là độ lệch so với vị trí nghỉ, còn lại là giá trị tuyệt đối
  function anim(nm, dur, loop, tracks) { anims.push({ name: nm, dur, loop, tracks }); return anims.length - 1 }
  function machine(nm, inputs, layers) { machines.push({ name: nm, inputs, layers }) }

  function build() {
    const bytes = []
    const varuint = n => { do { let b = n & 0x7f; n = Math.floor(n / 128); if (n) b |= 0x80; bytes.push(b) } while (n) }
    const f32 = v => { const b = Buffer.alloc(4); b.writeFloatLE(v); bytes.push(...b) }
    const u32 = v => { const b = Buffer.alloc(4); b.writeUInt32LE(v >>> 0); bytes.push(...b) }
    const str = s => { const b = Buffer.from(s, 'utf8'); varuint(b.length); bytes.push(...b) }
    const obj = (type, props = {}) => {
      varuint(type)
      for (const [k, v] of Object.entries(props)) {
        if (v === undefined) continue
        const t = FIELD[k]; if (!t) throw new Error('thiếu kiểu cho khóa ' + k)
        varuint(+k)
        if (t === 'u') varuint(v); else if (t === 'b') bytes.push(v ? 1 : 0); else if (t === 'd') f32(v); else if (t === 'c') u32(v); else str(v)
      }
      varuint(0)
    }
    // gán chỉ số: artboard = 0, rồi các nút, rồi hình (đảo ngược để hình khai báo sau nằm trên)
    const out = []
    let id = 1
    const local = (h, abs = h.abs) => { const pa = h.parent ? h.parent.abs : [0, 0]; return [abs[0] - pa[0], abs[1] - pa[1]] }
    for (const h of nodes) {
      if (h.parent && h.parent.id == null) throw new Error(`nút cha của ${h.name} phải khai báo trước`)
      h.id = id++; const [x, y] = local(h); h.rest = { [P.x]: x, [P.y]: y }
      out.push([T.node, { 4: h.name, 5: h.parent?.id ?? 0, 13: x, 14: y, 18: h.opacity === 1 ? undefined : h.opacity }])
    }
    for (const h of [...drawables].reverse()) {
      h.id = id++; const [x, y] = local(h); h.rest = { [P.x]: x, [P.y]: y }
      out.push([T.shape, { 4: h.name, 5: h.parent?.id ?? 0, 13: x, 14: y, 18: h.opacity === 1 ? undefined : h.opacity }])
      const g = h.geom
      if (g.ellipse) { out.push([T.ellipse, { 5: h.id, 20: g.ellipse[0] * 2, 21: g.ellipse[1] * 2 }]); id++ }
      else if (g.rect) { out.push([T.rect, { 5: h.id, 20: g.rect[0], 21: g.rect[1], 31: g.rect[2] }]); id++ }
      else for (const sub of parsePath(g.d)) {
        const pid = id++; out.push([T.points, { 5: h.id, 32: sub.closed }])
        for (const v of vertices(sub)) {
          const px = v.p[0] + offset[0] - h.abs[0], py = v.p[1] + offset[1] - h.abs[1]
          const dIn = Math.hypot(v.hin[0] - v.p[0], v.hin[1] - v.p[1]), dOut = Math.hypot(v.hout[0] - v.p[0], v.hout[1] - v.p[1])
          id++
          if (dIn < 1e-6 && dOut < 1e-6) out.push([T.straight, { 5: pid, 24: px, 25: py }])
          else out.push([T.cubic, { 5: pid, 24: px, 25: py, 84: Math.atan2(v.hin[1] - v.p[1], v.hin[0] - v.p[0]), 85: dIn, 86: Math.atan2(v.hout[1] - v.p[1], v.hout[0] - v.p[0]), 87: dOut }])
        }
      }
      const st = h.style
      if (st.fill && typeof st.fill === 'object') {
        // màu chuyển tuyến tính: { lin: [x1, y1, x2, y2] toạ độ tuyệt đối như hình, stops: [[vị trí 0..1, màu], …] }
        const f = id++; out.push([T.fill, { 5: h.id }])
        const [x1, y1, x2, y2] = st.fill.lin, L = (x, y) => [x + offset[0] - h.abs[0], y + offset[1] - h.abs[1]]
        const [sx, sy] = L(x1, y1), [ex, ey] = L(x2, y2)
        const g = id++; out.push([T.linGrad, { 5: f, 42: sx, 33: sy, 34: ex, 35: ey }])
        for (const [pos, c] of st.fill.stops) { out.push([T.stop, { 5: g, 38: col(c), 39: pos }]); id++ }
      } else if (st.fill) { const f = id++; out.push([T.fill, { 5: h.id }]); out.push([T.solid, { 5: f, 37: col(st.fill) }]); id++ }
      if (st.stroke) { const s = id++; out.push([T.stroke, { 5: h.id, 47: st.width ?? 3, 48: st.cap ?? 1, 49: 1 }]); out.push([T.solid, { 5: s, 37: col(st.stroke) }]); id++ }
    }
    const INTERP = { ease: id++, spring: id++ }
    out.push([T.ease, { 63: 0.42, 64: 0, 65: 0.58, 66: 1 }], [T.ease, { 63: 0.34, 64: 1.56, 65: 0.64, 66: 1 }])

    bytes.push(...Buffer.from('RIVE')); varuint(7); varuint(0); varuint(0); varuint(0)
    obj(T.backboard)
    obj(T.artboard, { 4: name, 7: width, 8: height, 11: 0, 12: 0, 196: false })
    for (const [t, p] of out) obj(t, p)
    const value = (h, key, v) => (key === P.x || key === P.y ? h.rest[key] + v : v)
    for (const a of anims) {
      obj(T.anim, { 55: a.name, 56: 60, 57: a.dur, 59: a.loop })
      const byObj = new Map()
      for (const t of a.tracks) { if (!byObj.has(t[0])) byObj.set(t[0], []); byObj.get(t[0]).push(t) }
      for (const [h, ts] of byObj) {
        obj(T.kobj, { 51: h.id })
        for (const [, key, keys, interp = 'ease'] of ts) {
          obj(T.kprop, { 53: key })
          for (const [frame, v] of keys) obj(T.kfd, { 67: frame, 68: interp === 'hold' ? 0 : interp === 'linear' ? 1 : 2, 69: interp === 'hold' || interp === 'linear' ? undefined : INTERP[interp], 70: value(h, key, v) })
        }
      }
    }
    // máy trạng thái: layers = [{ name, entry: tên trạng thái, any: [{ to, trigger }], states: [{ name, anim, go: [{ to, when?: [số, giá trị], exitPct?, ms? }] }] }]
    for (const m of machines) {
      obj(T.sm, { 55: m.name })
      const inputIdx = {}
      m.inputs.forEach((inp, i) => { inputIdx[inp.name] = i; obj(inp.type === 'trigger' ? T.smTrig : T.smNum, { 138: inp.name, ...(inp.type === 'trigger' ? {} : { 140: inp.value ?? 0 }) }) })
      for (const L of m.layers) {
        const idx = Object.fromEntries(L.states.map((s, i) => [s.name, i + 3])); idx.exit = 2
        const go = g => {
          const flags = g.exitPct != null ? 4 | 8 : 0
          obj(T.trans, { 151: idx[g.to], 158: g.ms ?? 150, 152: flags || undefined, 160: g.exitPct })
          if (g.when) obj(T.condNum, { 155: inputIdx[g.when[0]], 156: 0, 157: g.when[1] })
          if (g.trigger) obj(T.condTrig, { 155: inputIdx[g.trigger] })
        }
        obj(T.layer, { 138: L.name })
        obj(T.entry); go({ to: L.entry, ms: 0 })
        obj(T.any); for (const g of L.any ?? []) go(g)
        obj(T.exit)
        for (const s of L.states) { obj(T.animState, { 149: anims.findIndex(a => a.name === s.anim) }); for (const g of s.go ?? []) go(g) }
      }
    }
    return Buffer.from(bytes)
  }
  return { node, shape, ellipse, path, rect, anim, machine, build, A }
}
