<script setup lang="ts">
export type LensRect = { x: number; y: number; w: number; h: number; why: string; lines?: { x: number; y: number; w: number; h: number }[] }
const props = defineProps<{ rects: LensRect[]; active: number; still?: boolean; rate?: number; paused?: boolean; floor?: number }>()
const emit = defineEmits<{ pick: [i: number] }>()
const { t } = useT()
const wide = useMedia('(min-width: 900px)')
const R = computed(() => (wide.value ? 56 : 40))
const pos = reactive({ x: 0, y: 0 })
const arrived = ref(-1)
let raf = 0, hold: ReturnType<typeof setTimeout> | undefined, wake: (() => void) | null = null
const inOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2)
const center = (r: LensRect) => { const l = r.lines?.[0] ?? r; return { x: l.x + Math.min(l.w, 120) / 2, y: l.y + l.h / 2 } }

function go(i: number) {
  cancelAnimationFrame(raf); clearTimeout(hold)
  const r = props.rects[i]
  if (!r) return
  const to = center(r), from = { ...pos }
  if (props.still) { Object.assign(pos, to); arrived.value = Math.max(arrived.value, i); return }
  const dur = Math.min(1000, Math.max(620, Math.hypot(to.x - from.x, to.y - from.y) * 4.5))
  let p = 0, prev = performance.now()
  const step = (now: number) => {
    raf = 0
    if (props.paused) { wake = () => { prev = performance.now(); raf = requestAnimationFrame(step) }; return }
    p = Math.min(1, p + ((now - prev) * (props.rate ?? 1)) / dur)
    prev = now
    const e = inOut(p)
    pos.x = from.x + (to.x - from.x) * e
    pos.y = from.y + (to.y - from.y) * e
    if (p < 1) raf = requestAnimationFrame(step)
    else hold = setTimeout(() => { arrived.value = Math.max(arrived.value, i) }, 160 / (props.rate ?? 1))
  }
  wake = null
  raf = requestAnimationFrame(step)
}
watch(() => props.paused, p => { if (!p && wake) { const w = wake; wake = null; w() } })
watch(() => [props.active, props.rects] as const, ([a, rs], old) => {
  if (!rs.length) return
  if (!old?.[1]?.length) { const c = center(rs[0]!); pos.x = c.x - 80; pos.y = c.y; arrived.value = -1 }
  if (a < arrived.value) arrived.value = a - 1
  go(a)
}, { immediate: true })
watch(() => props.still, s => { if (s) arrived.value = props.rects.length - 1 }, { immediate: true })
onBeforeUnmount(() => { cancelAnimationFrame(raf); clearTimeout(hold) })
const done = (i: number) => props.still || i <= arrived.value
const layer = ref<HTMLElement | null>(null)
const list = ref<HTMLElement | null>(null)
const ct = ref(0)
const tight = ref(false) // không đủ chỗ cho cả danh sách: chỉ hiện dấu hiệu đang soi
async function place() {
  tight.value = false
  await nextTick()
  if (!layer.value || !list.value || !props.rects.length) return
  const H = layer.value.offsetHeight, need = list.value.offsetHeight + 12, floor = props.floor ?? 0
  const high = Math.min(...props.rects.map(r => r.y))
  tight.value = !props.still && floor + need > H - 8
  ct.value = floor + need <= H - 8 ? floor + 12 : high - need >= 4 ? Math.min(H * 0.07, high - need) : Math.max(0, H - need - 4)
}
watch(() => [props.rects, props.floor], () => nextTick(place), { immediate: true })
</script>

