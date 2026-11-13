<script setup lang="ts">
// Màn hình vỡ khi thua: ba cú đập làm vết nứt lan dần (mạng nhện), rồi kính vỡ thành mảnh.
// Mỗi mảnh mang đúng phần giao diện đang hiện (bản sao của target cắt theo mảnh), văng ra theo lực đập và rơi.
const props = defineProps<{ target?: HTMLElement | null }>()
const emit = defineEmits<{ hit: []; break: [] }>()

const W = innerWidth, H = innerHeight
const cx = W * 0.5, cy = H * 0.46
const N = 9
const RINGS = [0, 0.13, 0.3, 1.15].map(k => k * Math.hypot(W, H))
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const ang = Array.from({ length: N }, (_, i) => (i + rnd(-0.3, 0.3)) / N * Math.PI * 2 - Math.PI / 2)
const rj = ang.map(() => RINGS.map((r, j) => j ? r * rnd(0.82, 1.18) : 0))
const P = (i: number, j: number) => { const k = i % N; return [cx + Math.cos(ang[k]!) * rj[k]![j]!, cy + Math.sin(ang[k]!) * rj[k]![j]!] as const }
// Vết nứt lởm chởm: chia đoạn thành 4 khúc, mỗi điểm giữa lệch ngang theo độ dài đoạn.
const seg = (a: readonly number[], b: readonly number[]) => {
  const L = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!), nx = -(b[1]! - a[1]!) / (L || 1), ny = (b[0]! - a[0]!) / (L || 1)
  const mid = [0.25, 0.5, 0.75].map(t => { const o = rnd(-1, 1) * Math.min(L * 0.045, 14); return `L${a[0]! + (b[0]! - a[0]!) * t + nx * o} ${a[1]! + (b[1]! - a[1]!) * t + ny * o}` })
  return `M${a[0]} ${a[1]}${mid.join('')}L${b[0]} ${b[1]}`
}
// Cú 1: tia ngắn quanh điểm đập. Cú 2: tia dài thêm + vòng trong. Cú 3: tia ra tới mép + vòng ngoài.
const cracks = [1, 2, 3].flatMap(j => [
  ...ang.map((_, i) => ({ d: seg(P(i, j - 1), P(i, j)), hit: j - 1 })),
  ...(j < 3 ? ang.map((_, i) => ({ d: seg(P(i, j), P(i + 1, j)), hit: j })) : []),
]).map(c => ({ ...c, hit: Math.min(c.hit, 2) }))
const shards = ang.flatMap((_, i) => [0, 1, 2].map(j => {
  const pts = j ? [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)] : [P(i, 0), P(i + 1, 1), P(i, 1)]
  const gx = pts.reduce((s, p) => s + p[0], 0) / pts.length, gy = pts.reduce((s, p) => s + p[1], 0) / pts.length
  return { j, gx, gy, clip: `polygon(${pts.map(p => `${p[0]}px ${p[1]}px`).join(',')})` }
}))

const hits = ref(0)
const broken = ref(false)
const cells = ref<HTMLElement[]>([])
const HIT_AT = [0, 430, 820], BREAK_AT = 1180
const timers: ReturnType<typeof setTimeout>[] = []
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

