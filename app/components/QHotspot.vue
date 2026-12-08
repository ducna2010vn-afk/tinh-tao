<script setup lang="ts">
import type { Item } from '~/utils/course'
// Soi màn hình: chạm thẳng lên giao diện điện thoại vào những chỗ đáng ngờ.
const props = defineProps<{ item: Item; locked: boolean }>()
const wide = useMedia('(min-width: 900px)') // sổ soi chỉ hiện trên màn rộng; điện thoại không dựng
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
  const regions: { id: string; type: string }[] = scene.value.regions
  const picked = regions.filter(r => sel.value.has(r.id))
  const total = regions.filter(r => r.type === 'cue').length
  const found = picked.filter(r => r.type === 'cue').length
  const decoys = picked.filter(r => r.type === 'decoy').length
  const stray = picked.filter(r => r.type === 'plain').length
  // Đạt khi tìm được phần lớn dấu hiệu, không chạm chi tiết gây nhiễu, chạm thừa tối đa 1 chỗ.
  const correct = found >= Math.ceil(total * 0.6) && decoys === 0 && stray <= 1
  return { correct, detail: { found, total, decoys, stray, picked: [...sel.value] }, note: `Tìm được ${found}/${total} dấu hiệu.` }
}
defineExpose({ grade, response: () => ({ picked: [...sel.value] }) })

// Sổ soi (chỉ trên máy tính): mỗi dấu hiệu một ô; chạm chỗ nào thì ô điền chỗ đó, chấm xong hiện đúng sai, lý do và chỗ bỏ sót.
type R = { id: string; text: string; type: string; why?: string }
const regions = computed<R[]>(() => scene.value?.regions ?? [])
const total = computed(() => props.item.cueN ?? regions.value.filter(r => r.type === 'cue').length) // bản chưa trả lời chỉ có số dấu hiệu (cueN)
const picks = computed(() => [...sel.value].map(id => regions.value.find(r => r.id === id)).filter(Boolean) as R[])
// Chấm xong chỉ giữ dấu hiệu đúng; chỗ chạm nhầm đã hiện đỏ trên điện thoại, không thêm dòng vào sổ.
const shown = computed(() => graded.value ? picks.value.filter(p => p.type === 'cue') : picks.value)
const missed = computed(() => graded.value ? regions.value.filter(r => r.type === 'cue' && !sel.value.has(r.id)) : [])
const empty = computed(() => graded.value ? 0 : Math.max(0, total.value - picks.value.length))
const clip = (s: string) => s.trim().length > 46 ? s.trim().slice(0, 44) + '…' : s.trim()
</script>

<template>
  <div class="q qa">
    <div class="qa-side">
    <div class="ask qa-lead">
      <h2>Chạm vào chỗ đáng ngờ</h2>
      <span class="count" :class="{ has: sel.size }">{{ sel.size }}</span>
    </div>
    <p v-if="item.ctx" class="ctx qa-lead"><Icon name="book" :size="18" /> {{ item.ctx }}</p>
    <section v-if="total && wide" class="log" :class="{ graded }">
      <header><Vet :mood="graded ? (missed.length ? 'think' : 'happy') : sel.size ? 'determined' : 'lookRight'" :size="64" no-tap /><span><b>Sổ soi của Ớt</b><small>Có {{ total }} dấu hiệu lừa đảo trên màn hình</small></span></header>
      <TransitionGroup tag="ol" name="slot">
        <li v-for="p in shown" :key="p.id" class="hit" :class="graded && 'ok'">
          <Icon v-if="graded" name="check" :size="16" class="mk" />
          <q>{{ clip(p.text) }}</q>
          <small v-if="graded && p.why">{{ p.why }}</small>
        </li>
        <li v-for="m in missed" :key="m.id" class="hit miss"><Icon name="eye" :size="16" class="mk" /><q>{{ clip(m.text) }}</q><small>{{ m.why || 'Bạn đã bỏ sót chỗ này' }}</small></li>
        <li v-for="i in empty" :key="'e' + i" class="slot">Dấu hiệu {{ picks.length + i }}</li>
      </TransitionGroup>
    </section>
    </div>
    <div class="qa-scene"><PhoneScene ref="scene" :item="item" tappable :selected="sel" :graded="graded" @tap="toggle" /></div>
  </div>
</template>

<style scoped>
@media (max-width: 899px) { .ask, .ctx { margin: 0 !important; } }
.ask { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; animation: rise 320ms var(--ease) both; }
.ask h2 { font-size: calc(var(--fs) + 3px); }
.count { min-width: 34px; height: 34px; padding: 0 10px; border-radius: 999px; display: grid; place-items: center; background: var(--locked); color: var(--locked-ink); font-weight: 900; transition: background-color 200ms, color 200ms, transform 200ms var(--spring); }
.count.has { background: var(--gold); color: #3d2a00; transform: scale(1.08); }
.log { display: none; }
@media (min-width: 900px) {
  .log { display: block; margin-top: 8px; padding: 18px; border-radius: 24px; background: var(--card); border: 2px solid var(--border); box-shadow: 0 5px 0 var(--border); animation: rise 360ms var(--ease) 120ms both; }
  .log header { display: flex; align-items: center; gap: 12px; margin: -4px 0 14px; }
  .log header span { display: grid; }
  .log header b { font-size: calc(var(--fs) + 1px); color: var(--heading); }
  .log header small { color: var(--muted); font-size: calc(14px * var(--k)); }
  .log ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
  .log li { position: relative; padding: 10px 14px; border-radius: 14px; font-size: calc(15px * var(--k)); line-height: 1.4; }
  .slot { border: 2px dashed var(--border); color: var(--faint); font-weight: 800; }
  .hit { background: var(--surface); border: 2px solid transparent; transition: background-color 220ms, border-color 220ms; }
  .hit q { font-weight: 800; color: var(--heading); quotes: '“' '”'; }
  .hit small { display: block; margin-top: 4px; color: var(--muted); font-size: calc(13px * var(--k)); }
  .hit .mk { position: absolute; right: 10px; top: 11px; }
  .graded .hit { padding-right: 34px; }
  .hit.ok { background: var(--green-soft); border-color: color-mix(in srgb, var(--green) 40%, transparent); } .ok .mk { color: var(--green-ink); }
  .hit.miss { background: transparent; border: 2px dashed var(--gold); } .miss .mk { color: var(--gold-lip); }
  .hit.slot-enter-active { transition: opacity 240ms var(--ease), transform 360ms var(--spring); }
  .hit.slot-enter-from { opacity: 0; transform: translateX(-12px) scale(0.96); }
  .slot-leave-active { display: none; }
}
@media (min-width: 900px) and (prefers-reduced-motion: reduce) { .log, .hit.slot-enter-active { animation: none; transition: none; } }
.ctx { display: flex; gap: 8px; align-items: flex-start; margin: 0 0 12px; padding: 10px 12px; border-radius: 14px; background: var(--brand-soft); color: var(--brand); font-size: calc(15px * var(--k)); animation: rise 320ms var(--ease) 60ms both; }
</style>
