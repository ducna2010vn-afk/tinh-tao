<script setup lang="ts">
// Bác Cú: hình từ mockup, thêm chớp mắt và hai cảm xúc (vui nhảy lên, buồn cụp mắt).
defineProps<{ mood?: 'idle' | 'happy' | 'sad'; size?: number }>()
</script>

<template>
  <svg :width="size ?? 96" :height="size ?? 96" viewBox="0 0 64 64" class="owl" :class="mood ?? 'idle'" aria-hidden="true">
    <ellipse cx="32" cy="61" rx="16" ry="3" class="shadow" />
    <g class="body">
      <path d="M12 22L17 7l9 11q6-2 12 0l9-11 5 15q4 8 2 20-4 16-22 16T10 42q-2-12 2-20z" fill="#0e7490" />
      <ellipse cx="32" cy="50" rx="11" ry="6.5" fill="#8fd3db" />
      <g class="eyes">
        <circle cx="23" cy="31" r="10" fill="#fff" />
        <circle cx="41" cy="31" r="10" fill="#fff" />
        <circle cx="24" cy="32" r="4.6" fill="#0b3b40" class="pupil" />
        <circle cx="40" cy="32" r="4.6" fill="#0b3b40" class="pupil" />
      </g>
      <path d="M28.5 39h7L32 44.5z" fill="#ffb020" />
    </g>
  </svg>
</template>

<style scoped>
.owl { overflow: visible; }
.shadow { fill: rgba(0, 0, 0, 0.08); }
.body { transform-origin: 32px 58px; }
.idle .body { animation: breathe 3.2s ease-in-out infinite; }
.happy .body { animation: hop 0.6s var(--ease) 2; }
.sad .body { animation: droop 0.5s var(--ease) forwards; }
.eyes { transform-origin: 32px 31px; animation: blink 4.5s infinite; }
.sad .pupil { transform: translateY(2px); }
@keyframes breathe { 50% { transform: scale(1.03, 0.98); } }
@keyframes hop { 40% { transform: translateY(-10px) scale(0.98, 1.04); } }
@keyframes droop { to { transform: translateY(2px) scale(1.02, 0.96); } }
@keyframes blink { 0%, 94%, 100% { transform: scaleY(1); } 96% { transform: scaleY(0.1); } }
</style>
