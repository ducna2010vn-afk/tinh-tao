<script setup lang="ts">
// Màn hình vỡ khi thua: ba cú đập làm vết nứt lan dần (mạng nhện có nhánh phụ), rồi kính vỡ thành mảnh to nhỏ không đều.
// Mỗi mảnh mang đúng phần giao diện đang hiện (bản sao của target cắt theo mảnh), có cạnh bắt sáng và vệt loá như kính thật,
// văng ra theo lực đập rồi rơi; thêm vụn kính nhỏ bắn ra từ điểm đập.
const props = defineProps<{ target?: HTMLElement | null }>()
const emit = defineEmits<{ hit: []; break: [] }>()

const W = innerWidth, H = innerHeight
const cx = W * 0.5, cy = H * 0.46
// Màn hẹp (điện thoại) ít mảnh hơn: mỗi mảnh là một lớp đồ hoạ, nhiều quá thì Safari iOS hết bộ nhớ và tải lại trang.
const small = W < 700
// Máy yếu (điện thoại, ≤4 GB RAM hoặc ≤4 nhân): ít mảnh hơn, ít vụn, không xoay 3D (xoay 3D tạo thêm lớp đồ hoạ)
const nav = navigator as Navigator & { deviceMemory?: number }
const lite = small || (nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4
const N = lite ? 6 : 11
const D = Math.hypot(W, H)
// vòng 0 là tâm; vòng cuối ra ngoài mép màn hình
const RINGS = (lite ? [0, 0.16, 0.45, 1.2] : [0, 0.06, 0.15, 0.3, 0.55, 1.2]).map(k => k * D)
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const ang = Array.from({ length: N }, (_, i) => (i + rnd(-0.32, 0.32)) / N * Math.PI * 2 - Math.PI / 2)
const rj = ang.map(() => RINGS.map((r, j) => j ? r * rnd(0.78, 1.22) : 0))
const P = (i: number, j: number) => { const k = i % N; return [cx + Math.cos(ang[k]!) * rj[k]![j]!, cy + Math.sin(ang[k]!) * rj[k]![j]!] as const }
// Vết nứt lởm chởm: chia đoạn thành 4 khúc, mỗi điểm giữa lệch ngang theo độ dài đoạn.
const seg = (a: readonly number[], b: readonly number[]) => {
  const L = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!), nx = -(b[1]! - a[1]!) / (L || 1), ny = (b[0]! - a[0]!) / (L || 1)
  const mid = [0.25, 0.5, 0.75].map(t => { const o = rnd(-1, 1) * Math.min(L * 0.045, 14); return `L${a[0]! + (b[0]! - a[0]!) * t + nx * o} ${a[1]! + (b[1]! - a[1]!) * t + ny * o}` })
  return `M${a[0]} ${a[1]}${mid.join('')}L${b[0]} ${b[1]}`
}
// nhánh phụ ngắn tách ra từ giữa một tia, lệch góc 25–45°
const twig = (a: readonly number[], b: readonly number[]) => {
  const t = rnd(0.35, 0.7), x = a[0]! + (b[0]! - a[0]!) * t, y = a[1]! + (b[1]! - a[1]!) * t
  const base = Math.atan2(b[1]! - a[1]!, b[0]! - a[0]!) + (Math.random() < 0.5 ? -1 : 1) * rnd(0.45, 0.8), L = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!) * rnd(0.22, 0.4)
  return seg([x, y], [x + Math.cos(base) * L, y + Math.sin(base) * L])
}
// Cú 1: tia ngắn + vòng trong cùng. Cú 2: tia dài thêm, nhánh phụ. Cú 3: tia ra tới mép, vòng ngoài.
const LAST = RINGS.length - 1
const hitOf = (j: number) => (j <= 1 ? 0 : j <= 3 ? 1 : 2)
const cracks = Array.from({ length: LAST }, (_, k) => k + 1).flatMap(j => [
  ...ang.map((_, i) => ({ d: seg(P(i, j - 1), P(i, j)), hit: hitOf(j), w: j <= 2 ? 1 : 0 })),
  ...(j >= 2 && j < LAST ? ang.map((_, i) => ({ d: twig(P(i, j - 1), P(i, j)), hit: hitOf(j), w: 0 })) : []),
  ...(j < LAST ? ang.map((_, i) => ({ d: seg(P(i, j), P(i + 1, j)), hit: hitOf(j + 1), w: 0 })) : []),
])
const shards = ang.flatMap((_, i) => Array.from({ length: LAST }, (_, j) => {
  const pts = j ? [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)] : [P(i, 0), P(i + 1, 1), P(i, 1)]
  const gx = pts.reduce((s, p) => s + p[0], 0) / pts.length, gy = pts.reduce((s, p) => s + p[1], 0) / pts.length
  // Khung bao của mảnh (cắt theo màn hình): ô chỉ to bằng mảnh, không phải cả màn hình, để tổng bộ nhớ lớp ≈ một màn.
  const x0 = Math.max(0, Math.floor(Math.min(...pts.map(p => p[0])))), y0 = Math.max(0, Math.floor(Math.min(...pts.map(p => p[1]))))
  const x1 = Math.min(W, Math.ceil(Math.max(...pts.map(p => p[0])))), y1 = Math.min(H, Math.ceil(Math.max(...pts.map(p => p[1]))))
  const box = { x: x0, y: y0, w: Math.max(0, x1 - x0), h: Math.max(0, y1 - y0) }
  return { j, gx, gy, pts, box, clip: `polygon(${pts.map(p => `${p[0] - x0}px ${p[1] - y0}px`).join(',')})` }
})).filter(s => s.box.w > 2 && s.box.h > 2)
// Vụn kính: tam giác nhỏ bắn ra từ điểm đập theo mọi hướng, rơi theo trọng lực.
const chips = Array.from({ length: lite ? 14 : 28 }, () => {
  const a = rnd(0, Math.PI * 2), v = rnd(160, 460), s = rnd(5, 14)
  return { s, dx: Math.cos(a) * v, dy: Math.sin(a) * v - rnd(60, 180), r: rnd(-540, 540), d: rnd(700, 1200), t: rnd(0, 80), shape: `polygon(${rnd(0, 40)}% 0, 100% ${rnd(30, 70)}%, ${rnd(0, 50)}% 100%)` }
})

