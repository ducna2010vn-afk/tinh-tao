<script setup lang="ts">
// Rương của màn thưởng: rơi xuống, rung, rồi bật nắp (win) hoặc nằm im (thua)
const props = defineProps<{ win: boolean; delay: number }>()
const { play } = useSound()
const el = ref<HTMLElement | null>(null)
const opened = ref(false)
let t: ReturnType<typeof setTimeout> | undefined
onMounted(() => {
  if (props.win) t = setTimeout(() => {
    opened.value = true; play('combo')
    burst(el.value!, ['coin', 'giay/sao', 'giay/long-vang', 'coin', 'giay/xoan-do'], { n: 20, r: 0.85, spread: 2.6, size: 36 })
  }, props.delay)
})
onBeforeUnmount(() => clearTimeout(t))
</script>

<template>
  <div ref="el" class="chest" :class="{ open: opened, win }" :style="{ '--t': `${delay - 470}ms` }"><img :src="`/art/thuong/ruong-${opened ? 'mo' : 'dong'}.webp`" alt=""></div>
</template>

<style scoped>
.chest { position: absolute; animation: drop 640ms cubic-bezier(0.3, 1.2, 0.4, 1) 260ms both; }
.chest img { display: block; width: 100%; transform-origin: 50% 93%; }
.chest.win:not(.open) img { animation: shake 460ms ease-in-out var(--t); }
.chest.open img { animation: lid 520ms cubic-bezier(0.2, 1.6, 0.4, 1); }
@keyframes drop { from { transform: translateY(-160%); opacity: 0; } }
@keyframes shake { 20% { rotate: -4deg; } 40% { rotate: 4deg; } 60% { rotate: -4deg; } 80% { rotate: 3deg; } }
@keyframes lid { from { transform: scale(1.1, 0.8); } }
@media (prefers-reduced-motion: reduce) { .chest, .chest img { animation: none !important; } }
</style>
