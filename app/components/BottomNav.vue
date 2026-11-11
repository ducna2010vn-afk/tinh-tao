<script setup lang="ts">
const items = [
  { to: '/', label: 'Học', icon: 'home' },
  { to: '/thu-thach', label: 'Thử thách', icon: 'bolt' },
  { to: '/ho-so', label: 'Hồ sơ', icon: 'user' },
]
const route = useRoute()
const active = computed(() => Math.max(0, items.findIndex(i => i.to === route.path)))
</script>

<template>
  <nav class="nav">
    <!-- Ô sáng trượt theo tab đang chọn -->
    <span class="pill" :style="{ transform: `translateX(${active * 100}%)` }" />
    <NuxtLink v-for="(it, i) in items" :key="it.to" :to="it.to" class="item" :class="{ on: i === active }">
      <Icon :name="it.icon" :size="26" />
      <span>{{ it.label }}</span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
.nav { position: fixed; left: 0; right: 0; bottom: 0; z-index: 6; display: grid; grid-template-columns: repeat(3, 1fr); padding: 6px 10px max(8px, env(safe-area-inset-bottom)); background: var(--card); border-top: 2px solid var(--border); }
.pill { position: absolute; top: 6px; left: 10px; width: calc((100% - 20px) / 3); height: 58px; border-radius: 16px; background: var(--brand-soft); border: 2px solid var(--brand); transition: transform 320ms var(--spring); }
.item { position: relative; display: flex; flex-direction: column; align-items: center; gap: 2px; height: 58px; justify-content: center; color: var(--faint); text-decoration: none; font-size: calc(12px * var(--k)); font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; transition: color 200ms; }
.item.on { color: var(--brand); }
.item.on .icon { animation: bounce 420ms var(--spring); }
@keyframes bounce { 40% { transform: translateY(-4px) scale(1.12); } }
/* Trên desktop điều hướng nằm ở sidebar bên trái, thanh đáy chỉ dành cho mobile. */
@media (min-width: 1024px) { .nav { display: none; } }
</style>
