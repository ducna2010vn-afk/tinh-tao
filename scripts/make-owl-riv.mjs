// Vẽ bác Cú 2D phẳng thành file Rive (.riv, định dạng 7.x) không cần Rive Editor.
// Chạy: node scripts/make-owl-riv.mjs  →  public/owl.riv
// Khóa đối tượng/thuộc tính lấy từ rive-runtime/include/rive/generated/*_base.hpp.
import { writeFileSync } from 'node:fs'

// ---------- ghi nhị phân ----------
const bytes = []
const varuint = n => { do { let b = n & 0x7f; n = Math.floor(n / 128); if (n) b |= 0x80; bytes.push(b) } while (n) }
const f32 = v => { const b = Buffer.alloc(4); b.writeFloatLE(v); bytes.push(...b) }
const u32 = v => { const b = Buffer.alloc(4); b.writeUInt32LE(v >>> 0); bytes.push(...b) }
const str = s => { const b = Buffer.from(s, 'utf8'); varuint(b.length); bytes.push(...b) }
// Kiểu trường của từng khóa thuộc tính: u = varuint/bool/id, d = float, c = màu, s = chuỗi, b = bool (1 byte)
const FIELD = {
  4: 's', 5: 'u', 7: 'd', 8: 'd', 11: 'd', 12: 'd', 13: 'd', 14: 'd', 15: 'd', 16: 'd', 17: 'd', 18: 'd', 196: 'b',
  20: 'd', 21: 'd', 123: 'd', 124: 'd', 31: 'd', 32: 'b', 24: 'd', 25: 'd', 26: 'd', 84: 'd', 85: 'd', 86: 'd', 87: 'd',
  37: 'c', 40: 'u', 47: 'd', 48: 'u', 49: 'u', 41: 'b',
  55: 's', 56: 'u', 57: 'u', 58: 'd', 59: 'u', 51: 'u', 53: 'u', 67: 'u', 68: 'u', 69: 'u', 70: 'd', 63: 'd', 64: 'd', 65: 'd', 66: 'd',
  138: 's', 140: 'd', 149: 'u', 151: 'u', 152: 'u', 158: 'u', 160: 'u', 155: 'u', 156: 'u', 157: 'd',
}
function obj(type, props = {}) {
  varuint(type)
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined) continue
    const t = FIELD[k]; if (!t) throw new Error('thiếu kiểu cho khóa ' + k)
    varuint(+k)
    if (t === 'u') varuint(v); else if (t === 'b') bytes.push(v ? 1 : 0); else if (t === 'd') f32(v); else if (t === 'c') u32(v); else str(v)
  }
  varuint(0)
}
const T = { backboard: 23, artboard: 1, node: 2, shape: 3, ellipse: 4, rect: 7, points: 16, straight: 5, cubic: 6, fill: 20, stroke: 24, solid: 18, ease: 28, anim: 31, kobj: 25, kprop: 26, kfd: 30, sm: 53, smNum: 56, smTrig: 58, layer: 57, animState: 61, entry: 63, any: 62, exit: 64, trans: 65, condTrig: 68, condNum: 70 }
const P = { x: 13, y: 14, rot: 15, sx: 16, sy: 17 }
const col = hex => (hex.length === 9 ? parseInt(hex.slice(1), 16) : 0xff000000 | parseInt(hex.slice(1), 16)) >>> 0 // #AARRGGBB hoặc #RRGGBB

