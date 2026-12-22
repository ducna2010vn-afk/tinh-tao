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
}, 1500))
const later = () => (open.value = false)
function go() { open.value = false; navigateTo('/khao-sat') }
</script>

<template>
  <Teleport to="body">
    <Transition name="pop">
      <Pop v-if="open" label="Bạn thấy CyberSafe thế nào?" art="thuong/pop-khao-sat" tone="vang" @close="later">
        <h2>Bạn thấy CyberSafe thế nào?</h2>
        <p>Trả lời 10 câu ngắn, khoảng 2 phút, để giúp chúng mình làm app tốt hơn.</p>
        <button class="btn" @click="go">Làm khảo sát</button>
        <button class="later" @click="later">Để sau</button>
      </Pop>
    </Transition>
  </Teleport>
</template>
