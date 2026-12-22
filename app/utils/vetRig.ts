// Khớp của Ớt: ảnh từng bộ phận (render từ Blender, xem scripts/vet3d) vẽ lên canvas, nối bằng lò xo.
// Toạ độ theo khung 640 của atlas; góc tính bằng độ, dương là quay theo chiều kim đồng hồ trên màn hình.
export const VET_MOODS = ['idle', 'happy', 'sad', 'wave', 'surprised', 'think', 'determined', 'lookLeft', 'lookRight', 'sleep', 'cheer'] as const
export type Mood = typeof VET_MOODS[number]
type Side = 'L' | 'R'
type XY = [number, number]
type ViewInfo = Record<'eyeL' | 'eyeR' | 'browL' | 'browR', XY>
export interface VetAtlas { px: number; sprites: Record<string, number[]>; info: Record<string, any> }

const REST = {
  yaw: 0, down: 0, roll: 0, hx: 0, hy: 0, lean: 0, sq: 1, jump: 0,
  wl: 16, wr: 16, tail: 0, crest: 0,
  bl: 0, br: 0, tl: 0, tr: 0, // lông mày: nhấc lên, nghiêng (dương: đầu trong thấp)
  gx: 0, gy: 0, eye: 1,
}
type Key = keyof typeof REST
type Wing = 'rest' | 'out' | 'up' | 'hip' | 'chin'
interface Pose { to?: Partial<Record<Key, number>>; wingL?: Wing; wingR?: Wing; eyes?: 'ball' | 'happy' | 'shut'; lid?: 'sad' | 'det'; jaw?: 's' | 'f' | 'm' | 'o' | 'u' }
const WING_AT: Record<Wing, number> = { rest: 16, out: 56, up: 121, hip: 42, chin: 0 }

export const VET_POSES: Record<Mood, Pose> = {
  idle: {},
  happy: { to: { roll: 5, wl: 52, wr: 52, bl: 9, br: 9, crest: 3 }, wingL: 'out', wingR: 'out', eyes: 'happy', jaw: 'm' },
  cheer: { to: { wl: 105, wr: 105, bl: 11, br: 11, hy: -4, crest: 2 }, wingL: 'up', wingR: 'up', eyes: 'happy', jaw: 'o' },
  sad: { to: { down: 1, roll: -7, hy: 3, sq: 0.965, wl: 9, wr: 9, tl: -26, tr: -26, bl: 3, br: 3, gx: -0.3, gy: -0.5, crest: -5, tail: 6 }, lid: 'sad', jaw: 'f' },
  wave: { to: { roll: -7, lean: -2, wl: 20, wr: 121, bl: 9, br: 9 }, wingR: 'up', jaw: 'm' },
  surprised: { to: { wl: 66, wr: 66, bl: 15, br: 15, eye: 1.13, sq: 1.035, hy: -5 }, wingL: 'out', wingR: 'out', jaw: 'u' },
  think: { to: { yaw: 9, roll: 8, lean: 1.5, wl: 14, wr: 0, bl: 13, br: -2, tl: 4, tr: 12, gx: 0.75, gy: 0.9 }, wingR: 'chin', jaw: 'f' },
  determined: { to: { wl: 42, wr: 42, bl: -25, br: -25, tl: 20, tr: 20, sq: 1.015 }, wingL: 'hip', wingR: 'hip', lid: 'det' },
  lookLeft: { to: { yaw: -27, roll: -3, gx: -0.7, bl: 5, br: 5 } },
  lookRight: { to: { yaw: 27, roll: 3, gx: 0.7, bl: 5, br: 5 } },
  sleep: { to: { down: 1, roll: 9, hy: 6, sq: 0.965, wl: 10, wr: 10, bl: -4, br: -4, crest: -4, tail: 6 }, eyes: 'shut', jaw: 'f' },
}

