<script setup lang="ts">
const items = [
  { to: '/', label: 'Học', icon: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z' },
  { to: '/thu-thach', label: 'Thử thách', icon: 'M13 2L4 14h7l-1 8 9-12h-7z' },
  { to: '/ho-so', label: 'Hồ sơ', icon: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm-8 9a8 8 0 0 1 16 0z' },
]
</script>

<template>
  <nav class="nav">
    <NuxtLink v-for="it in items" :key="it.to" :to="it.to" class="item" active-class="" exact-active-class="on">
      <svg viewBox="0 0 24 24" width="28" height="28"><path :d="it.icon" fill="currentColor" /></svg>
      <span>{{ it.label }}</span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
.nav { position: fixed; left: 0; right: 0; bottom: 0; z-index: 6; display: flex; justify-content: space-around; padding: 6px 8px max(8px, env(safe-area-inset-bottom)); background: var(--bg); border-top: 2px solid var(--border); }
.item { flex: 1; max-width: 120px; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 0; border: 2px solid transparent; border-radius: 14px; color: var(--faint); text-decoration: none; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.4px; transition: background-color 120ms; }
.item.on { color: var(--blue); border-color: var(--blue); background: var(--blue-soft); }
</style>
