<script setup lang="ts">
const props = defineProps<{ streak: number }>()
const cv = ref<HTMLCanvasElement | null>(null)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

const target = computed(() => (props.streak < 3 ? 0 : Math.min(1, 0.25 + (props.streak - 3) * 0.065)))
let level = 0
type P = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; hue: number }
const ps: P[] = []
let raf = 0, last = 0, W = 0, H = 0, dpr = 1, ctx: CanvasRenderingContext2D | null = null, spawn = 0, t = 0

function size() {
  const c = cv.value; if (!c) return
  dpr = Math.min(1.5, devicePixelRatio || 1)
  W = c.clientWidth; H = c.clientHeight
  c.width = Math.round(W * dpr); c.height = Math.round(H * dpr)
  ctx = c.getContext('2d'); ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
}
let glow: HTMLCanvasElement | null = null
function makeGlow() {
  const c = document.createElement('canvas'); c.width = c.height = 64
  const x = c.getContext('2d')!, gr = x.createRadialGradient(32, 32, 0, 32, 32, 32)
  gr.addColorStop(0, 'rgba(255,170,60,1)'); gr.addColorStop(0.4, 'rgba(255,110,20,0.45)'); gr.addColorStop(1, 'rgba(255,90,10,0)')
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64)
  return c
}
function frame(now: number) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt
  const goal = target.value
  level += (goal - level) * Math.min(1, dt * (goal > level ? 1.6 : 2.4))
  const g = ctx
  if (!g) { raf = 0; return }
  g.clearRect(0, 0, W, H)
  if (goal === 0 && level < 0.01 && !ps.length) { level = 0; raf = 0; return }
  const top = H * (1 - 0.2 * level)
  const layers = [[1, '232,67,15', 0.85], [0.78, '255,128,24', 0.9], [0.52, '255,205,70', 0.95]] as const
  for (const [k, rgb, a] of layers) {
    const amp = 6 + 12 * level, base = H - (H - top) * k
    const step = 26, n = Math.ceil(W / step) + 2, pts: number[] = []
    for (let i = 0; i < n; i++) {
      const x = i * step, w = Math.sin(x * 0.021 + t * (1.7 + k * 0.6) + k * 4) * 0.55 + Math.sin(x * 0.057 - t * (2.6 + k)) * 0.3 + Math.sin(x * 0.11 + t * 4.3 + k * 9) * 0.15
      pts.push(base - Math.max(0, w + 0.35) * amp * (0.6 + k * 0.7))
    }
    g.beginPath(); g.moveTo(0, H); g.lineTo(0, pts[0]!)
    for (let i = 0; i < n - 1; i++) { const x = i * step; g.quadraticCurveTo(x, pts[i]!, x + step / 2, (pts[i]! + pts[i + 1]!) / 2) }
    g.lineTo(W, H); g.closePath()
    const grad = g.createLinearGradient(0, base - amp, 0, H)
    grad.addColorStop(0, `rgba(${rgb},0)`); grad.addColorStop(0.35, `rgba(${rgb},${a * level})`); grad.addColorStop(1, `rgba(${rgb},${Math.min(1, a * level * 1.1)})`)
    g.fillStyle = grad; g.fill()
  }
  spawn += dt * (12 + 120 * level * level) * (level > 0.05 ? 1 : 0)
  while (spawn >= 1 && ps.length < 170) {
    spawn--
    const max = 1.3 + Math.random() * 1.2
    ps.push({ x: Math.random() * W, y: H - Math.random() * 20, vx: (Math.random() - 0.5) * 30, vy: -(50 + 120 * level + Math.random() * 70), r: 3 + Math.random() * (3 + 5 * level), life: max, max, hue: 26 + Math.random() * 22 })
  }
  spawn = Math.min(spawn, 1)
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i]!
    p.life -= dt; if (p.life <= 0 || p.y < -10) { ps.splice(i, 1); continue }
    p.vy -= 30 * dt
    p.x += (p.vx + Math.sin(t * 6 + p.y * 0.05) * 18) * dt; p.y += p.vy * dt
    const k = p.life / p.max
    const a = k ** 0.7 * Math.max(level, 0.5) * Math.min(1, p.y / (H * 0.25)), r = p.r * (0.5 + 0.5 * k), h = p.hue - (1 - k) * 16
    g.globalAlpha = a * 0.6; g.drawImage(glow ??= makeGlow(), p.x - r * 2.2, p.y - r * 2.2, r * 4.4, r * 4.4); g.globalAlpha = 1
    g.strokeStyle = `hsla(${h},100%,${55 + k * 15}%,${a})`; g.lineWidth = r * 0.7; g.lineCap = 'round'
    g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.012, p.y - p.vy * 0.025); g.stroke()
  }
  raf = requestAnimationFrame(frame)
}
const start = () => { if (!raf && !reduce && !document.hidden && cv.value) { last = 0; raf = requestAnimationFrame(frame) } }
const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0 } else if (level > 0 || target.value > 0) start() }
watch(target, v => { if (v > 0) start() })
onMounted(() => { size(); addEventListener('resize', size); document.addEventListener('visibilitychange', onVis); if (target.value > 0) start() })
onBeforeUnmount(() => { cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('visibilitychange', onVis) })
</script>

<template>
  <canvas ref="cv" class="fire" aria-hidden="true" />
</template>

<style scoped>
.fire { position: fixed; left: 0; right: 0; bottom: 0; width: 100%; height: 30vh; z-index: -1; pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .fire { display: none; } }
</style>
