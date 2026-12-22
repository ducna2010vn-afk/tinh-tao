// Vẹt cướp biển đứng trên tàu. Con vẹt dùng nguyên khớp của Ớt (vetRig.ts) với atlas riêng: chỗ của mào là cái mũ.
// Toạ độ theo khung của tàu (info.tau.khung). Dựng ảnh: scripts/vet3d/dung_hai_tac.py
import { type Atlas, type XY, TAU, clamp, pen, springs, wave } from './rig.ts'
import { type Mood, type VetState, vetDraw, vetMood, vetState, vetStep } from './vetRig.ts'

// mood của màn hải tặc: 0 đang tới, 1 chờ trả lời, 2 đắc ý, 3 thua, 4 thắng
export const HAI_TAC_MOODS: Mood[] = ['wave', 'determined', 'happy', 'sad', 'cheer']
type Key = 'tilt' | 'y' | 'x' | 'buom'
export interface HaiTacState { vet: VetState; mood: number; t: number; hit: number; x: Record<Key, number>; v: Record<Key, number> }

export const haiTacState = (mood = 0, seed?: number): HaiTacState => ({ vet: vetState(HAI_TAC_MOODS[mood], seed), mood, t: 0, hit: -1, x: { tilt: 0, y: mood === 3 ? 26 : 0, x: 0, buom: 1 }, v: { tilt: 0, y: 0, x: 0, buom: 0 } })
export function haiTacMood(s: HaiTacState, mood: number) { s.mood = mood; if (s.hit < 0) vetMood(s.vet, HAI_TAC_MOODS[mood] ?? 'determined') }
/** Trúng đạn: tàu giật lùi, nổ một cụm, hải tặc giật mình rồi mới xịu. */
export function haiTacHit(s: HaiTacState) { s.hit = 0; s.v.tilt += 95; s.v.x += 620; s.v.y -= 260; s.v.buom -= 2.2; vetMood(s.vet, 'surprised') }

export function haiTacStep(s: HaiTacState, dt: number) {
  dt = Math.min(dt, 0.1); s.t += dt
  if (s.hit >= 0) { s.hit += dt; if (s.hit > 1.1) { s.hit = -1; vetMood(s.vet, HAI_TAC_MOODS[s.mood] ?? 'sad') } }
  const lost = s.mood === 3, to = { tilt: wave(s.t, 0.19) * 1.7 + (lost ? 5 : 0), y: wave(s.t, 0.27) * 7 + (lost ? 26 : 0), x: 0, buom: 1 + wave(s.t, 0.33) * 0.012 }
  springs(s.x, s.v, to, { tilt: [0.9, 0.35], y: [1.1, 0.4], x: [1.3, 0.5], buom: [1.6, 0.25] }, dt)
  vetStep(s.vet, dt)
}

/** Vẽ vào khung của tàu; người gọi tự đặt scale. */
export function haiTacDraw(g: CanvasRenderingContext2D, img: CanvasImageSource, A: Atlas, s: HaiTacState) {
  const I = A.info.tau, { spr, about, saved } = pen(g, img, A, 1), foot = A.info.foot as XY, k = 0.74 * I.don / A.info.unit
  saved(() => {
    about(I.giua, s.x.tilt, 1, 1, s.x.x * 0.1, s.x.y)
    flag(g, I.co, s.t)
    spr('tau.back')
    saved(() => { about(I.buom, 0, 1 + (s.x.buom - 1) * 0.6, s.x.buom); spr('tau.sail') })
    saved(() => { g.translate(I.dung[0], I.dung[1]); g.scale(k, k); g.translate(-foot[0], -foot[1]); vetDraw(g, img, A, s.vet, 1, { shadow: false }) })
    spr('tau.front')
    if (s.hit >= 0) boom(g, [I.giua[0] - 10, I.giua[1] + 20], s.hit)
  })
}
/** Cờ đuôi nheo bay về phía sau tàu. */
function flag(g: CanvasRenderingContext2D, [x, y]: XY, t: number) {
  const L = 230, at = (u: number, h: number) => g.lineTo(x + u * L, y + h * 104 + Math.sin(t * 5.5 - u * 5.5) * 15 * u)
  g.fillStyle = '#e8453c'; g.beginPath()
  for (let i = 0; i <= 16; i++) at(i / 16, 0)
  at(0.82, 0.5)
  for (let i = 16; i >= 0; i--) at(i / 16, 1)
  g.closePath(); g.fill()
}
/** Cụm nổ phẳng hai màu và mấy mảnh ván văng. */
function boom(g: CanvasRenderingContext2D, [x, y]: XY, t: number) {
  const star = (r: number, fill: string, turn: number) => {
    g.fillStyle = fill; g.beginPath()
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + turn, q = i % 2 ? r * 0.62 : r * (i % 4 ? 0.88 : 1); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) }
    g.closePath(); g.fill()
  }
  const grow = 1 - (1 - clamp(t / 0.22, 0, 1)) ** 3, out = clamp((t - 0.3) / 0.22, 0, 1), r = 190 * grow * (1 - out)
  if (r > 2) { star(r, '#ff9d2e', 0.1); star(r * 0.72, '#ffd24a', 0.3); star(r * 0.4, '#fffaf0', 0.5) }
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * (0.12 + i / 8 * 0.76), v = 520 + (i * 137 % 5) * 70, px = x + Math.cos(a) * v * t, py = y + Math.sin(a) * v * t + 780 * t * t
    g.save(); g.translate(px, py); g.rotate(t * (6 + i)); g.fillStyle = i % 3 ? '#a8562b' : '#7a3a1c'; g.beginPath(); g.roundRect(-20, -8, 40, 16, 5); g.fill(); g.restore()
  }
}
