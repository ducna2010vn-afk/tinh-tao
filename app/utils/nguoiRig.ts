// Khớp của người trong phim: ảnh từng bộ phận (render từ Blender, xem scripts/vet3d/nguoi.py) vẽ lên canvas.
// Toạ độ theo khung 800 của atlas; góc tính bằng độ, dương là quay theo chiều kim đồng hồ trên màn hình.
import { type Atlas, type XY, blinkStep, clamp, hop, pen, rnd, springs, wave } from './rig.ts'

export const NGUOI = ['be', 'teen', 'teen-nam', 'nguoi-lon', 'nguoi-lon-nu', 'ba'] as const
export type Who = (typeof NGUOI)[number]
export const NGUOI_POSES = ['idle', 'phone', 'surprised', 'worried', 'think', 'relieved', 'no', 'point'] as const
export type Pose = (typeof NGUOI_POSES)[number]
type Side = 'L' | 'R'
type Mouth = 'smile' | 'flat' | 'frown' | 'o' | 'grin' | 'a' | 'e'

const REST = {
  yaw: 0, down: 0, roll: 0, hx: 0, hy: 0, lean: 0, sq: 1,
  al: 0, ar: 0, wl: 0, wr: 0, // tay: quãng đường từ buông tới tư thế (0..1), góc cộng thêm (dương là dang ra)
  bl: 0, br: 0, tl: 0, tr: 0, // lông mày: nhấc lên, nghiêng (dương: đầu trong thấp)
  gx: 0, gy: 0, eye: 1, pony: 0,
}
type Key = keyof typeof REST
interface Do { to?: Partial<Record<Key, number>>; armL?: string; armR?: string; eyes?: 'ball' | 'happy'; mouth: Mouth; shut?: Mouth }
export const NGUOI_DO: Record<Pose, Do> = {
  idle: { mouth: 'smile' },
  phone: { to: { down: 1, roll: 3, hy: 3, bl: 3, br: 3, tl: -4, tr: -4, gx: 0.1, gy: -0.3 }, armL: 'phone', mouth: 'flat' },
  surprised: { to: { bl: 20, br: 20, eye: 1.16, sq: 1.02, hy: -5 }, armL: 'cheek', armR: 'cheek', mouth: 'o' },
  worried: { to: { yaw: 8, roll: 5, hy: 5, sq: 0.985, tl: -20, tr: -20, bl: 7, br: 7, gx: 0.35 }, armL: 'phone', armR: 'cheek', mouth: 'frown' },
  think: { to: { yaw: 8, roll: 6, lean: 1, bl: 15, br: 2, tr: 8, gx: 0.6, gy: 0.9 }, armR: 'chin', mouth: 'flat' },
  relieved: { to: { roll: 4, bl: 7, br: 7, tl: -6, tr: -6, sq: 0.99, hy: 2 }, armR: 'heart', eyes: 'happy', mouth: 'grin' },
  no: { to: { bl: -9, br: -9, tl: 15, tr: 15 }, armR: 'stop', mouth: 'frown' },
  point: { to: { yaw: 16, roll: -3, lean: 1.5, bl: 9, br: 9, gx: 0.3 }, armR: 'point', mouth: 'grin' },
}

const SPRING: Partial<Record<Key, XY>> = {
  yaw: [3.2, 0.9], down: [4, 1], roll: [2.4, 0.5], hx: [3, 0.6], hy: [3, 0.55], lean: [1.8, 0.55], sq: [3.4, 0.42],
  al: [2.7, 0.62], ar: [2.7, 0.62], wl: [2.6, 0.5], wr: [2.6, 0.5], gx: [7, 1], gy: [7, 1], eye: [4.5, 0.45], pony: [1.7, 0.28],
}
const STEPS = 4 // số ảnh trung gian của mỗi tay, xem dung_nguoi.py
const FRONT = ['cheek', 'chin'] // bàn tay che trước mặt
const OVER = ['phone', 'cheek', 'chin'] // vẽ sau đầu
const YAWS = [-24, -16, -8, 0, 8, 16, 24]
// miệng lúc nói: chạy vòng, chỗ khép dùng miệng của tư thế
const TALK = ['a', 'e', '', 'o', 'a', '', 'e', 'a', 'o', 'e', ''] as const

export interface NguoiState { pose: Pose; talk: boolean; t: number; clock: number; x: Record<Key, number>; v: Record<Key, number>; arm: Record<Side, string>; view: string; blink: number; blinkAt: number; glance: number; glanceAt: number; hopY: number; seed: number }