<template>
  <div ref="layer" class="lens-layer" :style="{ '--lx': `${pos.x}px`, '--ly': `${pos.y}px`, '--lr': `${R}px`, '--ct': `${ct}px` }">
    <div v-if="!still" class="mag" aria-hidden="true"><slot /></div>
    <svg class="ink" aria-hidden="true">
      <template v-for="(r, i) in rects" :key="i">
        <line v-for="(l, j) in r.lines ?? [r]" :key="j" :x1="l.x" :x2="l.x + l.w" :y1="l.y + l.h + 1" :y2="l.y + l.h + 1" :class="{ on: done(i) }" :style="{ '--len': l.w, transitionDelay: `${j * 140}ms` }" />
      </template>
    </svg>
    <div v-if="!still" class="ring" aria-hidden="true" />
    <button v-for="(r, i) in rects" :key="'h' + i" class="hit" :style="{ left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` }" :aria-label="t('Soi dấu hiệu') + ': ' + t(r.why)" @click.stop="emit('pick', i)" />
    <ol ref="list" class="chips" :class="{ tight }">
      <li v-for="(r, i) in rects" :key="'c' + i" class="chip" :class="{ on: done(i), now: i === arrived }" :aria-hidden="!done(i)"><b>{{ i + 1 }}</b><span>{{ r.why }}</span></li>
    </ol>
  </div>
</template>

<style scoped>
.lens-layer { position: absolute; inset: 0; pointer-events: none; }
.mag { position: absolute; inset: 0; transform-origin: var(--lx) var(--ly); transform: scale(1.25); clip-path: circle(calc(var(--lr) / 1.25) at var(--lx) var(--ly)); pointer-events: none; }
.ring { position: absolute; left: 0; top: 0; width: calc(var(--lr) * 2); height: calc(var(--lr) * 2); transform: translate(calc(var(--lx) - var(--lr)), calc(var(--ly) - var(--lr))); border-radius: 50%; border: 5px solid var(--gold); box-shadow: 0 0 0 2px var(--gold-lip); }
.ink { position: absolute; inset: 0; width: 100%; height: 100%; }
.ink line { stroke: var(--red); stroke-width: 3; stroke-linecap: round; stroke-dasharray: calc(var(--len) * 1px); stroke-dashoffset: calc(var(--len) * 1px); transition: stroke-dashoffset 260ms cubic-bezier(0.22, 1, 0.36, 1); }
.ink line.on { stroke-dashoffset: 0; }
.hit { position: absolute; pointer-events: auto; background: none; border: 0; padding: 0; cursor: pointer; border-radius: 6px; min-height: 0; }
.hit:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
.chips { position: absolute; left: calc(100% + 18px); top: 30%; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; align-items: flex-start; gap: 10px; }
.chip { display: flex; align-items: center; gap: 10px; width: max-content; max-width: min(300px, 26cqw); padding: 10px 16px 10px 10px; border-radius: 18px; background: var(--card); color: var(--heading); font-weight: 800; font-size: calc(18px * var(--k)); line-height: 1.3; box-shadow: var(--float); }
.chip b { flex: none; width: 32px; height: 32px; display: grid; place-items: center; border-radius: 50%; background: var(--red); color: #fff; font-size: 19px; line-height: 1; }
.chip { opacity: 0; transform: translateX(-8px); transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms cubic-bezier(0.22, 1, 0.36, 1); }
.chip.on { opacity: 1; transform: none; }
@container film (max-width: 759px) {
  .chips { left: 7%; right: 7%; top: var(--ct); gap: 6px; }
  .chip { max-width: 100%; padding: 8px 14px 8px 8px; border-radius: 16px; font-size: calc(16px * var(--k)); }
  .chip:not(.on) { transform: translateY(6px); }
  .chips.tight { top: 10px; } .tight .chip:not(.now) { display: none; }
}
@container film (min-width: 480px) and (max-width: 759px) and (min-aspect-ratio: 6 / 5) and (max-aspect-ratio: 3 / 2) {
  .chips { left: calc(100% + 14px); right: auto; top: 24%; width: calc(100cqw - 57.5cqh - 6cqw - 24px); }
  .chip { width: auto; max-width: 100%; }
  .chip:not(.on) { transform: translateX(-8px); }
}
</style>
