<script setup lang="ts">
// Chơi liên tục tới khi thua, lấy điểm cao nhất (như chế độ vô tận của Duolingo / Candy Crush).
const { state } = useStore()
const modes = [
  { id: 'mot-mang', icon: '💥', title: 'Một mạng', desc: 'Sai một lần là hết lượt.', color: '#ff4b4b', lip: '#ea2b2b' },
  { id: 'ba-mang', icon: '❤️', title: 'Ba mạng', desc: 'Có 3 tim, sai mất 1 tim.', color: '#1cb0f6', lip: '#1899d6' },
  { id: 'vi-tien', icon: '💰', title: 'Ví tiền và Uy tín', desc: 'Bỏ lọt lừa đảo thì mất tiền, nghi ngờ nhầm thì mất uy tín.', color: '#ffc800', lip: '#e5b400' },
]
</script>

<template>
  <div class="page">
    <header class="head">
      <Owl :size="72" mood="happy" />
      <div>
        <h1>Thử thách</h1>
        <p>Chơi tới khi hết mạng. Càng đúng liên tiếp, điểm càng cao.</p>
      </div>
    </header>
    <div class="list">
      <NuxtLink v-for="m in modes" :key="m.id" class="mode" :to="{ path: '/choi', query: { 'che-do': m.id } }" :style="{ '--c': m.color, '--lip': m.lip }">
        <span class="icon">{{ m.icon }}</span>
        <span class="txt">
          <b>{{ m.title }}</b>
          <small>{{ m.desc }}</small>
        </span>
        <span class="best">🏆 {{ state.best[m.id] ?? 0 }}</span>
      </NuxtLink>
    </div>
    <BottomNav />
  </div>
</template>

<style scoped>
.page { max-width: 640px; margin: 0 auto; padding: max(20px, env(safe-area-inset-top)) 16px calc(96px + env(safe-area-inset-bottom)); }
.head { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
.head h1 { font-size: 26px; }
.head p { margin: 4px 0 0; color: var(--muted); font-weight: 600; font-size: 15px; }
.list { display: flex; flex-direction: column; gap: 14px; }
.mode { display: flex; align-items: center; gap: 14px; padding: 16px; border: 2px solid var(--border); border-radius: 18px; box-shadow: 0 4px 0 var(--border); text-decoration: none; color: inherit; transition: transform 100ms var(--ease), box-shadow 100ms; }
.mode:active { transform: translateY(4px); box-shadow: none; }
.icon { flex: none; width: 56px; height: 56px; border-radius: 16px; background: var(--c); box-shadow: 0 4px 0 var(--lip); display: grid; place-items: center; font-size: 28px; }
.txt { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.txt b { color: var(--heading); font-size: 19px; }
.txt small { color: var(--muted); font-weight: 600; font-size: 14px; }
.best { flex: none; font-weight: 900; color: var(--gold-lip); }
</style>
