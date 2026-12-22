<script setup lang="ts">
// Huy hiệu dựng bằng Blender (scripts/3d/bieutuong.py). Level lẻ không có hình riêng: khiên của bậc đó, số ghép vào.
import { tierOf } from '~/utils/reward'
const props = defineProps<{ id: string; on: boolean; size?: number }>()
const lv = computed(() => (props.id.startsWith('lv') ? Number(props.id.slice(2)) : 0))
const odd = computed(() => lv.value % 10 > 0)
</script>

<template>
  <span class="bart" :class="{ on }" :style="{ width: `${size ?? 64}px`, height: `${size ?? 64}px` }" aria-hidden="true">
    <img :src="odd ? `/art/thuong/huy-${tierOf(lv)}.webp` : `/art/hieu/${id}.webp`" alt="" draggable="false" decoding="async">
    <span v-if="odd" class="so"><img v-for="(d, i) in String(lv)" :key="i" :src="`/art/so/${d}.webp`" alt=""></span>
  </span>
</template>

<style scoped>
.bart { position: relative; display: block; flex: none; }
.bart > img { width: 100%; height: 100%; object-fit: contain; }
.bart:not(.on) { filter: grayscale(1); opacity: 0.5; }
.so { position: absolute; inset: 27% 0 29%; display: flex; justify-content: center; }
.so img { height: 100%; margin: 0 -4%; }
</style>
