<script setup lang="ts">
const TABS = NAV.map(i => i.to)
const route = useRoute()
const { state } = useStore()
const tab = computed(() => TABS.includes(route.path) && !!state.value.profile)
const skyOn = computed(() => tab.value || ['/choi', '/giai-lao', '/chao', '/khao-sat', '/hoi'].includes(route.path))
const name = ref('fade')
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
  <SkyBg v-if="skyOn" />
  <div class="shell" :class="{ tab }">
    <NuxtPage :transition="{ name, mode: 'out-in' }" />
  </div>
  <SideNav v-show="tab" />
  <RightRail v-show="tab" />
  <Transition name="nav"><BottomNav v-show="tab" /></Transition>
  <VetChat v-show="tab" />
  <NoteToast />
</template>

<style>
/* chừa chỗ cho thanh tab và nút Hỏi Ớt nổi ở góc, để dòng cuối cuộn lên khỏi chúng */
#__nuxt { position: relative; min-height: 100dvh; }
@media (max-width: 1023px) { .shell.tab .page { padding-bottom: calc(192px + env(safe-area-inset-bottom)); } }
@media (min-width: 1024px) { .shell.tab { padding-left: 264px; } }
@media (min-width: 1200px) { .shell.tab { padding-right: 372px; } }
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
