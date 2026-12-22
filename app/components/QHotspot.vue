<script setup lang="ts">
import type { Item } from '~/utils/course'
const props = defineProps<{ item: Item; locked: boolean }>()
const wide = useMedia('(min-width: 900px)')
const emit = defineEmits<{ ready: [boolean] }>()

const scene = ref<any>(null)
const sel = ref(new Set<string>())
const graded = ref(false)

function toggle(id: string) {
  if (props.locked) return
  sel.value.has(id) ? sel.value.delete(id) : sel.value.add(id)
  emit('ready', sel.value.size > 0)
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
  <div class="q qa" :class="{ graded }">
    <div class="qa-side">
      <div class="ask qa-lead">
        <Vet class="who" :mood="graded ? (missed.length ? 'think' : 'happy') : sel.size ? 'determined' : 'lookRight'" :size="wide ? 148 : 76" no-tap />
        <div class="say">
          <h2>Chạm vào chỗ đáng ngờ</h2>
          <p v-if="item.ctx" class="ctx">{{ item.ctx }}</p>
        </div>
        <span v-if="total && !wide && !graded" class="count" :class="{ has: sel.size }">{{ sel.size }}/{{ total }}</span>
      </div>
      <TransitionGroup v-if="total && (wide || graded)" tag="ol" name="slot" class="log">
        <li v-for="(p, i) in shown" :key="p.id" class="hit" :class="graded && 'ok'">
          <span class="n"><Icon v-if="graded" name="check" :size="22" /><template v-else>{{ i + 1 }}</template></span>
          <div><q>{{ clip(p.text) }}</q><small v-if="graded && p.why">{{ p.why }}</small></div>
        </li>
        <li v-for="m in missed" :key="m.id" class="hit miss"><span class="n"><Icon name="eye" :size="22" /></span><div><q>{{ clip(m.text) }}</q><small>{{ m.why || 'Bạn đã bỏ sót chỗ này' }}</small></div></li>
        <li v-for="i in empty" :key="'e' + i" class="slot"><span class="n">{{ picks.length + i }}</span>Dấu hiệu {{ picks.length + i }}</li>
      </TransitionGroup>
    </div>
    <div class="qa-scene"><PhoneScene ref="scene" :item="item" tappable :selected="sel" :graded="graded" @tap="toggle" /></div>
  </div>
</template>

<style scoped>
.ask { display: flex; align-items: center; gap: 14px; animation: rise 320ms var(--ease) both; }
.who { margin: 0 -6px 0 -4px; }
.say { position: relative; flex: 1; min-width: 0; padding: 12px 16px; border: 2px solid var(--border); border-radius: 18px; background: var(--card); }
.say::before { content: ''; position: absolute; left: -10px; top: 50%; width: 16px; height: 16px; background: var(--card); border: 2px solid var(--border); border-top: 0; border-right: 0; border-bottom-left-radius: 4px; transform: translateY(-50%) rotate(45deg); }
.say h2 { font-size: calc(21px * var(--k)); }
.ctx { margin: 4px 0 0; color: var(--muted); font-size: calc(17px * var(--k)); line-height: 1.4; }
.count { flex: none; min-width: 56px; height: 48px; padding: 0 10px; border-radius: 14px; display: grid; place-items: center; background: var(--locked); color: var(--muted); font-weight: 900; font-size: calc(20px * var(--k)); font-variant-numeric: tabular-nums; transition: background-color 140ms, color 140ms; }
.count.has { background: var(--gold); color: #4a3000; }
.log { list-style: none; margin: 22px 0 0; padding: 0; display: grid; gap: 12px; animation: rise 340ms var(--ease) 60ms both; }
.log li { display: flex; align-items: center; gap: 14px; min-height: 64px; padding: 10px 14px 10px 10px; border: 2px solid transparent; border-radius: 18px; line-height: 1.35; }
.n { flex: none; align-self: flex-start; width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; font-weight: 900; font-size: calc(20px * var(--k)); font-variant-numeric: tabular-nums; }
.n .icon { stroke: currentColor; stroke-width: 1.4; stroke-linejoin: round; }
.log .slot { border: 2px dashed var(--edge); color: var(--muted); font-weight: 700; }
.slot .n { background: var(--surface); }
.log .hit { background: var(--gold-soft); border-color: var(--gold); }
.hit .n { background: var(--gold); color: #4a3000; }
.hit q { font-weight: 800; color: var(--heading); quotes: none; overflow-wrap: anywhere; }
.hit small { display: block; margin-top: 2px; color: var(--text); font-size: calc(17px * var(--k)); }
.log .ok { background: var(--green-soft); border-color: var(--green); }
.ok .n { background: var(--green); color: #fff; }
.log .miss { background: none; border: 2px dashed var(--gold-lip); }
.hit.slot-enter-active { transition: opacity 180ms var(--ease), transform 260ms var(--ease); }
.hit.slot-enter-from { opacity: 0; transform: translateX(-14px); }
.slot-leave-active { display: none; }
@media (max-width: 899px) {
  .ask { gap: 10px; }
  .say { padding: 10px 14px; }
  .say h2 { font-size: calc(20px * var(--k)); }
  /* Chấm xong: điện thoại thu còn tin nhắn đã tô, lý do từng dấu hiệu nằm ngay dưới */
  .graded .qa-scene { flex: none; min-height: 0; container-type: normal; }
  .graded :deep(.phone) { height: auto; aspect-ratio: auto; border: 2px solid var(--border); border-radius: 20px; animation: none; }
  .graded :deep(.phone > :is(.status, header, footer, .home)) { display: none; }
  .graded .log { order: 1; margin: 2px 0 0; gap: 8px; }
}
</style>
