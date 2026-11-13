<script setup lang="ts">
// Thanh điều hướng đứng cho màn hình máy tính (>= 1024px); trên mobile thì ẩn hẳn.
const items = [
  { to: '/', label: 'Học', icon: 'home' },
  { to: '/thu-thach', label: 'Thử thách', icon: 'bolt' },
  { to: '/ho-so', label: 'Hồ sơ', icon: 'user' },
]
const route = useRoute()
const { user } = useAccount()
</script>

<template>
  <nav class="side">
    <div class="brand">
      <Vet :size="44" no-tap />
      <span class="word">CyberSafe</span>
    </div>
    <ul class="menu">
      <li v-for="it in items" :key="it.to">
        <NuxtLink :to="it.to" class="item" :class="{ on: route.path === it.to }">
          <Icon :name="it.icon" :size="24" />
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
/* Dưới 1024px: không tồn tại (mobile dùng BottomNav). */
.side { display: none; }
@media (min-width: 1024px) {
  .side {
    display: flex; flex-direction: column; gap: 24px;
    position: fixed; left: 0; top: 0; bottom: 0; z-index: 7;
    width: 248px; padding: 20px 16px;
    background: var(--card); border-right: 2px solid var(--border);
  }
  .brand { display: flex; align-items: center; gap: 10px; padding: 4px 8px; }
  .word { font-weight: 900; color: var(--brand); font-size: calc(26px * var(--k)); letter-spacing: -0.01em; }
  .menu { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
  .item {
    display: flex; align-items: center; gap: 14px; height: 52px; padding: 0 16px;
    border-radius: 14px; border: 2px solid transparent; text-decoration: none;
    color: var(--muted); font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;
    font-size: calc(15px * var(--k));
    transition: background-color 140ms, border-color 140ms, color 140ms;
  }
  .item:hover { background: var(--surface); }
  .item.on { background: var(--brand-soft); border-color: var(--brand); color: var(--brand); }
  .foot { margin-top: auto; padding: 0 8px; }
  .who { color: var(--muted); font-size: calc(14px * var(--k)); font-weight: 700; text-decoration: none; }
  .who:hover { color: var(--brand); }
}
</style>