// [tần số Hz, độ tắt dần]: dưới 1 thì vọt qua rồi dội lại
const SPRING: Partial<Record<Key, XY>> = {
  yaw: [3.4, 0.9], down: [4, 1], roll: [2.6, 0.5], hx: [3, 0.6], hy: [3, 0.55], lean: [2.2, 0.5], sq: [3.6, 0.42],
  wl: [2.9, 0.5], wr: [2.9, 0.5], tail: [1.7, 0.4], crest: [2.6, 0.26], gx: [7, 1], gy: [7, 1], eye: [4.5, 0.45],
}
const TAU = Math.PI * 2, rad = Math.PI / 180
const wave = (t: number, hz: number) => Math.sin(t * TAU * hz)
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

interface Slot { now: string; was: string; k: number }
export interface VetState { mood: Mood; t: number; clock: number; x: Record<Key, number>; v: Record<Key, number>; slot: Record<string, Slot>; blink: number; blinkAt: number; poked: number; glance: number; glanceAt: number; hopY: number; hopS: number; view: string; aim: number; seed: number }

const rnd = (s: VetState) => { s.seed = (s.seed * 16807) % 2147483647; return s.seed / 2147483647 }
const YAWS = [-27, -18, -9, 0, 9, 18, 27]
const pickView = (x: Record<Key, number>, old: string) => {
  if (x.down > 0.5) return 'd'
  const cur = old === 'd' ? 0 : +old.slice(1)
  return Math.abs(x.yaw - cur) > 5.5 || old === 'd' ? `y${YAWS.reduce((a, b) => (Math.abs(b - x.yaw) < Math.abs(a - x.yaw) ? b : a))}` : old
}
const slotsOf = (p: Pose, view: string) => ({ view, wingL: p.wingL ?? 'rest', wingR: p.wingR ?? 'rest', eyes: p.eyes ?? 'ball', lid: p.lid ?? '', jaw: p.jaw ?? 's' })

/** Trạng thái đã đứng yên ở một tâm trạng. */
export function vetState(mood: Mood = 'idle', seed = 1 + Math.floor(Math.random() * 1e6)): VetState {
  const p = VET_POSES[mood], x = { ...REST, ...p.to }, view = pickView(x, 'd')
  const slot = Object.fromEntries(Object.entries(slotsOf(p, view)).map(([k, now]) => [k, { now, was: now, k: 1 }]))
  return { mood, t: 9, clock: 0, x, v: Object.fromEntries(Object.keys(REST).map(k => [k, 0])) as Record<Key, number>, slot, blink: 0, blinkAt: 1.5, poked: -9, glance: 0, glanceAt: 3, hopY: 0, hopS: 0, view, aim: x.yaw, seed }
}
export function vetMood(s: VetState, mood: Mood) {
  if (mood === s.mood) return
  s.mood = mood; s.t = 0; s.v.sq -= 0.9; s.v.crest += 60; s.glance = 0; s.glanceAt = 4
  if (mood !== 'sleep') s.blinkAt = s.clock + 0.02
}
export function vetPoke(s: VetState) { s.poked = 0; s.v.sq -= 1.4; s.v.crest += 120 }

/** Một cú nhảy bắt đầu ở t0: khuỵu xuống, bay, chạm đất. Trả [độ cao, độ nén]. */
function hop(t: number, t0: number, h: number, d = 0.42): XY {
  const u = (t - t0) / d
  if (u < -0.35 || u > 1.45) return [0, 0]
  if (u < 0) return [0, -0.09 * Math.sin((u + 0.35) / 0.35 * Math.PI)]
  if (u <= 1) return [h * 4 * u * (1 - u), 0.05 * Math.sin(u * Math.PI)]
  return [0, -0.1 * Math.sin((u - 1) / 0.45 * Math.PI)]
}

