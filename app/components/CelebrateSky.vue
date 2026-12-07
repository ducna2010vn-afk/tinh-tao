<script setup lang="ts">
// Nền chung cho màn ăn mừng (lên level, nhân đôi KN): quầng sáng + vòng sóng quét lan ra như radar,
// tâm đặt đúng giữa phần tử cha (huy hiệu). Chủ đề an ninh mạng nên dùng sóng quét thay cho tia sáng xoay.
</script>

<template>
  <div class="sky" aria-hidden="true">
    <span class="glow" />
    <span v-for="i in 3" :key="i" class="ring" :style="{ '--i': i - 1 }" />
  </div>
</template>

<style scoped>
.sky { position: absolute; left: 50%; top: 50%; width: 0; height: 0; z-index: -1; pointer-events: none; }
.glow, .ring { position: absolute; left: 0; top: 0; translate: -50% -50%; border-radius: 50%; }
.glow { width: min(520px, 120vw); aspect-ratio: 1; background: radial-gradient(closest-side, rgba(255, 211, 91, 0.32), rgba(255, 211, 91, 0.08) 55%, transparent); animation: glow-in 900ms var(--ease) 200ms both; }
@keyframes glow-in { from { opacity: 0; scale: 0.8; } }
/* Ba vòng lệch pha 1/3 chu kỳ: lúc nào cũng có một vòng đang rời tâm, đều như nhịp quét. */
.ring { width: 200px; aspect-ratio: 1; border: 2px solid rgba(255, 211, 91, 0.55); opacity: 0; animation: sweep 3s cubic-bezier(0.2, 0.6, 0.35, 1) calc(900ms + var(--i) * 1s) infinite; }
@keyframes sweep { 0% { opacity: 0.7; scale: 0.8; } 100% { opacity: 0; scale: 3.4; border-width: 1px; } }
@media (prefers-reduced-motion: reduce) { .ring { display: none; } }
</style>