const hits = ref(0)
const broken = ref(false)
const cells = ref<HTMLElement[]>([])
const chipEls = ref<HTMLElement[]>([])
const HIT_AT = [0, 430, 820], BREAK_AT = 1180
const timers: ReturnType<typeof setTimeout>[] = []
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

function shake(power: number) {
  // Rung cả body: rung riêng khung chơi thì thanh dưới (position: fixed) bị co theo khung trong lúc rung.
  document.body.animate([0, 1, 2, 3, 4].map(k => ({ transform: k === 4 ? 'none' : `translate(${rnd(-1, 1) * power}px, ${rnd(-1, 1) * power}px) scale(${1 - power / 900})` })), { duration: 320, easing: 'ease-out' })
}
const SVGNS = 'http://www.w3.org/2000/svg'
// cạnh kính: viền sáng mảnh bên trong mép mảnh (nửa nét bị clip-path cắt nên chỉ còn phần trong) + vệt loá chéo
function glassify(el: HTMLElement, pts: readonly (readonly number[])[], b: { x: number; y: number; w: number; h: number }) {
  const svg = document.createElementNS(SVGNS, 'svg')
  svg.setAttribute('class', 'edge'); svg.setAttribute('viewBox', `${b.x} ${b.y} ${b.w} ${b.h}`)
  for (const cls of ['rim', 'lit']) { // viền kính xanh đậm + vệt sáng mảnh ngay trong mép
    const poly = document.createElementNS(SVGNS, 'polygon')
    poly.setAttribute('points', pts.map(p => `${p[0]},${p[1]}`).join(' '))
    poly.setAttribute('class', cls)
    svg.appendChild(poly)
  }
  const glare = document.createElement('i')
  glare.className = 'glare'
  glare.style.background = `linear-gradient(${rnd(100, 160)}deg, rgba(255,255,255,0) ${rnd(20, 35)}%, rgba(255,255,255,0.6) ${rnd(40, 48)}%, rgba(255,255,255,0) ${rnd(55, 70)}%), linear-gradient(160deg, rgba(150,205,225,0.1), rgba(60,130,160,0.22))`
  el.append(glare, svg)
}
async function shatter() {
  broken.value = true
  emit('break')
  await nextTick()
  for (const [k, el] of chipEls.value.entries()) {
    const c = chips[k]!
    el.animate([
      { transform: 'translate(0, 0) rotate(0)', opacity: 1 },
      { transform: `translate(${c.dx}px, ${c.dy + H * 0.55}px) rotate(${c.r}deg)`, opacity: 0 },
    ], { duration: c.d, delay: c.t, easing: 'cubic-bezier(0.2, 0.6, 0.5, 1)', fill: 'forwards' })
  }
  const t = props.target
  if (!t) return
  for (const el of cells.value) {
    const s = shards[+el.dataset.k!]! // mảng ref trong v-for không giữ đúng thứ tự
    // bản sao giao diện đặt lệch để khớp đúng chỗ của mảnh; bỏ canvas (Rive) và ảnh động cho nhẹ
    const copy = t.cloneNode(true) as HTMLElement
    copy.querySelectorAll('canvas, video, iframe').forEach(n => n.remove())
    const wrap = document.createElement('div')
    wrap.className = 'copy'
    wrap.style.cssText = `left:${-s.box.x}px;top:${-s.box.y}px;width:${W}px;height:${H}px`
    wrap.appendChild(copy)
    el.appendChild(wrap)
    glassify(el, s.pts, s.box)
    el.style.transformOrigin = `${s.gx - s.box.x}px ${s.gy - s.box.y}px`
    const dx = s.gx - cx, dy = s.gy - cy, d = Math.hypot(dx, dy) || 1
    const near = 1 - Math.min(d / RINGS[LAST]!, 0.75) // gần điểm đập văng mạnh hơn
    const push = (s.j ? 300 : 110) * near
    const vx = dx / d * push, vy = dy / d * push
    const spin = rnd(-1, 1) * (s.j >= 3 ? 40 : 150)
    const tilt = lite ? `scale(${rnd(0.85, 0.95).toFixed(2)})` : `rotate3d(${rnd(-1, 1)}, ${rnd(-1, 1)}, 0, ${rnd(35, 80)}deg)`
    // mảnh ngoài cùng nán lại một nhịp (như còn dính khung) rồi mới rơi
    const hold = s.j >= LAST - 1 ? rnd(120, 320) : 0
    el.animate(s.j === 0
      ? [{ transform: 'none', opacity: 1 }, { transform: `translate(${vx}px, ${vy}px) scale(1.6) ${tilt}`, opacity: 0 }] // mảnh tâm bắn thẳng về phía người xem
      : [
          { transform: 'none' },
          { transform: `translate(${vx * 0.35}px, ${vy * 0.35}px) rotate(${spin * 0.1}deg)`, offset: 0.16, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' },
          { transform: `translate(${vx * 1.4}px, ${vy * 1.4 + H * 1.35}px) rotate(${spin}deg) ${tilt}` },
        ], { duration: s.j === 0 ? 460 : rnd(1150, 1600), delay: hold + s.j * 35 + d / RINGS[LAST]! * 110, easing: 'cubic-bezier(0.15, 0.7, 0.4, 1)', fill: 'forwards' })
  }
  t.style.visibility = 'hidden'
}
onMounted(() => {
  if (reduce) return
  HIT_AT.forEach((ms, k) => timers.push(setTimeout(() => { hits.value = k + 1; emit('hit'); shake(6 + k * 7) }, ms)))
  timers.push(setTimeout(shatter, BREAK_AT))
})
onBeforeUnmount(() => { timers.forEach(clearTimeout); if (props.target) props.target.style.visibility = '' })
</script>

<template>
  <div class="break" :class="{ broken }" aria-hidden="true">
    <div v-if="broken" class="shards" :class="{ flat: lite }">
      <div v-for="(s, k) in shards" :key="k" ref="cells" :data-k="k" class="cell" :style="{ left: `${s.box.x}px`, top: `${s.box.y}px`, width: `${s.box.w}px`, height: `${s.box.h}px`, clipPath: s.clip }" />
      <i v-for="(c, k) in chips" :key="'c' + k" ref="chipEls" class="chip" :style="{ left: `${cx}px`, top: `${cy}px`, width: `${c.s}px`, height: `${c.s * 1.4}px`, clipPath: c.shape }" />
    </div>
    <svg v-else :viewBox="`0 0 ${W} ${H}`">
      <defs>
        <radialGradient id="sb-frost"><stop offset="0" stop-color="#fff" stop-opacity="0.9" /><stop offset="0.35" stop-color="#e8f6fb" stop-opacity="0.55" /><stop offset="1" stop-color="#e8f6fb" stop-opacity="0" /></radialGradient>
      </defs>
      <circle v-if="hits" :cx="cx" :cy="cy" :r="16 + hits * 14" fill="url(#sb-frost)" class="frost" />
      <template v-for="(c, k) in cracks" :key="k">
        <g v-if="hits > c.hit" :class="{ deep: c.w }"><path :d="c.d" pathLength="1" class="crack shade" /><path :d="c.d" pathLength="1" class="crack" /></g>
      </template>
      <circle v-if="hits" :cx="cx" :cy="cy" :r="4 + hits * 2" class="core" />
    </svg>
    <i v-for="k in hits" v-show="!broken" :key="'f' + k" class="flash" />
    <slot />
  </div>
</template>

<style scoped>
.break { position: fixed; inset: 0; z-index: 30; display: grid; place-items: center; pointer-events: none; }
/* nền tối kiểu đèn rọi ngay khi vỡ để mảnh kính và màn thua nổi lên */
.break::before { content: ''; position: absolute; inset: 0; opacity: 0; background: radial-gradient(70% 60% at 50% 46%, rgba(20, 48, 58, 0.9), rgba(4, 12, 16, 0.96)); }
.break.broken::before { animation: dim 480ms ease-out both; } /* màu chuyển không nội suy được nên làm mờ dần lớp phủ */
@keyframes dim { to { opacity: 1; } }
svg { position: absolute; inset: 0; width: 100%; height: 100%; }
/* Vết nứt: lõi tối (thấy rõ trên nền sáng) + viền sáng lệch 1px như cạnh kính bắt sáng. */
.crack { fill: none; stroke: rgba(255, 255, 255, 0.95); stroke-width: 1; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; transform: translate(1px, 1px); animation: grow 160ms ease-out forwards; }
.crack.shade { stroke: rgba(12, 28, 34, 0.7); stroke-width: 1.8; transform: none; }
.deep .crack { stroke-width: 1.8; } .deep .crack.shade { stroke-width: 3.2; }
@keyframes grow { to { stroke-dashoffset: 0; } }
.frost { transition: r 140ms ease-out; mix-blend-mode: screen; }
.core { fill: rgba(12, 28, 34, 0.55); stroke: #fff; stroke-width: 1.5; transition: r 120ms ease-out; }
.flash { position: absolute; inset: 0; background: radial-gradient(circle at 50% 46%, #fff, rgba(255, 255, 255, 0.4) 60%); animation: flash 240ms ease-out forwards; }
@keyframes flash { from { opacity: 0.6; } to { opacity: 0; } }
.shards { position: absolute; inset: 0; perspective: 900px; }
.shards.flat { perspective: none; }
.cell { position: absolute; overflow: hidden; background: var(--bg); }
.cell :deep(.copy) { position: absolute; transform: translate(0); } /* khối chứa cho phần tử fixed trong bản sao (thanh đáy) */
.cell :deep(.glare) { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
.cell :deep(.edge) { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; }
.cell :deep(.edge polygon) { fill: none; stroke-linejoin: round; }
.cell :deep(.edge .rim) { stroke: rgba(40, 110, 140, 0.55); stroke-width: 7; }
.cell :deep(.edge .lit) { stroke: rgba(255, 255, 255, 0.95); stroke-width: 2.5; }
.chip { position: absolute; z-index: 3; background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(190, 230, 242, 0.7)); box-shadow: 0 0 6px rgba(255, 255, 255, 0.6); will-change: transform; }
/* Bản sao giao diện đứng yên trong mảnh: không chạy lại hiệu ứng xuất hiện. */
@media (prefers-reduced-motion: reduce) { .break::before { opacity: 1; } }
.cell :deep(*) { animation: none !important; transition: none !important; }
</style>