const pickView = (x: Record<Key, number>, old: string) => {
  if (x.down > 0.5) return 'd'
  const cur = old === 'd' ? 99 : +old.slice(1)
  return Math.abs(x.yaw - cur) > 5 ? `y${YAWS.reduce((a, b) => (Math.abs(b - x.yaw) < Math.abs(a - x.yaw) ? b : a))}` : old
}
const mouthOf = (s: NguoiState): string => {
  const p = NGUOI_DO[s.pose]
  return s.talk ? TALK[Math.floor(s.clock * 8.5) % TALK.length] || (p.mouth === 'grin' ? 'smile' : p.mouth === 'o' ? 'flat' : p.mouth) : p.mouth
}

/** Người đã đứng yên ở một tư thế. */
export function nguoiState(pose: Pose = 'idle', seed = 1 + Math.floor(Math.random() * 1e6)): NguoiState {
  const p = NGUOI_DO[pose], x = { ...REST, ...p.to, al: p.armL ? 1 : 0, ar: p.armR ? 1 : 0 }, view = pickView(x, 'd')
  return { pose, talk: false, t: 9, clock: 0, x, v: Object.fromEntries(Object.keys(REST).map(k => [k, 0])) as Record<Key, number>, arm: { L: p.armL ?? '', R: p.armR ?? '' }, view, blink: 0, blinkAt: 1.5, glance: 0, glanceAt: 2.5, hopY: 0, seed }
}
export function nguoiPose(s: NguoiState, pose: Pose) {
  if (pose === s.pose) return
  s.pose = pose; s.t = 0; s.v.sq -= 0.5; s.v.pony += 60; s.glance = 0; s.glanceAt = s.clock + 3
  s.blinkAt = s.clock + 0.03 // đổi tư thế thì chớp mắt, che lúc đổi hình đầu
}

/** Tiến dt giây. */
export function nguoiStep(s: NguoiState, dt: number) {
  dt = Math.min(dt, 0.1); s.t += dt; s.clock += dt
  const p = NGUOI_DO[s.pose], to = { ...REST, ...p.to } as Record<Key, number>, { t, clock: c } = s
  if (c > s.glanceAt) { s.glance = s.glance ? 0 : rnd(s) > 0.5 ? 1 : -1; s.glanceAt = c + (s.glance ? 1.2 : 3 + rnd(s) * 3.5) }
  // thở, dồn chân
  const breath = wave(c, 0.27)
  to.sq += breath * 0.008; to.hy -= breath * 2.2; to.wl += breath * 1.1; to.wr += breath * 1.1; to.lean += wave(c, 0.09) * 0.7; to.roll += wave(c, 0.12) * 1.1
  let q = 0, y = 0
  const jump = (t0: number, h: number, d?: number) => { const [a, b] = hop(t, t0, h, d); y += a; q += b * 0.6 }
  if (s.pose === 'idle') { to.yaw += s.glance * 14; to.gx += s.glance * 0.5 }
  if (s.pose === 'phone') { const scroll = t % 3.8; to.gy -= scroll < 2.4 ? scroll * 0.12 : 0; to.al += Math.max(0, wave(t, 0.26)) * 0.02 }
  if (s.pose === 'surprised') { jump(0.05, 20, 0.3); const shiver = Math.max(0, 1 - t / 1.2); to.roll += wave(t, 8) * 1.6 * shiver; to.eye += 0.08 * shiver }
  if (s.pose === 'worried') { to.yaw += s.glance * 8; to.roll += wave(t, 0.35) * 2; to.wr += wave(t, 1.3) * 1.5; to.hx += wave(t, 0.35) * 2 }
  if (s.pose === 'think') { const other = t % 6 > 3.4; if (other) { to.gx = -0.55; to.roll -= 4; to.yaw = 0 } to.wr += wave(t, 1.6) * 1.6 * Math.max(0, wave(t, 0.3)) }
  if (s.pose === 'relieved') { const sigh = t < 1.6 ? Math.sin(Math.min(1, t / 0.7) * Math.PI) : 0; q += sigh * 0.02; to.hy -= sigh * 7; to.roll += wave(t, 0.4) * 2.5 }
  if (s.pose === 'no') { const u = t % 3.6, sway = u > 0.12 && u < 1.5 ? Math.sin((u - 0.12) / 1.38 * Math.PI * 4) : 0; to.yaw = sway * 17; to.roll += sway * 2; to.wr += wave(t, 1.8) * 4 * (u < 1.5 ? 1 : 0.2) }
  if (s.pose === 'point') { if (t > 0.35 && t < 0.8) to.wr += 5; const beat = t % 3.2; if (beat > 2.4) to.wr += Math.sin((beat - 2.4) / 0.8 * Math.PI * 2) * 4; if (t % 6 > 4.4) { to.yaw = 0; to.gx = 0 } }
  if (s.talk) { to.roll += wave(c, 0.9) * 1.6; to.hy += Math.max(0, wave(c, 1.7)) * 2.4; to.bl += Math.max(0, wave(c, 0.6)) * 4; to.br += Math.max(0, wave(c, 0.6)) * 4 }
  // tay: hạ về buông rồi mới lên tư thế mới
  for (const side of ['L', 'R'] as const) {
    const k = side === 'L' ? 'al' : 'ar', want = p[`arm${side}`] ?? ''
    if (s.arm[side] !== want && s.x[k] < 0.2) { s.arm[side] = want; s.x[k] = Math.max(0, s.x[k]) }
    to[k] = s.arm[side] === want && want ? 1 + (to[k] - REST[k]) : -0.12 * +(s.arm[side] !== want)
  }
  to.pony -= clamp(s.v.roll * 0.35 + s.v.yaw * 0.12, -26, 26)
  to.sq += q; springs(s.x, s.v, to, SPRING, dt); s.hopY = y; blinkStep(s)
  s.view = pickView(s.x, s.view)
}

