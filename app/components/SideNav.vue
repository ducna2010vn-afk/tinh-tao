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
          <Art :name="it.icon" :size="40" />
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
    display: flex; flex-direction: column; gap: 18px;
    position: fixed; left: 16px; top: 16px; bottom: 16px; z-index: 7;
    width: 240px; padding: 18px 12px; overflow-y: auto; scrollbar-width: none;
    background: var(--card); border-radius: 32px; box-shadow: var(--float);
  }
  .brand { text-decoration: none; display: flex; align-items: center; gap: 8px; padding: 0 6px; border-radius: 16px; }
  .word { font-weight: 900; color: var(--brand-ink); font-size: calc(27px * var(--k)); letter-spacing: -0.01em; }
  .menu { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  .item {
    position: relative; display: flex; align-items: center; gap: 14px; min-height: 64px; padding: 0 14px;
    border-radius: 22px; text-decoration: none; color: var(--text); font-weight: 800; font-size: calc(19px * var(--k));
    transition: background-color 140ms, transform 90ms var(--ease);
  }
  .item .art { transition: transform 320ms var(--spring); }
  .item:hover { background: var(--surface); }
  .item:hover .art { transform: translateY(-3px) rotate(-6deg) scale(1.1); }
  .item:active { transform: scale(0.97); }
  .item.on { color: var(--brand-ink); background: var(--brand-soft); box-shadow: inset 0 0 0 2.5px color-mix(in srgb, var(--brand) 38%, var(--card)); }
  .item.on .art { transform: scale(1.14); animation: nav-pop 460ms var(--spring); }
  @keyframes nav-pop { from { transform: scale(0.7) rotate(-14deg); } }
  .foot { margin-top: auto; padding: 0 10px; }
  .who { text-wrap: balance; display: flex; align-items: center; min-height: 44px; color: var(--muted); font-size: calc(17px * var(--k)); font-weight: 700; line-height: 1.35; }
  a.who { text-wrap: balance; text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 2px; text-decoration-color: var(--edge); }
  a.who:hover { color: var(--brand-ink); }
}
</style>