/** Diễn xuất theo thời gian của từng tâm trạng, cộng lên tư thế gốc. */
function act(s: VetState, to: Record<Key, number>) {
  const { mood, t, clock: c } = s, calm = Math.min(1, t / 1.2)
  let y = 0, q = 0
  const jump = (t0: number, h: number, d?: number) => { const [a, b] = hop(t, t0, h, d); y += a; q += b }
  const again = (from: number, every: number) => from + Math.floor(Math.max(0, t - from) / every) * every
  const breath = wave(c, mood === 'sleep' ? 0.2 : 0.31), deep = mood === 'sleep' ? 0.022 : 0.011
  q += breath * deep; to.hy -= breath * deep * 170; to.wl += breath * 1.6; to.wr += breath * 1.6; to.tail += wave(c, 0.23) * 3
  if (mood === 'idle') { to.roll += wave(c, 0.11) * 1.6; to.yaw += s.glance * 18; to.gx += s.glance * 0.6; to.gy += Math.abs(s.glance) * 0.25 }
  if (mood === 'happy') { jump(0.12, 34, 0.36); jump(0.72, 20, 0.32); jump(again(4.5, 4.5), 16, 0.32); to.roll += wave(t, 0.5) * 4 * calm; to.wl += wave(t, 1.6) * 5; to.wr += wave(t, 1.6) * 5; to.tail += wave(t, 1.6) * 7 }
  if (mood === 'cheer') {
    jump(0.16, 74, 0.5); jump(0.98, 62, 0.46); jump(1.74, 40, 0.42); jump(again(4, 2.6), 34, 0.4)
    const flap = t < 2.4 ? 9 : 6; to.wl += wave(t, 2.4) * flap; to.wr += wave(t + 0.03, 2.4) * flap; to.roll += wave(t, 0.8) * 5; to.tail += wave(t, 2) * 9
  }
  if (mood === 'wave') { const busy = t % 3.6 < 1.9 ? 1 : 0.25; to.wr += wave(t, 2.1) * 17 * busy; to.roll += wave(t, 0.4) * 2; to.tail += wave(t, 1) * 4; if (t < 1) jump(0.1, 18, 0.32) }
  if (mood === 'sad') { const sigh = Math.max(0, wave(t, 0.16)) ** 6; q -= sigh * 0.025; to.hy += sigh * 5; to.roll += wave(c, 0.13) * 1.2 }
  if (mood === 'surprised') { jump(0.05, 38, 0.32); const shiver = Math.max(0, 1 - t / 1.4); to.wl += wave(t, 7) * 5 * shiver; to.wr += wave(t, 7) * 5 * shiver; to.eye += 0.12 * shiver }
  if (mood === 'think') { const left = t % 6.4 > 3.4; to.gx = left ? -0.55 : 0.75; to.roll += left ? -4 : 0; to.wr += Math.max(0, wave(t, 0.31)) * wave(t, 1.8) * 5 }
  if (mood === 'determined') { const nod = t % 5 < 0.7 ? Math.sin(t % 5 / 0.7 * Math.PI) : 0; to.hy += nod * 9; q -= nod * 0.02 }
  if (mood === 'lookLeft' || mood === 'lookRight') { const peek = t > 2 && (t - 2) % 5.2 > 3.9 ? 1 : 0; to.yaw *= 1 - peek * 0.7; to.gx *= 1 - peek * 1.1 }
  if (s.poked >= 0 && s.poked < 1) { const [a, b] = hop(s.poked, 0.1, 40, 0.38); y += a; q += b }
  s.hopY = y; s.hopS = q
}

