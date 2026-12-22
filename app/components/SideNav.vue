<script setup lang="ts">
const items = NAV
const route = useRoute()
const { user } = useAccount()
</script>

<template>
  <nav class="side">
    <NuxtLink to="/ve-cybersafe" class="brand" aria-label="Giới thiệu CyberSafe">
      <Vet :size="52" no-tap />
      <span class="word">CyberSafe</span>
    </NuxtLink>
    <ul class="menu">
      <li v-for="it in items" :key="it.to">
        <NuxtLink :to="it.to" class="item" :class="{ on: route.path === it.to }">
          <Art :name="it.icon" :size="34" />
          <span>{{ it.label }}</span>
        </NuxtLink>
      </li>
    </ul>
    <div class="foot">
      <span v-if="user" class="who">{{ user.name }}</span>
      <NuxtLink v-else to="/ho-so" class="who">Đăng nhập để lưu tiến độ</NuxtLink>
    </div>
  </nav>
</template>

<style scoped>
.side { display: none; }
@media (min-width: 1024px) {
  .side {
    display: flex; flex-direction: column; gap: 20px;
    position: fixed; left: 0; top: 0; bottom: 0; z-index: 7;
    width: 264px; padding: 20px 16px;
    background: var(--bg); border-right: 2px solid var(--border);
  }
  .brand { text-decoration: none; display: flex; align-items: center; gap: 10px; padding: 0 8px; border-radius: 14px; }
  .word { font-weight: 900; color: var(--brand-ink); font-size: calc(28px * var(--k)); }
  .menu { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  .item {
    display: flex; align-items: center; gap: 16px; min-height: 60px; padding: 0 14px;
    border-radius: 16px; border: 2px solid transparent; text-decoration: none;
    color: var(--text); font-weight: 800; font-size: calc(19px * var(--k));
    transition: background-color 120ms, transform 90ms var(--ease);
  }
  .item:hover { background: var(--surface); }
  .item:active { transform: scale(0.98); }
  .item.on { background: var(--brand-soft); border-color: color-mix(in srgb, var(--brand) 45%, var(--bg)); color: var(--brand-ink); }
  .foot { margin-top: auto; padding: 0 8px; }
  .who { display: flex; align-items: center; min-height: 44px; color: var(--muted); font-size: calc(17px * var(--k)); font-weight: 700; }
  a.who { text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 2px; text-decoration-color: var(--edge); }
  a.who:hover { color: var(--brand-ink); }
}
</style>
