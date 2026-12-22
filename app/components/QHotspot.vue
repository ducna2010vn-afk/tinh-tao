<script setup lang="ts">
import type { Item } from '~/utils/course'
const props = defineProps<{ item: Item; locked: boolean }>()
const wide = useMedia('(min-width: 900px)')
const emit = defineEmits<{ ready: [boolean] }>()

const scene = ref<any>(null)
const sel = ref(new Set<string>())
const graded = ref(false)

const root = ref<HTMLElement | null>(null)
function toggle(id: string) {
  if (props.locked) return
  const add = !sel.value.has(id)
  add ? sel.value.add(id) : sel.value.delete(id)
  emit('ready', sel.value.size > 0)
  if (add) nextTick(() => fly(id))
}
// Đoạn chữ vừa chạm bay từ tin nhắn sang danh sách dấu hiệu (điện thoại: sang ô đếm)
function fly(id: string) {
  const from = root.value?.querySelector<HTMLElement>(`[data-region="${id}"]`), to = root.value?.querySelector<HTMLElement>(wide.value ? `[data-hit="${id}"]` : '.count')
  if (!from || !to || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const a = from.getClientRects()[0]!, b = to.getBoundingClientRect(), g = document.createElement('span')
  g.textContent = clip(from.textContent ?? ''); g.className = 'fly-ghost'
  Object.assign(g.style, { left: `${a.left}px`, top: `${a.top}px` })
  document.body.append(g)
  const x = b.left - a.left + (wide.value ? 64 : 0), y = b.top - a.top + b.height / 2 - g.offsetHeight / 2
  to.animate([{ opacity: wide.value ? 0 : 1 }, { opacity: wide.value ? 0 : 1, offset: 0.99 }, { opacity: 1 }], { duration: 400 })
  g.animate([{ transform: 'none', offset: 0 }, { transform: `translate(${x * 0.45}px, ${y * 0.45 - 46}px) scale(1.08) rotate(-3deg)`, offset: 0.45 }, { transform: `translate(${x}px, ${y}px) scale(${wide.value ? 1 : 0.4})`, opacity: wide.value ? 1 : 0.2 }], { duration: 420, easing: 'cubic-bezier(.65,0,.35,1)' }).onfinish = () => {
    g.remove()
    to.animate([{ scale: '1.05 0.92' }, { scale: '0.98 1.04' }, { scale: '1' }], { duration: 320, easing: 'cubic-bezier(.34,1.56,.64,1)' })
  }
}
function grade() {
  graded.value = true
  const count = (list: R[], type: string) => list.filter(r => r.type === type).length
  const total = count(regions.value, 'cue'), found = count(picks.value, 'cue'), decoys = count(picks.value, 'decoy'), stray = count(picks.value, 'plain')
  const correct = found >= Math.ceil(total * 0.6) && decoys === 0 && stray <= 1
  return { correct, detail: { found, total, decoys, stray, picked: [...sel.value] }, note: `Tìm được ${found}/${total} dấu hiệu.` }
}
defineExpose({ grade, response: () => ({ picked: [...sel.value] }) })

type R = { id: string; text: string; type: string; why?: string }
const regions = computed<R[]>(() => scene.value?.regions ?? [])
const total = computed(() => props.item.cueN ?? regions.value.filter(r => r.type === 'cue').length)
const picks = computed(() => [...sel.value].map(id => regions.value.find(r => r.id === id)).filter(Boolean) as R[])
const shown = computed(() => graded.value ? picks.value.filter(p => p.type === 'cue') : picks.value)
const missed = computed(() => graded.value ? regions.value.filter(r => r.type === 'cue' && !sel.value.has(r.id)) : [])
const empty = computed(() => graded.value ? 0 : Math.max(0, total.value - picks.value.length))
const clip = (s: string) => s.trim().length > 46 ? s.trim().slice(0, 44) + '…' : s.trim()
</script>

<template>
  <div ref="root" class="q qa" :class="{ graded }">
    <div class="qa-side">
      <AskVet always title="Chạm vào chỗ đáng ngờ" :ctx="item.ctx" :mood="graded ? (missed.length ? 'think' : 'happy') : sel.size ? 'determined' : 'lookRight'">
        <template #end><span v-if="total && !wide && !graded" class="count" :class="{ has: sel.size }">{{ sel.size }}/{{ total }}</span></template>
      </AskVet>
      <TransitionGroup v-if="total && (wide || graded)" tag="ol" name="slot" class="log">
        <li v-for="(p, i) in shown" :key="p.id" class="hit" :data-hit="p.id" :class="graded && 'ok'" :style="{ '--i': i }">
          <Art v-if="graded" name="dung" :size="44" class="medal" /><span v-else class="n">{{ i + 1 }}</span>
          <div><q>{{ clip(p.text) }}</q><small v-if="graded && p.why">{{ p.why }}</small></div>
        </li>
        <li v-for="(m, i) in missed" :key="m.id" class="hit miss" :style="{ '--i': shown.length + i }"><Art name="kinhlup" :size="44" class="medal" /><div><q>{{ clip(m.text) }}</q><small>{{ m.why || 'Bạn đã bỏ sót chỗ này' }}</small></div></li>
        <li v-for="i in empty" :key="'e' + i" class="slot"><span class="n">{{ picks.length + i }}</span>Dấu hiệu {{ picks.length + i }}</li>
      </TransitionGroup>
    </div>
    <div class="qa-scene"><PhoneScene ref="scene" :item="item" tappable :selected="sel" :graded="graded" @tap="toggle" /></div>
  </div>
</template>

<style scoped>
.count { flex: none; min-width: 60px; height: 52px; padding: 0 10px; border-radius: 18px; display: grid; place-items: center; background: var(--card); box-shadow: var(--float); color: var(--muted); font-weight: 900; font-size: calc(20px * var(--k)); font-variant-numeric: tabular-nums; transition: background-color 140ms, color 140ms; }
.count.has { background: var(--gold); color: #4a3000; }
.log { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; animation: rise 340ms var(--ease) 60ms both; }
.log li { display: flex; align-items: center; gap: 14px; min-height: 72px; padding: 12px 18px 12px 12px; border-radius: 22px; line-height: 1.35; }
.n { flex: none; width: 46px; height: 46px; border-radius: 15px; display: grid; place-items: center; font-weight: 900; font-size: calc(21px * var(--k)); font-variant-numeric: tabular-nums; }
.medal { align-self: flex-start; animation: stamp 420ms var(--spring) calc(var(--i, 0) * 110ms + 120ms) both; }
@keyframes stamp { from { transform: scale(2) rotate(-30deg); opacity: 0; } }
.log .slot { border: 2.5px dashed var(--edge); background: color-mix(in srgb, var(--card) 45%, transparent); color: var(--muted); font-weight: 700; }
.slot .n { background: var(--card); box-shadow: inset 0 2px 3px var(--sh); }
.log .hit { background: var(--card); box-shadow: inset 0 0 0 2.5px var(--gold), var(--float); }
.hit .n { background: radial-gradient(circle at 32% 22%, #ffe07a, var(--gold) 62%); box-shadow: 0 4px 0 var(--gold-lip); margin-bottom: 4px; color: #4a3000; }
.hit q { font-weight: 800; color: var(--heading); quotes: none; overflow-wrap: anywhere; }
.hit small { display: block; margin-top: 2px; color: var(--text); font-size: calc(17px * var(--k)); }
.log .ok { background: var(--green-soft); box-shadow: inset 0 0 0 2.5px var(--green), var(--float); }
.log .miss { background: var(--gold-soft); box-shadow: inset 0 0 0 2.5px var(--gold-lip), var(--float); }
.graded .hit { animation: rise 380ms var(--ease) calc(var(--i, 0) * 110ms) both; }
.slot-leave-active { display: none; }
@media (max-width: 899px) {
  /* Chấm xong: điện thoại thu còn tin nhắn đã tô, lý do từng dấu hiệu nằm ngay dưới */
  .graded .qa-scene { flex: none; min-height: 0; container-type: normal; }
  .graded :deep(.phone) { height: auto; aspect-ratio: auto; border: 0; border-radius: 24px; box-shadow: var(--float); animation: none; }
  .graded :deep(.phone > :is(.status, header, footer, .home)) { display: none; }
  .graded .log { order: 1; margin: 2px 0 0; gap: 10px; padding-bottom: 14px; }
}
</style>
<style>
.fly-ghost { position: fixed; z-index: 60; padding: 6px 12px; border-radius: 12px; background: #ffd84f; color: #17242f; font: 800 18px/1.3 var(--font); white-space: nowrap; pointer-events: none; box-shadow: 0 4px 0 #dd9500, 0 18px 26px -8px rgba(60, 40, 0, 0.45); }
</style>
