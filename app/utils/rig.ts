// Phần chung của các nhân vật ghép từ ảnh render: lò xo, chớp mắt, vẽ lớp lên canvas.
export type XY = [number, number]
export interface Atlas { px: number; sprites: Record<string, number[]>; info: Record<string, any> }

export const TAU = Math.PI * 2
export const rad = Math.PI / 180
export const wave = (t: number, hz: number) => Math.sin(t * TAU * hz)
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** Một cú nhảy bắt đầu ở t0: khuỵu xuống, bay, chạm đất. Trả [độ cao, độ nén]. */
export function hop(t: number, t0: number, h: number, d = 0.42): XY {
  const u = (t - t0) / d
  if (u < -0.35 || u > 1.45) return [0, 0]
  if (u < 0) return [0, -0.09 * Math.sin((u + 0.35) / 0.35 * Math.PI)]
  if (u <= 1) return [h * 4 * u * (1 - u), 0.05 * Math.sin(u * Math.PI)]
  return [0, -0.1 * Math.sin((u - 1) / 0.45 * Math.PI)]
}

/** Kéo mọi số trong x về to bằng lò xo. spring[k] = [tần số Hz, độ tắt dần]; tắt dần dưới 1 thì vọt qua rồi dội lại. */
export function springs<K extends string>(x: Record<K, number>, v: Record<K, number>, to: Record<K, number>, spring: Partial<Record<K, XY>>, dt: number) {
  const n = Math.ceil(dt / (1 / 90)), h = dt / n
  for (const k of Object.keys(x) as K[]) {
    const [hz, z] = spring[k] ?? [4, 0.8], w = hz * TAU
    for (let i = 0; i < n; i++) { v[k] += (w * w * (to[k] - x[k]) - 2 * z * w * v[k]) * h; x[k] += v[k] * h }
  }
}

export interface Blinker { clock: number; t: number; blink: number; blinkAt: number; seed: number }
export const rnd = (s: { seed: number }) => { s.seed = (s.seed * 16807) % 2147483647; return s.seed / 2147483647 }
/** blink: 0 mở, 1 nhắm. */
export function blinkStep(s: Blinker) {
  if (s.clock > s.blinkAt + 0.24) s.blinkAt = s.clock + (s.t > 2 && rnd(s) < 0.18 ? 0.12 : 2.2 + rnd(s) * 3.4)
  const b = s.clock - s.blinkAt
  s.blink = b < 0 ? 0 : b < 0.07 ? b / 0.07 : b < 0.11 ? 1 : Math.max(0, 1 - (b - 0.11) / 0.11)
}

/** Bút vẽ các lớp của một atlas. scale: tỉ lệ ảnh so với toạ độ trong atlas. */
export function pen(g: CanvasRenderingContext2D, img: CanvasImageSource, A: Atlas, scale: number) {
  return {
    spr(n: string) { const r = A.sprites[n]; if (r) g.drawImage(img, r[0]! * scale, r[1]! * scale, r[2]! * scale, r[3]! * scale, r[4]!, r[5]!, r[2]!, r[3]!); return !!r },
    about(at: XY, deg: number, sx = 1, sy = sx, dx = 0, dy = 0) { g.translate(at[0] + dx, at[1] + dy); g.rotate(deg * rad); g.scale(sx, sy); g.translate(-at[0], -at[1]) },
    saved(f: () => void) { g.save(); f(); g.restore() },
    /** Bóng phẳng dưới chân. */
    shadow(at: XY, w: number, h: number, a = 1) { g.save(); g.fillStyle = `rgba(12,24,40,${0.16 * a})`; g.beginPath(); g.ellipse(at[0], at[1], w, h, 0, 0, TAU); g.fill(); g.restore() },
  }
}
