<script setup lang="ts">
// Biểu tượng vật phẩm: đồng xu có gờ nổi. ×2 vàng, ×3 hồng tím (hiếm hơn), đóng băng xanh băng.
// Số ×2/×3 viền đậm màu gờ nên đọc rõ trên nền sáng.
import type { ItemKind } from '~/utils/reward'
const props = withDefaults(defineProps<{ kind: ItemKind; size?: number }>(), { size: 40 })
const id = useId()
const C = {
  x2: { a: '#ffe27a', b: '#f59e0b', lip: '#b86a00', ink: '#7a3d00' },
  x3: { a: '#ff9bd2', b: '#c026d3', lip: '#7e1d8f', ink: '#4a0e55' },
  freeze: { a: '#bdf0ff', b: '#0ea5e9', lip: '#0369a1', ink: '#08415f' },
}
const c = computed(() => C[props.kind])
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 40 40" class="boost-icon" aria-hidden="true">
    <defs>
      <linearGradient :id="`g${id}`" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" :stop-color="c.a" /><stop offset="1" :stop-color="c.b" /></linearGradient>
    </defs>
    <circle cx="20" cy="22" r="17" :fill="c.lip" />
    <circle cx="20" cy="19.5" r="17" :fill="`url(#g${id})`" />
    <circle cx="20" cy="19.5" r="13.5" fill="none" stroke="#fff" stroke-opacity="0.5" stroke-width="1.4" />
    <path d="M9 11a14 14 0 0 1 9-6" fill="none" stroke="#fff" stroke-opacity="0.75" stroke-width="2.4" stroke-linecap="round" />
    <template v-if="kind === 'freeze'">
      <g :stroke="c.ink" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9">
        <path d="M20 10.5v18M12.2 15l15.6 9M12.2 24l15.6-9" />
      </g>
      <g stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none">
        <path d="M20 10.5v18M12.2 15l15.6 9M12.2 24l15.6-9" />
        <path d="M17.5 12.3 20 14.4l2.5-2.1M17.5 26.7 20 24.6l2.5 2.1" />
      </g>
    </template>
    <template v-else>
      <path d="M22.5 6.5 13 21h6l-2 11 10-15.5h-6z" fill="#fff" fill-opacity="0.28" />
      <text x="20" y="25.5" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" :stroke="c.ink" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke">×{{ kind === 'x3' ? 3 : 2 }}</text>
    </template>
  </svg>
</template>

<style scoped>
.boost-icon { flex: none; display: block; font-family: inherit; overflow: visible; }
</style>
