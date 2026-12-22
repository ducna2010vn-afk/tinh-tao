<script setup lang="ts">
const { state } = useStore()
const modes = [
  { id: 'mot-mang', title: 'Một mạng', desc: 'Sai một lần là hết lượt.' },
  { id: 'ba-mang', title: 'Ba mạng', desc: 'Có 3 tim, sai mất 1 tim.' },
  { id: 'vi-tien', title: 'Ví tiền và Uy tín', desc: 'Bỏ lọt lừa đảo thì mất tiền, nghi ngờ nhầm thì mất uy tín.' },
]
</script>

<template>
  <div class="page">
    <PageHead title="Thử thách" mood="determined" hi="Phá kỷ lục nào!">Chơi tới khi hết mạng. Càng đúng liên tiếp, điểm càng cao.</PageHead>
    <NuxtLink class="mode review" :to="{ path: '/choi', query: { 'che-do': 'thich-ung' } }">
      <span class="ico" @pointerdown="bump"><Art name="tt-thich-ung" :size="66" /></span>
      <span class="txt"><b>Luyện theo năng lực</b><small>10 câu, tập trung vào nhóm thủ đoạn bạn còn yếu nhất.</small></span>
      <span class="best"><Icon name="chev" :size="18" style="rotate: 180deg" /></span>
    </NuxtLink>
    <NuxtLink v-if="state.wrong.length" class="mode review" :to="{ path: '/choi', query: { 'che-do': 'on-tap' } }">
      <span class="ico" @pointerdown="bump"><Art name="nv-on3" :size="66" /></span>
      <span class="txt"><b>Ôn câu sai</b><small>Làm lại {{ Math.min(state.wrong.length, 10) }} câu bạn từng sai. Đúng thì gạch khỏi danh sách.</small></span>
      <span class="best">{{ state.wrong.length }}</span>
    </NuxtLink>
    <div class="list stagger">
      <NuxtLink v-for="(m, i) in modes" :key="m.id" class="mode" :to="{ path: '/choi', query: { 'che-do': m.id } }" :style="{ '--i': i }">
        <span class="ico" @pointerdown="bump"><Art :name="`tt-${m.id}`" :size="66" /></span>
        <span class="txt">
          <b>{{ m.title }}</b>
          <small>{{ m.desc }}</small>
        </span>
        <span class="best"><Art name="cup" :size="28" />{{ state.best[m.id] ?? 0 }}</span>
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.review { margin-bottom: 14px; border-color: var(--green); box-shadow: 0 4px 0 var(--green); }
.list { display: flex; flex-direction: column; gap: 14px; }
.mode { background: var(--card); display: flex; align-items: center; gap: 14px; padding: 16px; border: 2px solid var(--border); border-radius: 18px; box-shadow: 0 4px 0 var(--border); text-decoration: none; color: inherit; transition: transform 100ms var(--ease), box-shadow 100ms; }
.mode:active { transform: translateY(4px); box-shadow: none; }
.ico { flex: none; transition: transform 200ms var(--spring); }
.mode:hover .ico { transform: rotate(-6deg) scale(1.05); }
.txt { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.txt b { color: var(--heading); font-size: calc(19px * var(--k)); }
.txt small { color: var(--muted); font-weight: 600; font-size: calc(14px * var(--k)); }
.best { flex: none; display: inline-flex; align-items: center; gap: 4px; font-weight: 900; color: var(--gold-ink); }
</style>
