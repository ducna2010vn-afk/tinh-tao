<script setup lang="ts">
const items = NAV
const route = useRoute()
const active = computed(() => Math.max(0, items.findIndex(i => i.to === route.path)))
</script>

<template>
  <nav class="nav" :style="{ '--n': items.length }">
    <span class="pill" :style="{ transform: `translateX(${active * 100}%)` }"><i /></span>
    <NuxtLink v-for="(it, i) in items" :key="it.to" :to="it.to" class="item" :class="{ on: i === active }">
      <Art :name="it.icon" :size="32" />
      <span>{{ it.label }}</span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
.nav { position: fixed; left: 0; right: 0; bottom: 0; z-index: 6; display: grid; grid-template-columns: repeat(var(--n), 1fr); padding: 6px 6px max(6px, env(safe-area-inset-bottom)); background: var(--bg); border-top: 2px solid var(--border); }
.pill { position: absolute; top: 6px; left: 6px; width: calc((100% - 12px) / var(--n)); height: 66px; padding: 0 2px; transition: transform 260ms var(--ease); }
.pill i { display: block; height: 100%; border-radius: 16px; background: var(--brand-soft); border: 2px solid color-mix(in srgb, var(--brand) 45%, var(--bg)); }
.item { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; height: 66px; border-radius: 16px; color: var(--muted); text-decoration: none; font-size: min(calc(14px * var(--k)), 3.55vw); font-weight: 700; line-height: 1.15; text-align: center; white-space: nowrap; transition: color 160ms; }
.item.on { color: var(--brand-ink); }
.item.on .art { animation: bounce 340ms var(--ease); }
@keyframes bounce { 40% { transform: translateY(-4px) scale(1.08); } }
@media (min-width: 1024px) { .nav { display: none; } }
</style>
