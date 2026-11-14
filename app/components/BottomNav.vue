<script setup lang="ts">
const { state } = useStore()
const items = computed(() => NAV.filter(i => !i.lv || !expActive(state.value.exp)))
const route = useRoute()
const active = computed(() => Math.max(0, items.value.findIndex(i => i.to === route.path)))
</script>

<template>
  <nav class="nav" :style="{ '--n': items.length }">
    <!-- Ô sáng trượt theo tab đang chọn -->
    <span class="pill" :style="{ transform: `translateX(${active * 100}%)` }" />
    <NuxtLink v-for="(it, i) in items" :key="it.to" :to="it.to" class="item" :class="{ on: i === active }">
      <Icon :name="it.icon" :size="26" />
      <span>{{ it.label }}</span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
.nav { position: fixed; left: 0; right: 0; bottom: 0; z-index: 6; display: grid; grid-template-columns: repeat(var(--n), 1fr); padding: 6px 6px max(8px, env(safe-area-inset-bottom)); background: var(--card); border-top: 2px solid var(--border); }
.pill { position: absolute; top: 6px; left: 6px; width: calc((100% - 12px) / var(--n)); height: 58px; border-radius: 16px; background: var(--brand-soft); border: 2px solid var(--brand); transition: transform 320ms var(--spring); }
.item { position: relative; display: flex; flex-direction: column; align-items: center; gap: 2px; height: 58px; justify-content: center; color: var(--faint); text-decoration: none; font-size: calc(10.5px * var(--k)); font-weight: 900; text-transform: uppercase; letter-spacing: 0; text-align: center; line-height: 1.1; transition: color 200ms; }
.item.on { color: var(--brand); }
.item.on .icon { animation: bounce 420ms var(--spring); }
@keyframes bounce { 40% { transform: translateY(-4px) scale(1.12); } }
/* Trên desktop điều hướng nằm ở sidebar bên trái, thanh đáy chỉ dành cho mobile. */
@media (min-width: 1024px) { .nav { display: none; } }
</style>
