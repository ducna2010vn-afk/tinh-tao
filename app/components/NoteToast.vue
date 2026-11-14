<script setup lang="ts">
// Báo quà mới (thưởng xếp hạng do máy chủ trao) một lần, rồi tự ẩn.
const { state } = useStore()
const text = ref('')
watch(() => state.value.notes, notes => {
  const fresh = notes.filter(n => n.t > (state.value.settings.noteSeen ?? 0))
  if (!fresh.length) return
  text.value = fresh.map(n => n.text).join(' · ')
  state.value.settings.noteSeen = Math.max(...fresh.map(n => n.t))
  setTimeout(() => (text.value = ''), 6000)
}, { immediate: true })
</script>

<template>
  <Transition name="toast">
    <div v-if="text" class="toast" role="status" @click="text = ''"><Icon name="chest" :size="24" /><span>{{ text }}</span></div>
  </Transition>
</template>

<style scoped>
.toast { position: fixed; z-index: 40; left: 50%; top: max(14px, env(safe-area-inset-top)); translate: -50% 0; width: min(420px, calc(100vw - 24px)); display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-radius: 16px; background: var(--card); border: 2px solid var(--gold); box-shadow: 0 4px 0 var(--gold), 0 16px 30px -12px rgba(0, 0, 0, 0.35); color: var(--gold-ink); font-weight: 800; cursor: pointer; }
.toast-enter-active { transition: opacity 200ms, transform 320ms cubic-bezier(0.34, 1.4, 0.64, 1); }
.toast-leave-active { transition: opacity 200ms, transform 200ms; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(-16px); }
</style>
