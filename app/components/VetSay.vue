<script setup lang="ts">
import type { Mood } from './Vet.vue'
// Vẹt Ớt ló ra kèm bong bóng thoại ngắn (động viên, khen, nhắc).
defineProps<{ text: string; mood?: Mood; size?: number }>()
</script>

<template>
  <div class="vet-say">
    <span :key="text" class="bubble">{{ text }}</span>
    <Vet :mood="mood ?? 'happy'" :size="size ?? 76" />
  </div>
</template>

<style scoped>
.vet-say { display: flex; align-items: flex-end; gap: 4px; pointer-events: auto; }
.bubble { position: relative; max-width: 190px; padding: 9px 13px; border: 2px solid var(--border); border-radius: 16px; background: var(--card); color: var(--heading); font-weight: 900; font-size: calc(15px * var(--k)); box-shadow: 0 3px 0 var(--border); transform-origin: 100% 80%; animation: say 300ms cubic-bezier(0.22, 1, 0.36, 1) 240ms both; margin-bottom: 34px; }
.bubble::after { content: ''; position: absolute; right: -8px; bottom: 12px; width: 12px; height: 12px; background: var(--card); border: 2px solid var(--border); border-left: 0; border-bottom: 0; transform: rotate(45deg); }
/* bong bóng nở ra từ phía mỏ vẹt, sau khi vẹt đã vào chỗ (trễ 240ms) */
@keyframes say { from { transform: translate(8px, 6px) scale(0.95); opacity: 0; } }
</style>
