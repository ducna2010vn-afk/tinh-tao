<script setup lang="ts">
import type { Item } from '~/utils/course'
// Lướt hộp thư: một tin nhắn, chọn ngay "Lừa đảo" hay "An toàn".
const props = defineProps<{ item: Item; locked: boolean }>()
const emit = defineEmits<{ answer: [{ correct: boolean; detail: any }] }>()
const choice = ref<boolean | null>(null)

function say(scam: boolean) {
  if (props.locked) return
  choice.value = scam
  emit('answer', { correct: scam === props.item.scam, detail: { saidScam: scam } })
}
</script>

<template>
  <div class="inbox">
    <p class="prompt">Tin nhắn này thật hay lừa đảo?</p>
    <p v-if="item.ctx" class="ctx">{{ item.ctx }}</p>
    <PhoneMsg :channel="item.channel" :sender="item.sender">{{ item.message }}</PhoneMsg>
    <div class="row">
      <button class="btn red" :class="{ shake: locked && choice === true && !item.scam }" :disabled="locked && choice !== true" @click="say(true)">⚠ Lừa đảo</button>
      <button class="btn" :class="{ shake: locked && choice === false && item.scam }" :disabled="locked && choice !== false" @click="say(false)">✓ An toàn</button>
    </div>
  </div>
</template>

<style scoped>
.prompt { margin: 0 0 12px; font-size: calc(var(--fs) + 2px); color: var(--heading); font-weight: 800; }
.ctx { margin: 0 0 12px; padding: 10px 12px; border-radius: 12px; background: var(--blue-soft); color: var(--blue-lip); font-size: 15px; }
.inbox { display: flex; flex-direction: column; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: auto; padding-top: 18px; padding-bottom: env(safe-area-inset-bottom); }
.row .btn { min-height: 58px; font-size: 16px; }
</style>