/** Tiến dt giây. */
export function vetStep(s: VetState, dt: number) {
  dt = Math.min(dt, 0.1); s.t += dt; s.clock += dt
  if (s.poked >= 0) { s.poked += dt; if (s.poked > 1) s.poked = -9 }
  const p = s.poked >= 0 && s.mood !== 'cheer' ? VET_POSES.happy : VET_POSES[s.mood], to = { ...REST, ...p.to }
  if (s.clock > s.glanceAt) { s.glance = s.glance ? 0 : rnd(s) > 0.5 ? 1 : -1; s.glanceAt = s.clock + (s.glance ? 1.1 : 3.5 + rnd(s) * 4) }
  const y0 = s.hopY; act(s, to)
  const vy = (s.hopY - y0) / dt
  if (Math.abs(to.yaw - s.aim) > 6) { s.aim = to.yaw; if (s.blinkAt > s.clock) s.blinkAt = s.clock } // quay đầu thì chớp mắt, che lúc đổi hình
  to.crest -= clamp(s.v.roll * 0.09, -9, 9); to.wl += clamp(-vy * 0.035, -9, 12); to.wr += clamp(-vy * 0.035, -9, 12); to.tail += clamp(vy * 0.03, -10, 10)
  const n = Math.ceil(dt / (1 / 90)), h = dt / n
  for (const k of Object.keys(REST) as Key[]) {
    const [hz, z] = SPRING[k] ?? [4, 0.8], w = hz * TAU
    for (let i = 0; i < n; i++) { s.v[k] += (w * w * (to[k] - s.x[k]) - 2 * z * w * s.v[k]) * h; s.x[k] += s.v[k] * h }
  }
  // chớp mắt: 0 mở, 1 nhắm
  if (s.clock > s.blinkAt + 0.24) s.blinkAt = s.clock + (s.t > 2 && rnd(s) < 0.18 ? 0.12 : 2.2 + rnd(s) * 3.4)
  const b = s.clock - s.blinkAt
  s.blink = b < 0 ? 0 : b < 0.07 ? b / 0.07 : b < 0.11 ? 1 : Math.max(0, 1 - (b - 0.11) / 0.11)
  s.view = pickView(s.x, s.view)
  for (const [k, now] of Object.entries(slotsOf(p, s.view))) {
    const o = s.slot[k]!
    if (o.now !== now) { o.was = o.now; o.now = now; o.k = 0 }
    o.k = Math.min(1, o.k + dt / (k === 'view' ? 0.05 : 0.11))
  }
}

