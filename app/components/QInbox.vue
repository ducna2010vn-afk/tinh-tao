<script setup lang="ts">
import type { Item } from '~/utils/course'
// Lướt hộp thư: xem tin nhắn trên điện thoại, chọn ngay "Lừa đảo" hay "An toàn".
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
    <p v-if="item.ctx" class="ctx"><Icon name="book" :size="18" /> {{ item.ctx }}</p>
    <PhoneScene :item="item" />
    <div class="ask">
      <h2>Tin này thật hay lừa?</h2>
      <div class="row stagger">
        <button class="btn red" style="--i: 0" :class="{ shake: locked && choice === true && !item.scam }" :disabled="locked && choice !== true" @click="say(true)"><Icon name="warn" :size="22" /> Lừa đảo</button>
        <button class="btn green" style="--i: 1" :class="{ shake: locked && choice === false && item.scam }" :disabled="locked && choice !== false" @click="say(false)"><Icon name="shield" :size="22" /> An toàn</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Chiều cao khung điện thoại theo phần bên dưới (xem PhoneScene). */
.inbox { --ph: clamp(340px, 52svh, 500px); }
.inbox { display: flex; flex-direction: column; gap: 14px; }
.ctx { display: flex; gap: 8px; align-items: flex-start; margin: 0; padding: 10px 12px; border-radius: 14px; background: var(--brand-soft); color: var(--brand); font-size: calc(15px * var(--k)); animation: rise 320ms var(--ease) both; }
.ask { margin-top: auto; display: flex; flex-direction: column; gap: 12px; padding-bottom: env(safe-area-inset-bottom); }
.ask h2 { font-size: calc(var(--fs) + 3px); text-align: center; animation: rise 320ms var(--ease) 200ms both; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.row .btn { min-height: 60px; font-size: calc(16px * var(--k)); }
</style>