// ---------- đường SVG → các đoạn cubic tuyệt đối ----------
function parsePath(d) {
  const tok = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)(?:e-?\d+)?/g)
  const subs = []; let i = 0, cmd = '', cx = 0, cy = 0, sx = 0, sy = 0, lastC = null, cur = null
  const num = () => +tok[i++]
  const seg = (c1, c2, p, line = false) => { cur.segs.push({ p0: [cx, cy], c1, c2, p1: p, line }); [cx, cy] = p }
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++]
    const rel = cmd === cmd.toLowerCase(), ox = rel ? cx : 0, oy = rel ? cy : 0
    switch (cmd.toLowerCase()) {
      case 'm': { const p = [num() + ox, num() + oy]; cur = { segs: [], closed: false, start: p }; subs.push(cur); [cx, cy] = p; [sx, sy] = p; cmd = rel ? 'l' : 'L'; lastC = null; break }
      case 'l': { const p = [num() + ox, num() + oy]; seg([cx, cy], p, p, true); lastC = null; break }
      case 'h': { const p = [num() + ox, cy]; seg([cx, cy], p, p, true); lastC = null; break }
      case 'v': { const p = [cx, num() + oy]; seg([cx, cy], p, p, true); lastC = null; break }
      case 'c': { const c1 = [num() + ox, num() + oy], c2 = [num() + ox, num() + oy], p = [num() + ox, num() + oy]; seg(c1, c2, p); lastC = c2; break }
      case 's': { const c1 = lastC ? [2 * cx - lastC[0], 2 * cy - lastC[1]] : [cx, cy]; const c2 = [num() + ox, num() + oy], p = [num() + ox, num() + oy]; seg(c1, c2, p); lastC = c2; break }
      case 'q': { const q = [num() + ox, num() + oy], p = [num() + ox, num() + oy]; seg([cx + 2 / 3 * (q[0] - cx), cy + 2 / 3 * (q[1] - cy)], [p[0] + 2 / 3 * (q[0] - p[0]), p[1] + 2 / 3 * (q[1] - p[1])], p); lastC = null; break }
      case 'z': cur.closed = true; if (Math.hypot(cx - sx, cy - sy) > 1e-6) seg([cx, cy], [sx, sy], [sx, sy], true); [cx, cy] = [sx, sy]; lastC = null; break
      default: throw new Error('lệnh SVG chưa hỗ trợ: ' + cmd)
    }
  }
  return subs
}
// Mỗi đỉnh nhận tay cầm vào (từ đoạn trước) và tay cầm ra (đoạn sau), đổi sang góc + độ dài so với đỉnh.
function vertices(sub) {
  const n = sub.segs.length, out = []
  const count = sub.closed ? n : n + 1
  for (let k = 0; k < count; k++) {
    const p = k < n ? sub.segs[k].p0 : sub.segs[n - 1].p1
    const prev = k > 0 ? sub.segs[k - 1] : sub.closed ? sub.segs[n - 1] : null
    const next = k < n ? sub.segs[k] : null
    const hin = prev && !prev.line ? prev.c2 : p, hout = next && !next.line ? next.c1 : p
    out.push({ p, hin, hout })
  }
  return out
}

// ---------- dựng cây đối tượng ----------
const OFF = [10, 18] // artboard rộng hơn hình 120×120 để còn chỗ nhảy, nghiêng
const list = [] // phần tử: { type, props, abs }
function make(type, name, parentId, absPos, props = {}) {
  const pAbs = parentId === 0 ? [0, 0] : list[parentId - 1].abs
  const p = { 4: name, 5: parentId, ...props }
  if (absPos) { p[13] = absPos[0] - pAbs[0]; p[14] = absPos[1] - pAbs[1] }
  list.push({ type, props: p, abs: absPos ?? pAbs })
  return list.length
}
const A = (x, y) => [x + OFF[0], y + OFF[1]]
function paints(shapeId, { fill, stroke, width = 3, cap = 1 }) {
  if (fill) { const f = make(T.fill, '', shapeId, null); make(T.solid, '', f, null, { 37: col(fill) }) }
  if (stroke) { const s = make(T.stroke, '', shapeId, null, { 47: width, 48: cap, 49: 1 }); make(T.solid, '', s, null, { 37: col(stroke) }) }
}
function pathShape(name, parentId, pivot, d, style) {
  const sh = make(T.shape, name, parentId, A(...pivot))
  const sAbs = list[sh - 1].abs
  for (const sub of parsePath(d)) {
    const pth = make(T.points, '', sh, sAbs, { 32: sub.closed })
    for (const v of vertices(sub)) {
      const x = v.p[0] + OFF[0] - sAbs[0], y = v.p[1] + OFF[1] - sAbs[1]
      const dIn = Math.hypot(v.hin[0] - v.p[0], v.hin[1] - v.p[1]), dOut = Math.hypot(v.hout[0] - v.p[0], v.hout[1] - v.p[1])
      if (dIn < 1e-6 && dOut < 1e-6) { list.push({ type: T.straight, props: { 5: pth, 24: x, 25: y }, abs: sAbs }); continue }
      list.push({ type: T.cubic, abs: sAbs, props: {
        5: pth, 24: x, 25: y,
        84: Math.atan2(v.hin[1] - v.p[1], v.hin[0] - v.p[0]), 85: dIn,
        86: Math.atan2(v.hout[1] - v.p[1], v.hout[0] - v.p[0]), 87: dOut,
      } })
    }
  }
  paints(sh, style)
  return sh
}
function ellipse(name, parentId, cx, cy, rx, ry, fill) {
  const sh = make(T.shape, name, parentId, A(cx, cy))
  make(T.ellipse, '', sh, list[sh - 1].abs, { 20: rx * 2, 21: ry * 2 })
  paints(sh, { fill })
  return sh
}
function rrect(name, parentId, x, y, w, h, r, fill) {
  const sh = make(T.shape, name, parentId, A(x + w / 2, y + h / 2))
  make(T.rect, '', sh, list[sh - 1].abs, { 20: w, 21: h, 31: r })
  paints(sh, { fill })
  return sh
}

