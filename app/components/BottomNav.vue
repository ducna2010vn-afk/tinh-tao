<script setup lang="ts">
const items = NAV
const route = useRoute()
const active = computed(() => Math.max(0, items.findIndex(i => i.to === route.path)))
</script>

<template>
  <nav class="nav" :style="{ '--n': items.length }">
    <span class="pill" :style="{ transform: `translateX(${active * 100}%)` }"><i /></span>
    <NuxtLink v-for="(it, i) in items" :key="it.to" :to="it.to" class="item" :class="{ on: i === active }">
      <Art :name="it.icon" :size="36" />
      <span>{{ it.label }}</span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
.nav { position: fixed; left: 10px; right: 10px; bottom: max(10px, env(safe-area-inset-bottom)); z-index: 6; display: grid; grid-template-columns: repeat(var(--n), 1fr); padding: 6px; background: var(--card); border-radius: 28px; box-shadow: var(--float), 0 -1px 0 var(--border); max-width: 620px; margin-inline: auto; }
.pill { position: absolute; top: 6px; left: 6px; width: calc((100% - 12px) / var(--n)); height: 68px; padding: 0 2px; transition: transform 340ms var(--spring); }
.pill i { display: block; height: 100%; border-radius: 22px; background: var(--brand-soft); box-shadow: inset 0 0 0 2.5px color-mix(in srgb, var(--brand) 38%, var(--card)); }
.item { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 3px; height: 68px; padding-bottom: 7px; border-radius: 22px; color: var(--muted); text-decoration: none; font-size: min(calc(14px * var(--k)), 3.45vw); font-weight: 700; line-height: 1.15; text-align: center; white-space: nowrap; transition: color 160ms; }
.item .art { transition: transform 340ms var(--spring); }
.item:active .art { transform: scale(0.88); }
.item.on { color: var(--brand-ink); font-weight: 800; }
.item.on .art { transform: translateY(-5px) scale(1.2); }
@media (min-width: 1024px) { .nav { display: none; } }
</style>
