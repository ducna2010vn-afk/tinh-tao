<script setup lang="ts">
import { shouldAskSus, SUS_GAP_MS } from '~/data/sus'
const { state } = useStore()
const open = ref(false)
onMounted(() => setTimeout(() => {
  const s = state.value.settings.sus
  // Lời mời cài app (InstallPrompt) hay sheet khác đang mở thì để lần sau, không tính một lần hỏi.
  if (!shouldAskSus(s, Date.now()) || document.querySelector('[aria-modal="true"]')) return
  s!.asks++
  s!.next = Date.now() + SUS_GAP_MS
  open.value = true
  nextTick(() => document.querySelector<HTMLElement>('#sus-h ~ .btn')?.focus())
}, 1500))
const later = () => (open.value = false)
function go() { open.value = false; navigateTo('/khao-sat') }
</script>

<template>
  <Teleport to="body">
  <Transition name="sheet">
    <div v-if="open" class="modal" @click="later">
      <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sus-h" @click.stop @keydown.esc="later">
        <Vet :size="72" mood="happy" />
        <h2 id="sus-h">Bạn thấy CyberSafe thế nào?</h2>
        <p>Trả lời 10 câu ngắn, khoảng 2 phút, để giúp chúng mình làm app tốt hơn.</p>
        <button class="btn" @click="go">Làm khảo sát</button>
        <button class="later" @click="later">Để sau</button>
      </div>
    </div>
  </Transition>
  </Teleport>
</template>

<style scoped>
.modal { position: fixed; inset: 0; z-index: 30; background: rgba(11, 34, 38, 0.55); display: flex; align-items: flex-end; }
.sheet { width: 100%; max-width: 640px; margin: 0 auto; background: var(--card); border-radius: 24px 24px 0 0; padding: 18px 18px max(20px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
.sheet h2 { margin: 0; color: var(--heading); font-size: calc(20px * var(--k)); }
.sheet p { margin: 0 0 6px; color: var(--muted); font-weight: 700; }
.btn { align-self: stretch; }
.later { min-height: 44px; border: 0; background: none; color: var(--muted); font: inherit; font-weight: 800; cursor: pointer; }
.sheet-enter-active, .sheet-leave-active { transition: opacity 220ms; }
.sheet-enter-active .sheet { transition: transform 320ms var(--ease); }
.sheet-leave-active .sheet { transition: transform 200ms var(--ease); }
.sheet-enter-from, .sheet-leave-to { opacity: 0; }
.sheet-enter-from .sheet, .sheet-leave-to .sheet { transform: translateY(100%); }
</style>