function shake(power: number) {
  // Rung cả body: rung riêng khung chơi thì thanh dưới (position: fixed) bị co theo khung trong lúc rung.
  document.body.animate([0, 1, 2, 3, 4].map(k => ({ transform: k === 4 ? 'none' : `translate(${rnd(-1, 1) * power}px, ${rnd(-1, 1) * power}px) scale(${1 - power / 900})` })), { duration: 320, easing: 'ease-out' })
}
async function shatter() {
  broken.value = true
  emit('break')
  await nextTick()
  const t = props.target
  if (!t) return
  for (const el of cells.value) {
    const s = shards[+el.dataset.k!]! // mảng ref trong v-for không giữ đúng thứ tự
    el.appendChild(t.cloneNode(true))
    el.style.transformOrigin = `${s.gx}px ${s.gy}px`
    const dx = s.gx - cx, dy = s.gy - cy, d = Math.hypot(dx, dy) || 1
    const push = (s.j ? 260 : 90) * (1 - Math.min(d / RINGS[3]!, 0.7)) // gần điểm đập văng mạnh hơn
    const vx = dx / d * push, vy = dy / d * push
    const spin = rnd(-1, 1) * (s.j === 2 ? 50 : 140)
    const tilt = `rotate3d(${rnd(-1, 1)}, ${rnd(-1, 1)}, 0, ${rnd(30, 75)}deg)`
    el.animate(s.j === 0
      ? [{ transform: 'none', opacity: 1 }, { transform: `translate(${vx}px, ${vy}px) scale(1.5) ${tilt}`, opacity: 0 }] // mảnh tâm bắn thẳng về phía người xem
      : [
          { transform: 'none' },
          { transform: `translate(${vx}px, ${vy}px) rotate(${spin * 0.2}deg)`, offset: 0.18, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' },
          { transform: `translate(${vx * 1.6}px, ${vy * 1.6 + H * 1.3}px) rotate(${spin}deg) ${tilt}` },
        ], { duration: s.j === 0 ? 420 : rnd(1100, 1500), delay: s.j * 40 + d / RINGS[3]! * 120, easing: 'cubic-bezier(0.15, 0.7, 0.4, 1)', fill: 'forwards' })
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
    <div v-if="broken" class="shards">
      <div v-for="(s, k) in shards" :key="k" ref="cells" :data-k="k" class="cell" :style="{ clipPath: s.clip }" />
    </div>
    <svg v-else :viewBox="`0 0 ${W} ${H}`">
      <circle v-if="hits" :cx="cx" :cy="cy" :r="10 + hits * 8" class="impact" />
      <template v-for="(c, k) in cracks" :key="k">
        <g v-if="hits > c.hit" :class="{ deep: c.hit === 0 }"><path :d="c.d" pathLength="1" class="crack shade" /><path :d="c.d" pathLength="1" class="crack" /></g>
      </template>
    </svg>
    <i v-for="k in hits" v-show="!broken" :key="'f' + k" class="flash" />
    <slot />
  </div>
</template>

<style scoped>
.break { position: fixed; inset: 0; z-index: 30; display: grid; place-items: center; pointer-events: none; }
.break.broken { animation: dim 420ms ease-out both; } /* nền tối ngay khi vỡ để mảnh kính nổi lên */
@keyframes dim { from { background: transparent; } to { background: rgba(5, 15, 18, 0.88); } }
svg { position: absolute; inset: 0; width: 100%; height: 100%; }
/* Vết nứt: lõi tối (thấy rõ trên nền sáng) + viền sáng lệch 1px như cạnh kính bắt sáng. */
.crack { fill: none; stroke: rgba(255, 255, 255, 0.95); stroke-width: 1; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; transform: translate(1px, 1px); animation: grow 150ms ease-out forwards; }
.crack.shade { stroke: rgba(12, 28, 34, 0.78); stroke-width: 2; transform: none; }
.deep .crack { stroke-width: 1.6; } .deep .crack.shade { stroke-width: 3; }
@keyframes grow { to { stroke-dashoffset: 0; } }
.impact { fill: rgba(12, 28, 34, 0.18); stroke: rgba(12, 28, 34, 0.6); stroke-width: 1.5; filter: blur(0.6px); transition: r 120ms ease-out; }
.flash { position: absolute; inset: 0; background: #fff; animation: flash 220ms ease-out forwards; }
@keyframes flash { from { opacity: 0.55; } to { opacity: 0; } }
.shards { position: absolute; inset: 0; perspective: 900px; }
.cell { position: absolute; inset: 0; overflow: hidden; background: var(--bg); will-change: transform; }
/* Bản sao giao diện đứng yên trong mảnh: không chạy lại hiệu ứng xuất hiện. */
@media (prefers-reduced-motion: reduce) { .break { background: rgba(5, 15, 18, 0.88); } }
.cell :deep(*) { animation: none !important; transition: none !important; }
</style>
