<script setup lang="ts">
// Ớt của bản v1.1, chỉ dùng ở pre-test và admin. Ảnh động ghi lại từ vet.riv bản cũ, chưa ghi động tác khi chạm.
import type { Mood } from '~/components/Vet.vue'
withDefaults(defineProps<{ mood?: Mood; size?: number; noTap?: boolean }>(), { mood: 'idle', size: 96 })
const { play } = useSound()
const calm = useMedia('(prefers-reduced-motion: reduce)')
</script>

<template>
  <span class="vet" :style="{ width: size + 'px', height: size + 'px' }" @click="noTap || play('chirp')">
    <img :src="`/cu/vet-${mood}${calm ? '-tinh' : ''}.webp`" alt="" draggable="false">
  </span>
</template>

<style scoped>
.vet { position: relative; display: inline-block; flex: none; cursor: pointer; vertical-align: middle; }
img { position: absolute; left: calc(-100% * 10 / 240); top: calc(-100% * 50 / 240); width: calc(100% * 260 / 240); height: calc(100% * 290 / 240); max-width: none; pointer-events: none; }
</style>
