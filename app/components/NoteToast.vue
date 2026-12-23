<script setup lang="ts">
const { state } = useStore()
const text = ref('')
watch(() => state.value.notes, notes => {
  const fresh = notes.filter(n => n.t > (state.value.settings.noteSeen ?? 0))
  if (!fresh.length) return
  text.value = fresh.map(n => n.text).join('\n')
  state.value.settings.noteSeen = Math.max(...fresh.map(n => n.t))
  setTimeout(() => (text.value = ''), 6000)
}, { immediate: true })
</script>

<template>
  <Transition name="toast">
    <div v-if="text" class="toast" role="status" @click="text = ''"><Art name="qua" :size="44" /><span class="msg">{{ text }}</span></div>
  </Transition>
</template>

<style scoped>
.toast { position: fixed; z-index: 40; left: 50%; top: max(14px, env(safe-area-inset-top)); translate: -50% 0; width: min(420px, calc(100vw - 24px)); display: flex; align-items: center; gap: 12px; padding: 12px 18px 12px 12px; border: 2px solid var(--border); border-radius: 22px; background: var(--card); color: var(--heading); box-shadow: 0 5px 0 var(--edge, var(--border)), 0 18px 30px -14px rgba(20, 40, 80, 0.4); font-weight: 800; font-size: calc(17px * var(--k)); line-height: 1.35; cursor: pointer; }
.toast .msg { white-space: pre-line; }
.toast-enter-active { transition: opacity 200ms, transform 320ms cubic-bezier(0.34, 1.4, 0.64, 1); }
.toast-leave-active { transition: opacity 200ms, transform 200ms; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(-16px); }
</style>