// Rive vẽ phần tử đứng TRƯỚC trong file lên TRÊN. Nên tạo các nút khung trước, rồi hình từ lớp trên cùng xuống dưới cùng.
const body = make(T.node, 'body', 0, A(60, 108))
const head = make(T.node, 'head', body, A(60, 60))
const eyes = make(T.node, 'eyes', head, A(60, 50))
const pupils = make(T.node, 'pupils', eyes, A(60, 52))
pathShape('beakTop', head, [60, 62], 'M52 60h16c0 3-1 5-2 7H54c-1-2-2-4-2-7z', { fill: '#ff9600' })
pathShape('beak', head, [60, 64], 'M52 60h16c0 7-4 12-8 12s-8-5-8-12z', { fill: '#ffc800' })
ellipse('glintL', pupils, 49, 48.5, 3, 3, '#ffffff')
ellipse('glintR', pupils, 77, 48.5, 3, 3, '#ffffff')
ellipse('pupilL', pupils, 46, 52, 8, 8, '#24323a')
ellipse('pupilR', pupils, 74, 52, 8, 8, '#24323a')
ellipse('eyeL', eyes, 44, 50, 15, 15, '#ffffff')
ellipse('eyeR', eyes, 76, 50, 15, 15, '#ffffff')
const browL = pathShape('browL', head, [42, 31], 'M32 30q10-5 20 1', { stroke: '#0a5870', width: 5 })
const browR = pathShape('browR', head, [78, 31], 'M68 31q10-6 20-1', { stroke: '#0a5870', width: 5 })
pathShape('mask', head, [60, 50], 'M24 50c0-12 9-20 20-20 7 0 13 3 16 9 3-6 9-9 16-9 11 0 20 8 20 20s-9 20-20 20c-7 0-13-3-16-9-3 6-9 9-16 9-11 0-20-8-20-20z', { fill: '#0d85a6' })
pathShape('marks', body, [60, 80], 'M50 76h7M63 76h7M56 85h8', { stroke: '#7fd0e3', width: 3.5 })
pathShape('belly', body, [60, 80], 'M38 78c0-10 10-16 22-16s22 6 22 16-10 20-22 20-22-10-22-20z', { fill: '#b8eaf5' })
pathShape('shade', body, [60, 80], 'M20 70v2c0 22 16 34 40 34s40-12 40-34v-2c-6 14-20 22-40 22S26 84 20 70z', { fill: '#1596b8' })
pathShape('torso', body, [60, 60], 'M20 46c0-10 2-22 6-32 8 2 14 7 18 12h32c4-5 10-10 18-12 4 10 6 22 6 32v26c0 22-16 34-40 34S20 94 20 72z', { fill: '#1cb0d4' })
const wingL = pathShape('wingL', body, [30, 60], 'M22 56c-12 4-14 26-4 36 6-2 12-10 14-20z', { fill: '#0a6f8c' })
const wingR = pathShape('wingR', body, [90, 60], 'M98 56c12 4 14 26 4 36-6-2-12-10-14-20z', { fill: '#0a6f8c' })
rrect('legL', body, 40, 100, 16, 10, 5, '#ff9600')
rrect('legR', body, 64, 100, 16, 10, 5, '#ff9600')
const shadow = ellipse('shadow', 0, 60, 113, 26, 4.5, '#1f0b3b40')

