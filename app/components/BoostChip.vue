<script setup lang="ts">
// Chip "×2 9:41" ở thanh trên cùng khi đang tăng KN (×2 hoặc ×3).
const { boostLeft, boostX } = useStore()
const label = computed(() => { const s = Math.ceil(boostLeft.value / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` })
</script>

<template>
  <Transition name="chip">
    <span v-if="boostLeft > 0" class="boost-chip" :title="`×${boostX} KN còn ${label}`" aria-live="off"><Icon name="bolt" :size="16" /><b>×{{ boostX }}</b><span class="time">{{ label }}</span></span>
  </Transition>
</template>

<style scoped>
.boost-chip { display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 999px; background: linear-gradient(135deg, #ffd65c, #f59e0b); color: #6b3500; font-weight: 900; font-size: calc(13px * var(--k)); font-variant-numeric: tabular-nums; box-shadow: 0 2px 0 #c47a06; animation: glow 2.4s ease-in-out infinite; white-space: nowrap; }
.boost-chip b { font-size: 1.05em; }
@keyframes glow { 50% { box-shadow: 0 2px 0 #c47a06, 0 0 14px 2px rgba(255, 200, 60, 0.55); } }
.chip-enter-active { transition: opacity 260ms cubic-bezier(0.22, 1, 0.36, 1), transform 360ms cubic-bezier(0.34, 1.4, 0.64, 1); }
.chip-leave-active { transition: opacity 200ms, transform 200ms cubic-bezier(0.22, 1, 0.36, 1); }
.chip-enter-from, .chip-leave-to { opacity: 0; transform: scale(0.9); }
/* điện thoại hẹp: chỉ giữ ×2, để thanh tiến độ của bài còn đủ dài (giờ còn lại vẫn có trong title) */
@media (max-width: 440px) { .time { display: none; } .boost-chip { padding: 4px 8px; } }
</style>
