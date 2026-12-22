<script setup lang="ts">
import type { Item } from '~/utils/course'
const props = defineProps<{ item: Item; locked: boolean }>()
const emit = defineEmits<{ answer: [{ correct: boolean; detail: any }] }>()
const roomy = useMedia('(min-width: 900px) and (min-height: 600px)')
const choice = ref<boolean | null>(null)

function say(scam: boolean) {
  if (props.locked || choice.value !== null) return
  choice.value = scam
  emit('answer', { correct: scam === props.item.scam, detail: { saidScam: scam } })
}
defineExpose({ reset: () => { choice.value = null } })
</script>

<template>
  <div class="inbox qa">
    <div class="qa-scene"><PhoneScene :item="item" /></div>
    <div class="qa-side">
    <p v-if="item.ctx && !roomy" class="ctx qa-lead"><Icon name="book" :size="18" /> {{ item.ctx }}</p>
    <div class="pick">
      <AskVet title="Tin này thật hay lừa?" :ctx="item.ctx" :mood="!locked || choice === null ? 'think' : choice === item.scam ? 'happy' : 'sad'" />
      <div class="row stagger">
        <button class="btn red" style="--i: 0" :class="{ shake: locked && choice === true && item.scam === false }" :disabled="locked && choice !== true" @click="say(true)"><Icon name="warn" :size="22" /> Lừa đảo</button>
        <button class="btn green" style="--i: 1" :class="{ shake: locked && choice === false && item.scam === true }" :disabled="locked && choice !== false" @click="say(false)"><Icon name="shield" :size="22" /> An toàn</button>
      </div>
    </div>
  </div>
  </div>
</template>

<style scoped>
.ctx { display: flex; gap: 10px; align-items: flex-start; margin: 0; padding: 10px 14px; border-radius: 18px; background: var(--card); box-shadow: var(--float); color: var(--brand-ink); font-size: calc(16px * var(--k)); line-height: 1.4; animation: rise 320ms var(--ease) both; }
.pick { display: flex; flex-direction: column; gap: 12px; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.row .btn { min-height: 64px; padding-inline: 8px; }
@media (min-width: 900px) { .row .btn { min-height: 76px; font-size: calc(21px * var(--k)); } }
</style>