// Hai bộ nội suy dùng chung: êm (ease-in-out) và nảy (vượt quá rồi về).
const EASE = list.length + 1; list.push({ type: T.ease, props: { 63: 0.42, 64: 0, 65: 0.58, 66: 1 } })
const SPRING = list.length + 1; list.push({ type: T.ease, props: { 63: 0.34, 64: 1.56, 65: 0.64, 66: 1 } })

// ---------- hoạt ảnh ----------
const base = id => list[id - 1].props
const rest = (id, k) => (k === P.x ? base(id)[13] ?? 0 : k === P.y ? base(id)[14] ?? 0 : k === P.rot ? 0 : 1)
// track(id, khóa, [[khung, độ lệch so với tư thế nghỉ], ...], kiểu nội suy)
const anims = []
function anim(name, dur, loop, tracks) { anims.push({ name, dur, loop, tracks }) }
const tr = (id, key, keys, interp = EASE) => ({ id, key, keys, interp })
const deg = d => d * Math.PI / 180

anim('idle', 240, 1, [
  tr(body, P.sy, [[0, 0], [60, -0.015], [120, 0], [180, -0.015], [240, 0]]),
  tr(body, P.sx, [[0, 0], [60, 0.025], [120, 0], [180, 0.025], [240, 0]]),
  tr(wingL, P.rot, [[0, 0], [60, deg(-12)], [120, 0], [180, deg(-12)], [240, 0]]),
  tr(wingR, P.rot, [[0, 0], [60, deg(12)], [120, 0], [180, deg(12)], [240, 0]]),
  tr(head, P.rot, [[0, 0], [160, 0], [180, deg(-7)], [204, deg(5)], [226, 0], [240, 0]]),
  tr(pupils, P.x, [[0, 0], [90, 0], [100, 2], [150, 2], [160, 0], [240, 0]]),
])
anim('blink', 288, 1, [tr(eyes, P.sy, [[0, 0], [268, 0], [274, -0.92], [280, 0], [288, 0]])])
const hops = [], flapL = [], flapR = [], shadowS = []
for (let h = 0; h < 3; h++) {
  const s = h * 42
  hops.push([s, 0], [s + 17, -16], [s + 34, 0], [s + 42, 0])
  shadowS.push([s, 0], [s + 17, -0.3], [s + 34, 0])
}
for (let f = 0; f <= 126; f += 7) { const up = (f / 7) % 2; flapL.push([f, up ? deg(-28) : 0]); flapR.push([f, up ? deg(28) : 0]) }
anim('happy', 126, 0, [
  tr(body, P.y, hops, SPRING),
  tr(body, P.sy, [[0, 0], [17, 0.04], [34, -0.05], [42, 0], [59, 0.04], [76, -0.05], [84, 0], [101, 0.04], [118, -0.05], [126, 0]]),
  tr(shadow, P.sx, shadowS), tr(shadow, P.sy, shadowS),
  tr(wingL, P.rot, flapL), tr(wingR, P.rot, flapR),
  tr(browL, P.y, [[0, 0], [8, -3], [118, -3], [126, 0]]), tr(browR, P.y, [[0, 0], [8, -3], [118, -3], [126, 0]]),
])
anim('sad', 36, 0, [
  tr(body, P.y, [[0, 0], [36, 3]]), tr(body, P.sy, [[0, 0], [36, -0.05]]), tr(body, P.sx, [[0, 0], [36, 0.02]]),
  tr(browL, P.rot, [[0, 0], [24, deg(-16)]]), tr(browR, P.rot, [[0, 0], [24, deg(16)]]), // đuôi mày trong nhướng lên: buồn, không phải giận
  tr(browL, P.y, [[0, 0], [24, 2]]), tr(browR, P.y, [[0, 0], [24, 2]]),
  tr(pupils, P.y, [[0, 0], [24, 3]]),
  tr(wingL, P.rot, [[0, 0], [36, deg(8)]]), tr(wingR, P.rot, [[0, 0], [36, deg(-8)]]),
])
anim('poke', 48, 0, [
  tr(body, P.y, [[0, 0], [14, -18], [29, -6], [40, 0], [48, 0]], SPRING),
  tr(body, P.rot, [[0, 0], [14, deg(-12)], [29, deg(10)], [48, 0]]),
  tr(body, P.sx, [[0, 0], [14, 0.05], [40, 0.06], [48, 0]]), tr(body, P.sy, [[0, 0], [14, 0.05], [40, -0.06], [48, 0]]),
  tr(eyes, P.sy, [[0, 0], [8, -0.9], [20, -0.9], [26, 0]]),
  tr(wingL, P.rot, [[0, 0], [10, deg(-30)], [24, deg(-30)], [36, 0]]), tr(wingR, P.rot, [[0, 0], [10, deg(30)], [24, deg(30)], [36, 0]]),
])