let scratch: HTMLCanvasElement | undefined
/** mini: đầu to thân nhỏ, cho cỡ dưới 60 px. Vẽ vào khung 640 × 640; người gọi tự đặt scale. scale: 1 với atlas-640, 0.5 với atlas-320. */
export function vetDraw(g: CanvasRenderingContext2D, img: CanvasImageSource, A: VetAtlas, s: VetState, scale: number, opt: { shadow?: boolean; mini?: boolean } = {}) {
  const { x, slot } = s, I = A.info, neck = I.neck as XY, foot = I.foot as XY, hip = I.hip as XY
  const spr = (n: string) => { const r = A.sprites[n]; if (r) g.drawImage(img, r[0]! * scale, r[1]! * scale, r[2]! * scale, r[3]! * scale, r[4]!, r[5]!, r[2]!, r[3]!); return !!r }
  const about = (at: XY, deg: number, sx = 1, sy = sx, dx = 0, dy = 0) => { g.translate(at[0] + dx, at[1] + dy); g.rotate(deg * rad); g.scale(sx, sy); g.translate(-at[0], -at[1]) }
  const saved = (f: () => void) => { g.save(); f(); g.restore() }
  // đổi hình: cái cũ mờ đi sau khi cái mới đã hiện đủ, nên không bị nhìn xuyên
  const swap = (o: Slot, f: (n: string) => void) => {
    if (o.k < 1 && o.was) saved(() => { g.globalAlpha *= Math.min(1, 2 * (1 - o.k)); f(o.was) })
    if (o.now) saved(() => { g.globalAlpha *= Math.min(1, 2 * o.k); f(o.now) })
  }
  const wing = (side: Side, front: boolean) => swap(slot[`wing${side}`]!, (n) => {
    if ((n === 'chin') !== front) return
    about(I[side], (side === 'R' ? -1 : 1) * (x[side === 'R' ? 'wr' : 'wl'] - WING_AT[n as Wing])); spr(`wing${side}.${n}`)
  })
  const face = (v: string) => {
    const i = I[v] as ViewInfo, u = I.unit as number
    spr(`head.${v}`)
    saved(() => { const c = A.sprites[`crest.${v}`]!; about([c[4]! + c[2]! / 2, c[5]! + c[3]! * 0.8], x.crest, 1, 1 + clamp(s.hopS * 0.8, -0.1, 0.1)); spr(`crest.${v}`) })
    for (const side of ['L', 'R'] as const) {
      swap(slot.eyes!, (e) => {
        if (e !== 'ball') { spr(`${e}${side}.${v}`) || spr(`shut${side}.${v}`); return }
        if (s.blink > 0.8) { spr(`shut${side}.${v}`); return }
        about(i[`eye${side}`], 0, x.eye, x.eye * (1 - 0.82 * s.blink), x.gx * 0.12 * u, -x.gy * 0.1 * u); spr(`ball${side}.${v}`)
      })
      if (s.blink <= 0.8) swap(slot.lid!, n => void spr(`lid${side}.${n}`))
    }
    swap(slot.jaw!, n => void (spr(`jaw.${v}.${n}`) || spr(`jaw.${v}.${n === 'u' ? 'f' : 's'}`)))
    spr(`beak.${v}`)
    for (const side of ['L', 'R'] as const) saved(() => {
      const r = side === 'R'; about(i[`brow${side}`], (r ? -1 : 1) * x[r ? 'tr' : 'tl'], 1, 1, 0, -x[r ? 'br' : 'bl']); spr(`brow${side}.${v}`)
    })
  }
  const up = s.hopY + x.jump, sq = x.sq + s.hopS
  if (opt.shadow !== false) saved(() => {
    const k = clamp(1 - up / 190, 0.45, 1); g.translate(foot[0], foot[1] + 8); g.scale(150 * k, 17 * k)
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [a, o] of [[0, 0.34], [0.55, 0.22], [1, 0]] as XY[]) r.addColorStop(a, `rgba(12,24,40,${o * k})`)
    g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill()
  })
  g.translate(0, -up)
  saved(() => {
    about(foot, x.lean, 1 / Math.sqrt(sq), sq)
    saved(() => { about(hip, -x.tail); spr('tail') })
    spr('body'); wing('L', false); wing('R', false)
    const big = opt.mini ? 1.42 : 1
    about(neck, x.roll, big * sq ** -0.35, big * sq ** -0.45, x.hx, x.hy + (opt.mini ? 62 : 0))
    const o = slot.view!
    face(o.k < 1 ? o.was : o.now)
    if (o.k < 1) { // vẽ đầu mới ra giấy nháp rồi phủ cả cụm, nếu không từng lớp trong mờ sẽ lộ nhau
      const pad = scratch ??= document.createElement('canvas'), { width, height } = g.canvas, main = g, h = pad.getContext('2d')!
      pad.width = width; pad.height = height; h.imageSmoothingQuality = 'high'; h.setTransform(g.getTransform())
      g = h; face(o.now); g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= o.k; g.drawImage(pad, 0, 0)
    }
  })
  spr('feet')
  saved(() => { about(foot, x.lean, 1 / Math.sqrt(sq), sq); wing('L', true); wing('R', true) })
  if (s.mood === 'sleep' && !opt.mini) for (let i = 0; i < 3; i++) saved(() => {
    const u = ((s.clock / 3.6 + i / 3) % 1); g.globalAlpha *= Math.min(1, u * 5, (1 - u) * 3) * Math.min(1, s.t)
    const z = A.sprites.zed!; about([z[4]! + z[2]! / 2, z[5]! + z[3]! / 2], wave(u, 1) * 12, 0.45 + u * 0.75, undefined, 130 + u * 70 + wave(u, 1.2) * 8, -110 - u * 170); spr('zed')
  })
}
