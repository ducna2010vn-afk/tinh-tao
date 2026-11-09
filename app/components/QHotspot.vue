<script setup lang="ts">
import type { Item, Span } from '~/utils/course'
// Soi màn hình: cả tin nhắn chia thành các cụm chạm được, nên không lộ đâu là dấu hiệu.
const props = defineProps<{ item: Item; locked: boolean }>()
const emit = defineEmits<{ ready: [boolean] }>()
const { play } = useSound()

type Seg = { text: string; type: 'cue' | 'decoy' | 'plain' | 'punct'; why?: string }
const segs = computed<Seg[]>(() => {
  const msg = props.item.message!
  const marks: (Span & { type: Seg['type'] })[] = [
    ...(props.item.cues ?? []).map(s => ({ ...s, type: 'cue' as const })),
    ...(props.item.decoys ?? []).map(s => ({ ...s, type: 'decoy' as const })),
  ].sort((a, b) => a.start - b.start)
  const out: Seg[] = []
  // Dấu câu đứng riêng không thành ô chạm.
  const plain = (t: string) => t.split(/(?<=[,.:;!?])\s+/).forEach(p => p && out.push({ text: p, type: /^[\s\p{P}]+$/u.test(p) ? 'punct' : 'plain' }))
  let at = 0
  for (const m of marks) {
    if (m.start < at) continue
    plain(msg.slice(at, m.start))
    out.push({ text: msg.slice(m.start, m.end), type: m.type, why: m.why })
    at = m.end
  }
  plain(msg.slice(at))
  return out
})
const sel = ref(new Set<number>())
const graded = ref(false)
const total = computed(() => segs.value.filter(s => s.type === 'cue').length)

function toggle(i: number) {
  if (props.locked) return
  play('tap')
  sel.value.has(i) ? sel.value.delete(i) : sel.value.add(i)
  emit('ready', sel.value.size > 0)
}
function grade() {
  graded.value = true
  const picked = [...sel.value].map(i => segs.value[i]!)
  const found = picked.filter(s => s.type === 'cue').length
  const decoys = picked.filter(s => s.type === 'decoy').length
  const stray = picked.filter(s => s.type === 'plain').length
  // Đạt khi tìm được phần lớn dấu hiệu, không chạm chi tiết gây nhiễu, chạm thừa tối đa 1 chỗ.
  const correct = found >= Math.ceil(total.value * 0.6) && decoys === 0 && stray <= 1
  return { correct, detail: { found, total: total.value, decoys, stray } }
}
defineExpose({ grade })
</script>

<template>
  <div>
    <p class="prompt">{{ item.prompt ?? 'Chạm vào các chi tiết đáng ngờ' }}</p>
    <p v-if="item.ctx" class="ctx">{{ item.ctx }}</p>
    <PhoneMsg :channel="item.channel" :sender="item.sender">
      <template v-for="(s, i) in segs" :key="i">
        <span v-if="s.type === 'punct'">{{ s.text }}</span>
        <span
          v-else role="button" tabindex="0" class="seg"
          :class="[{ on: sel.has(i) }, graded && s.type, graded && sel.has(i) && 'picked']"
          :aria-pressed="sel.has(i)" @click="toggle(i)" @keydown.enter.space.prevent="toggle(i)"
        >{{ s.text }}</span>{{ ' ' }}
      </template>
    </PhoneMsg>
    <p class="count">Đã chọn {{ sel.size }} chỗ</p>
  </div>
</template>

<style scoped>
.prompt { margin: 0 0 12px; font-size: calc(var(--fs) + 2px); color: var(--heading); font-weight: 800; }
.ctx { margin: 0 0 12px; padding: 10px 12px; border-radius: 12px; background: var(--blue-soft); color: var(--blue-lip); font-size: 15px; }
.seg { cursor: pointer; border-radius: 6px; padding: 1px 2px; transition: background-color 120ms, box-shadow 120ms; box-shadow: inset 0 -2px 0 var(--border); }
.seg.on { background: var(--blue-soft); box-shadow: inset 0 -2px 0 var(--blue); color: var(--blue-lip); }
.seg.cue { background: var(--green-soft); box-shadow: inset 0 -2px 0 var(--green); color: var(--green-lip); }
.seg.cue:not(.picked) { background: transparent; box-shadow: inset 0 -2px 0 var(--green); text-decoration: underline wavy var(--green); }
.seg.decoy.picked, .seg.plain.picked { background: var(--red-soft); box-shadow: inset 0 -2px 0 var(--red); color: var(--red-lip); }
.count { color: var(--faint); font-size: 14px; margin: 8px 0 0; text-align: right; }
</style>
