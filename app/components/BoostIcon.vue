<script setup lang="ts">
import type { ItemKind } from '~/utils/reward'
withDefaults(defineProps<{ kind: ItemKind; size?: number }>(), { size: 40 })
</script>

<template><img class="boost-icon" :src="`/art/thuong/${kind}.webp`" :width="size" :height="size" alt="" draggable="false" decoding="async"></template>

<style scoped>
.boost-icon { display: block; flex: none; object-fit: contain; }
</style>
