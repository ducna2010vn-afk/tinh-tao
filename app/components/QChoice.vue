<script setup lang="ts">
import type { Item } from '~/utils/course'
const props = defineProps<{ item: Item; locked: boolean }>()
const emit = defineEmits<{ ready: [boolean] }>()

// Đảo thứ tự phương án mỗi lần gặp để không học thuộc vị trí; câu Đúng/Sai giữ nguyên.
// Xáo một lần lúc dựng câu: không dùng computed, vì máy chủ trả bản đầy đủ (item mới) lúc chấm sẽ làm xáo lại trước mắt người chơi.
const order = props.item.options!.map((_, i) => i)
if (order.length > 2) order.sort(() => Math.random() - 0.5)
const picked = ref<number | null>(null)
const result = ref<boolean | null>(null)

function pick(i: number) {
  if (props.locked) return
  picked.value = i
  emit('ready', true)
}
function grade() {
  result.value = picked.value === props.item.answer
  return { correct: result.value, detail: { picked: picked.value } }
}
defineExpose({ grade, response: () => ({ picked: picked.value }) })
</script>

<template>
  <div class="q qa">
    <div v-if="item.scene" class="qa-scene">
      <CallScreen v-if="item.scene.type === 'call'" :name="item.scene.sender" :say="item.scene.say" :video="item.scene.video" :ended="result !== null" />
      <PhoneScene v-else :item="{ channel: item.scene.channel, sender: item.scene.sender, message: item.scene.say } as any" />
    </div>
    <div class="qa-side">
    <template v-if="item.scene">
      <p v-if="item.scene.ctx" class="ctx qa-lead"><Icon name="book" :size="18" /> {{ item.scene.ctx }}</p>
      <h2 class="prompt ask">{{ item.scene.ask }}</h2>
    </template>
    <h2 v-else class="prompt">{{ item.prompt }}</h2>
    <div class="opts stagger" :class="{ two: item.options!.length === 2 }">
      <button
        v-for="(i, n) in order" :key="i" class="card" :style="{ '--i': n }"
        :class="{ on: picked === i && result === null, ok: result !== null && i === item.answer, bad: result === false && picked === i, shake: result === false && picked === i }"
        :aria-pressed="picked === i" @click="pick(i)"
      >
        <span class="num">{{ n + 1 }}</span>
        <span>{{ item.options![i] }}</span>
      </button>
    </div>
  </div>
  </div>
</template>

<style scoped>
.prompt { margin: 0 0 18px; font-size: calc(var(--fs) + 2px); line-height: 1.45; animation: rise 320ms var(--ease) both; }
.ctx { display: flex; gap: 8px; align-items: flex-start; margin: 12px 0 0; padding: 10px 12px; border-radius: 14px; background: var(--brand-soft); color: var(--brand); font-size: calc(15px * var(--k)); }
.ask { margin-top: 14px; }
@media (max-width: 899px) { .qa:has(.qa-scene) .ask, .qa:has(.qa-scene) .ctx { margin: 0; } .qa:has(.qa-scene) .prompt { font-size: var(--fs); } .qa:has(.qa-scene) .card { padding: 10px 12px; } }
.opts { display: flex; flex-direction: column; gap: 10px; }
.opts.two { flex-direction: row; }
.opts.two .card { justify-content: center; text-align: center; min-height: 64px; }
.opts.two .num { display: none; }
.num { flex: none; width: 30px; height: 30px; border: 2px solid var(--border); border-radius: 10px; font-weight: 900; display: grid; place-items: center; font-size: calc(14px * var(--k)); color: var(--faint); }
.card { font-weight: 700; }
.card.on .num { border-color: currentColor; color: inherit; }
</style>