// ---------- ghi file ----------
bytes.push(...Buffer.from('RIVE')); varuint(7); varuint(0); varuint(0)
varuint(0) // bảng thuộc tính lạ: rỗng (mọi khóa đều là khóa runtime biết sẵn)
obj(T.backboard)
obj(T.artboard, { 4: 'Owl', 7: 140, 8: 140, 11: 0, 12: 0, 196: false })
for (const c of list) obj(c.type, c.props)
const ANIM = {}
anims.forEach((a, i) => {
  ANIM[a.name] = i
  obj(T.anim, { 55: a.name, 56: 60, 57: a.dur, 59: a.loop })
  const byObj = new Map()
  for (const t of a.tracks) { if (!byObj.has(t.id)) byObj.set(t.id, []); byObj.get(t.id).push(t) }
  for (const [id, ts] of byObj) {
    obj(T.kobj, { 51: id })
    for (const t of ts) {
      obj(T.kprop, { 53: t.key })
      for (const [frame, dv] of t.keys) obj(T.kfd, { 67: frame, 68: 2, 69: t.interp, 70: rest(t.id, t.key) + dv })
    }
  }
})
// Máy trạng thái "Owl": số mood (0 nghỉ, 1 vui, 2 buồn) và kích hoạt poke (chạm).
obj(T.sm, { 55: 'Owl' })
obj(T.smNum, { 138: 'mood', 140: 0 })
obj(T.smTrig, { 138: 'poke' })
const st = (animName) => obj(T.animState, { 149: ANIM[animName] })
const go = (to, extra = {}) => obj(T.trans, { 151: to, 158: 150, ...extra })
const when = v => obj(T.condNum, { 155: 0, 156: 0, 157: v })
// lớp 1: tâm trạng — 0 entry, 1 any, 2 exit, 3 idle, 4 happy, 5 sad
obj(T.layer, { 138: 'mood' })
obj(T.entry); go(3)
obj(T.any)
obj(T.exit)
st('idle'); go(4); when(1); go(5); when(2)
st('happy'); go(3); when(0); go(5); when(2)
st('sad'); go(3); when(0); go(4); when(1)
// lớp 2: chớp mắt liên tục
obj(T.layer, { 138: 'blink' })
obj(T.entry); go(3, { 158: 0 })
obj(T.any)
obj(T.exit)
st('blink')
// lớp 3: chạm → nhảy, xong thì ra exit để không đè lớp tâm trạng
obj(T.layer, { 138: 'poke' })
obj(T.entry)
obj(T.any); go(3, { 158: 0 }); obj(T.condTrig, { 155: 1 })
obj(T.exit)
st('poke'); go(2, { 158: 0, 152: 4 | 8, 160: 100 })

writeFileSync(new URL('../public/owl.riv', import.meta.url), Buffer.from(bytes))
console.log(`public/owl.riv: ${bytes.length} byte, ${list.length} thành phần, ${anims.length} hoạt ảnh, 1 máy trạng thái`)
