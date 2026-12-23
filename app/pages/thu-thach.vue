<script setup lang="ts">
const { state } = useStore()
const roomy = useMedia('(min-width: 700px) and (min-height: 600px)')
const modes = [
  { id: 'mot-mang', title: 'Một mạng', desc: 'Sai một lần là hết lượt.', c: 'var(--red)' },
  { id: 'ba-mang', title: 'Ba mạng', desc: 'Có 3 tim, sai mất 1 tim.', c: 'var(--c4)' },
  { id: 'vi-tien', title: 'Ví tiền và Uy tín', desc: 'Bỏ lọt lừa đảo thì mất tiền, nghi ngờ nhầm thì mất uy tín.', c: 'var(--c3)' },
]
</script>

<template>
  <div class="page">
    <PageHead title="Thử thách" mood="determined" hi="Phá kỷ lục nào!">Chơi tới khi hết mạng. Càng đúng liên tiếp, điểm càng cao.</PageHead>
    <div class="list stagger">
      <NuxtLink class="card mode main" :to="{ path: '/choi', query: { 'che-do': 'thich-ung' } }">
        <span class="ico" @pointerdown="bump"><Art name="tt-thich-ung" :size="roomy ? 88 : 68" /></span>
        <span class="txt"><b>Luyện theo năng lực</b><small>10 câu, tập trung vào nhóm thủ đoạn bạn còn yếu nhất.</small></span>
        <Icon name="chev" :size="26" class="go" />
      </NuxtLink>
      <NuxtLink v-if="state.wrong.length" class="card mode" :to="{ path: '/choi', query: { 'che-do': 'on-tap' } }" style="--i: 1; --t: var(--c2)">
        <span class="ico" @pointerdown="bump"><Art name="nv-on3" :size="roomy ? 72 : 60" /></span>
        <span class="txt"><b>Ôn câu sai</b><small>Làm lại {{ Math.min(state.wrong.length, 10) }} câu bạn từng sai. Đúng thì gạch khỏi danh sách.</small></span>
        <span class="left">{{ state.wrong.length }}</span>
      </NuxtLink>
      <NuxtLink v-for="(m, i) in modes" :key="m.id" class="card mode" :to="{ path: '/choi', query: { 'che-do': m.id } }" :style="{ '--i': i + 2, '--t': m.c }">
        <span class="ico" @pointerdown="bump"><Art :name="`tt-${m.id}`" :size="roomy ? 72 : 60" /></span>
        <span class="txt"><b>{{ m.title }}</b><small>{{ m.desc }}</small></span>
        <span class="best"><Art name="cup" :size="roomy ? 40 : 32" />{{ state.best[m.id] ?? 0 }}</span>
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.list { display: flex; flex-direction: column; gap: 14px; }
.mode { text-decoration: none; padding: 12px 16px 12px 12px; border-radius: 24px; }
.ico { flex: none; display: grid; place-items: center; padding: 8px; border-radius: 16px; background: color-mix(in srgb, var(--t) 15%, var(--card)); }
.ico .art { transition: transform 200ms var(--spring); }
@media (hover: hover) { .mode:hover .ico .art { transform: rotate(-6deg) scale(1.06); } }
.txt { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.txt b { color: var(--heading); font-size: calc(20px * var(--k)); font-weight: 900; line-height: 1.25; text-wrap: balance; }
.txt small { color: var(--muted); font-weight: 600; font-size: calc(16px * var(--k)); line-height: 1.4; }
.best { flex: none; display: grid; justify-items: center; font-weight: 900; font-size: calc(20px * var(--k)); line-height: 1.15; color: var(--gold-ink); font-variant-numeric: tabular-nums; }
.left { flex: none; min-width: 40px; height: 40px; padding: 0 10px; border-radius: 99px; display: grid; place-items: center; background: var(--red-soft); color: var(--red-ink); font-weight: 900; font-size: calc(19px * var(--k)); }
.main { --line: var(--brand); --lip: var(--brand-lip); background: var(--brand); }
.main.main:hover { border-color: var(--brand); }
.main .ico { background: none; padding: 4px; }
.main b, .main small, .main .go { color: #fff; }
.main .go { flex: none; rotate: 180deg; }
@media (min-width: 700px) and (min-height: 600px) {
  .list { gap: 14px; }
  .mode { gap: 22px; padding: 12px 26px 12px 14px; border-radius: 28px; }
  .ico { border-radius: 18px; padding: 10px; }
  .txt { gap: 4px; }
  .txt b { font-size: calc(24px * var(--k)); }
  .txt small { font-size: calc(18px * var(--k)); }
  .best, .left { font-size: calc(24px * var(--k)); }
  .left { min-width: 48px; height: 48px; }
}
</style>
