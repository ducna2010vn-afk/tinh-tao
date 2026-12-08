<script setup lang="ts">
// Chơi liên tục tới khi thua, lấy điểm cao nhất (như chế độ vô tận của Duolingo / Candy Crush).
const { state } = useStore()
const modes = [
  { id: 'mot-mang', icon: 'target', title: 'Một mạng', desc: 'Sai một lần là hết lượt.', color: 'var(--red)', lip: 'var(--red-lip)' },
  { id: 'ba-mang', icon: 'heart', title: 'Ba mạng', desc: 'Có 3 tim, sai mất 1 tim.', color: 'var(--brand)', lip: 'var(--brand-lip)' },
  { id: 'vi-tien', icon: 'wallet', title: 'Ví tiền và Uy tín', desc: 'Bỏ lọt lừa đảo thì mất tiền, nghi ngờ nhầm thì mất uy tín.', color: 'var(--gold)', lip: 'var(--gold-lip)' },
]
// Vẹt Ớt ló ra chào khi mở trang, tự ẩn sau 2,5 giây.
const HI = 'Phá kỷ lục nào!'
const hi = ref(false)
const roomy = useMedia('(min-width: 700px)') // điện thoại: bong bóng chào đè lên nội dung nên không hiện
onMounted(() => { setTimeout(() => (hi.value = true), 400); setTimeout(() => (hi.value = false), 2900) })
</script>

<template>
  <div class="page">
    <header class="head">
      <Vet :size="72" mood="determined" />
      <div>
        <h1>Thử thách</h1>
        <p>Chơi tới khi hết mạng. Càng đúng liên tiếp, điểm càng cao.</p>
      </div>
    </header>
    <NuxtLink class="mode review" :to="{ path: '/choi', query: { 'che-do': 'thich-ung' } }" style="--c: var(--brand); --lip: var(--brand-lip)">
      <span class="ico" @pointerdown="bump"><Icon name="bolt" :size="30" /></span>
      <span class="txt"><b>Luyện theo năng lực</b><small>10 câu, tập trung vào nhóm thủ đoạn bạn còn yếu nhất.</small></span>
      <span class="best"><Icon name="chev" :size="18" style="rotate: 180deg" /></span>
    </NuxtLink>
    <NuxtLink v-if="state.wrong.length" class="mode review" :to="{ path: '/choi', query: { 'che-do': 'on-tap' } }" style="--c: var(--green); --lip: var(--green-lip)">
      <span class="ico" @pointerdown="bump"><Icon name="target" :size="30" /></span>
      <span class="txt"><b>Ôn câu sai</b><small>Làm lại {{ Math.min(state.wrong.length, 10) }} câu bạn từng sai. Đúng thì gạch khỏi danh sách.</small></span>
      <span class="best">{{ state.wrong.length }}</span>
    </NuxtLink>
    <div class="list stagger">
      <NuxtLink v-for="(m, i) in modes" :key="m.id" class="mode" :to="{ path: '/choi', query: { 'che-do': m.id } }" :style="{ '--c': m.color, '--lip': m.lip, '--i': i }">
        <span class="ico" @pointerdown="bump"><Icon :name="m.icon" :size="30" /></span>
        <span class="txt">
          <b>{{ m.title }}</b>
          <small>{{ m.desc }}</small>
        </span>
        <span class="best"><Icon name="trophy" :size="18" />{{ state.best[m.id] ?? 0 }}</span>
      </NuxtLink>
    </div>
    <Transition name="vetpop"><VetSay v-if="hi && roomy" class="vet-pop" :text="HI" mood="wave" /></Transition>
  </div>
</template>

<style scoped>
.page { max-width: 640px; margin: 0 auto; padding: max(20px, env(safe-area-inset-top)) 16px calc(96px + env(safe-area-inset-bottom)); }
.head { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
.head h1 { font-size: calc(26px * var(--k)); }
.head p { margin: 4px 0 0; color: var(--muted); font-weight: 600; font-size: calc(15px * var(--k)); }
.review { margin-bottom: 14px; border-color: var(--green); box-shadow: 0 4px 0 var(--green); }
.list { display: flex; flex-direction: column; gap: 14px; }
.mode { background: var(--card); display: flex; align-items: center; gap: 14px; padding: 16px; border: 2px solid var(--border); border-radius: 18px; box-shadow: 0 4px 0 var(--border); text-decoration: none; color: inherit; transition: transform 100ms var(--ease), box-shadow 100ms; }
.mode:active { transform: translateY(4px); box-shadow: none; }
.ico { position: relative; flex: none; width: 58px; height: 58px; border-radius: 18px; background: radial-gradient(circle at 30% 25%, color-mix(in srgb, var(--c) 65%, #fff), var(--c) 65%); box-shadow: 0 4px 0 var(--lip); display: grid; place-items: center; color: #fff; transition: transform 200ms var(--spring); }
.mode:hover .ico { transform: rotate(-6deg) scale(1.05); }
.txt { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.txt b { color: var(--heading); font-size: calc(19px * var(--k)); }
.txt small { color: var(--muted); font-weight: 600; font-size: calc(14px * var(--k)); }
.best { flex: none; display: inline-flex; align-items: center; gap: 4px; font-weight: 900; color: var(--gold-ink); }
</style>
