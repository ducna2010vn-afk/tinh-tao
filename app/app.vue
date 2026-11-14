<script setup lang="ts">
// Thanh điều hướng đứng yên, trang trượt trái/phải theo thứ tự tab; vào màn chơi thì trượt lên.
const TABS = NAV.map(i => i.to)
const route = useRoute()
const { state } = useStore()
const tab = computed(() => TABS.includes(route.path) && !!state.value.profile) // người mới ở trang chủ thấy landing, chưa có thanh điều hướng
const name = ref('fade')
// Tiếng chạm chung cho mọi nút, thẻ, vùng bấm được.
const { play } = useSound()
onMounted(() => document.addEventListener('pointerdown', e => {
  if ((e.target as HTMLElement).closest('button:not(:disabled), a, [role="button"]')) play('tap')
}))
useRouter().beforeEach((to, from) => {
  const a = TABS.indexOf(from.path), b = TABS.indexOf(to.path)
  name.value = a >= 0 && b >= 0 ? (b > a ? 'left' : 'right') : to.path === '/choi' ? 'up' : 'down'
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <!-- Bọc trang: các tab chính lùi vào giữa hai cột (sidebar trái, rail phải) trên desktop -->
  <div class="shell" :class="{ tab }">
    <NuxtPage :transition="{ name, mode: 'out-in' }" />
  </div>
  <SideNav v-show="tab" />
  <RightRail v-show="tab" />
  <!-- v-show (không dùng v-if): nút giữ chỗ của v-if bị thay thế làm trang mới không chèn được (lỗi insertBefore) -->
  <Transition name="nav"><BottomNav v-show="tab" /></Transition>
  <!-- Hỏi Ớt (chatbot) chỉ ở các tab chính, không hiện trong lúc làm bài, không mở cho người thực nghiệm chưa được chơi -->
  <VetChat v-show="tab && !expLocked(state.exp)" />
  <NoteToast />
</template>

<style>
/* Nội dung lùi vào giữa hai cột cố định; chỉ các tab chính mới cần chỗ. */
@media (min-width: 1024px) { .shell.tab { padding-left: 248px; } }
@media (min-width: 1200px) { .shell.tab { padding-right: 340px; } }
.left-enter-active, .right-enter-active, .up-enter-active, .down-enter-active, .fade-enter-active { transition: transform 280ms var(--ease), opacity 220ms var(--ease); }
.left-leave-active, .right-leave-active, .up-leave-active, .down-leave-active, .fade-leave-active { transition: transform 160ms var(--ease), opacity 140ms; }
.left-enter-from { transform: translateX(28px); opacity: 0; }
.left-leave-to { transform: translateX(-20px); opacity: 0; }
.right-enter-from { transform: translateX(-28px); opacity: 0; }
.right-leave-to { transform: translateX(20px); opacity: 0; }
.up-enter-from { transform: translateY(40px); opacity: 0; }
.up-leave-to, .down-leave-to, .fade-leave-to, .fade-enter-from { opacity: 0; }
.down-enter-from { transform: translateY(-16px); opacity: 0; }
.nav-enter-active, .nav-leave-active { transition: transform 280ms var(--ease); }
.nav-enter-from, .nav-leave-to { transform: translateY(110%); }
</style>