/** Vẽ vào khung 800 × 800; người gọi tự đặt scale. */
export function nguoiDraw(g: CanvasRenderingContext2D, img: CanvasImageSource, A: Atlas, s: NguoiState, scale = 1, opt: { shadow?: boolean } = {}) {
  const { x, view: v } = s, I = A.info, neck = I.neck as XY, foot = I.foot as XY, hip = I.hip as XY, i = I[v] as Record<string, XY>, u = I.unit as number, eyes = NGUOI_DO[s.pose].eyes ?? 'ball'
  const { spr, about, saved, shadow } = pen(g, img, A, scale)
  const body = () => about(hip, x.lean, 1 / Math.sqrt(x.sq), x.sq)
  const head = () => { body(); about(neck, x.roll, 1, 1, x.hx, x.hy) }
  const arm = (side: Side, over: boolean) => {
    const name = s.arm[side], a = clamp(side === 'L' ? x.al : x.ar, 0, 1.08), k = name ? Math.min(STEPS, Math.round(a * STEPS)) : 0, sx = side === 'L' ? 1 : -1, piv = I[side] as XY
    const front = FRONT.includes(name) && k > 1
    if (k ? over !== OVER.includes(name) && !front : over) return
    saved(() => {
      body()
      let turn = -(side === 'L' ? x.wl : x.wr) * -sx
      const W = I[`arm${side}.${name}`] as XY[] | undefined
      if (W && a < 1) { // lấp khoảng giữa hai ảnh bằng cách xoay quanh vai
        const u = a * STEPS, i = Math.min(STEPS - 1, Math.floor(u)), f = u - i, at = (n: number) => Math.atan2(W[n]![1] - piv[1], W[n]![0] - piv[0]) * 180 / Math.PI, near = (d: number) => ((d + 540) % 360) - 180
        turn += clamp(k === i ? near(at(i + 1) - at(i)) * f : near(at(i) - at(i + 1)) * (1 - f), -16, 16)
      }
      about(piv, turn); spr(k ? `arm${side}.${name}.${k}${over && front ? 'f' : ''}` : `arm${side}.rest`)
    })
  }
  const face = () => {
    spr(`head.${v}`)
    for (const side of ['L', 'R'] as const) saved(() => {
      if (eyes !== 'ball' || s.blink > 0.8) { spr(`${eyes === 'ball' ? 'shut' : eyes}${side}.${v}`); return }
      about(i[`eye${side}`]!, 0, x.eye, x.eye * (1 - 0.82 * s.blink), x.gx * 0.07 * u, -x.gy * 0.06 * u); spr(`ball${side}.${v}`)
    })
    spr(`mouth.${v}.${mouthOf(s)}`); spr(`glass.${v}`)
    for (const side of ['L', 'R'] as const) saved(() => { const r = side === 'R'; about(i[`brow${side}`]!, (r ? -1 : 1) * x[r ? 'tr' : 'tl'], 1, 1, 0, -x[r ? 'br' : 'bl']); spr(`brow${side}.${v}`) })
  }
  if (opt.shadow !== false) { const k = clamp(1 - s.hopY / 160, 0.5, 1); shadow([foot[0], foot[1] + 10], 165 * k, 19 * k, k) }
  g.translate(0, -s.hopY)
  if (i.pony) saved(() => { head(); about(i.pony!, x.pony); spr(`pony.${v}`) })
  spr('legs')
  saved(() => { body(); spr('body') })
  arm('L', false); arm('R', false)
  saved(() => { head(); face() })
  arm('L', true); arm('R', true)
}
