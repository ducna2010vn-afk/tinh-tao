<script setup lang="ts">
// Icon 3D, dựng bằng scripts/3d/icons.py
const props = defineProps<{ name: string; size?: number }>()
const night = useNight()
const src = computed(() => `/art/icon/${props.name === 'chestlock' && night.value ? 'chestlockdem' : props.name}.webp`)
</script>

<template>
  <img class="art" :src="src" :width="size ?? 32" :height="size ?? 32" alt="" draggable="false" decoding="async">
</template>

<style scoped>
.art { display: block; flex: none; object-fit: contain; user-select: none; -webkit-user-select: none; }
</style>
