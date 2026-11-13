<script setup lang="ts">
import type { Item } from '~/utils/course'
// Soi màn hình: chạm thẳng lên giao diện điện thoại vào những chỗ đáng ngờ.
const props = defineProps<{ item: Item; locked: boolean }>()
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
defineExpose({ grade })
</script>

<template>
  <div class="q qa">
    <div class="qa-side">
    <div class="ask qa-lead">
      <h2>Chạm vào chỗ đáng ngờ</h2>
      <span class="count" :class="{ has: sel.size }">{{ sel.size }}</span>
    </div>
    <p v-if="item.ctx" class="ctx qa-lead"><Icon name="book" :size="18" /> {{ item.ctx }}</p>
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
.ctx { display: flex; gap: 8px; align-items: flex-start; margin: 0 0 12px; padding: 10px 12px; border-radius: 14px; background: var(--brand-soft); color: var(--brand); font-size: calc(15px * var(--k)); animation: rise 320ms var(--ease) 60ms both; }
</style>
