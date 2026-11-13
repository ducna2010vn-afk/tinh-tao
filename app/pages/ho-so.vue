<script setup lang="ts">
import { CHAPTERS, NODES } from '~/utils/course'
const { state, streakNow } = useStore()
const { speak } = useSound()
const s = state.value.settings

const lessons = computed(() => Object.keys(state.value.done).length)
const totalLessons = CHAPTERS.length * NODES.length
// Độ chính xác theo chương, lấy từ nhật ký quyết định trên máy.
const byChapter = computed(() => CHAPTERS.map(c => {
  const ev = state.value.events.filter(e => e.chapter === c.n)
  return { ...c, n: c.n, count: ev.length, acc: ev.length ? Math.round(100 * ev.filter(e => e.correct).length / ev.length) : null }
}))
const modes = [{ v: 'auto', t: 'Theo máy' }, { v: 'light', t: 'Sáng' }, { v: 'dark', t: 'Tối' }] as const
const sizes = [{ v: 'md', t: 'Vừa' }, { v: 'lg', t: 'To' }, { v: 'xl', t: 'Rất to' }] as const
const themes = [
  { v: 'bien', t: 'Biển & nắng', c: ['#00537a', '#a8e8f9', '#f5a201'] },
  { v: 'ngoc', t: 'Ngọc lục bảo', c: ['#1f7a63', '#081c2d', '#9aa3a8'] },
  { v: 'rung', t: 'Rừng & cam', c: ['#006454', '#e26d33', '#fabf40'] },
  { v: 'sanho', t: 'Xanh & san hô', c: ['#3b67b0', '#c14954', '#f1999d'] },
]
// Vẹt Ớt ló ra chào khi mở trang, tự ẩn sau 2,5 giây.
const HI = 'Bạn đang tiến bộ đấy!'
const hi = ref(false)
onMounted(() => { setTimeout(() => (hi.value = true), 400); setTimeout(() => (hi.value = false), 2900) })
</script>

<template>
  <div class="page">
    <header class="head">
      <Vet :size="80" />
      <div>
        <h1>Hồ sơ</h1>
        <p>Mã người chơi: {{ state.player }}</p>
      </div>
    </header>

    <AccountCard />

    <div class="grid stagger">
      <div class="tile" @click="bump" style="--i: 0; --c: #f97316"><b><Icon name="flame" />{{ streakNow }}</b><small>Ngày liên tiếp</small></div>
      <div class="tile" @click="bump" style="--i: 1; --c: var(--gold-ink)"><b><Icon name="bolt" />{{ state.xp }}</b><small>Tổng KN</small></div>
      <div class="tile" @click="bump" style="--i: 2; --c: var(--brand)"><b><Icon name="book" />{{ lessons }}/{{ totalLessons }}</b><small>Bài đã xong</small></div>
      <div class="tile" @click="bump" style="--i: 3; --c: var(--gold-ink)"><b><Icon name="trophy" />{{ Math.max(0, ...Object.values(state.best)) }}</b><small>Điểm cao nhất</small></div>
    </div>

    <h2>Độ chính xác theo chủ đề</h2>
    <div class="bars">
      <div v-for="c in byChapter" :key="c.n" class="row">
        <span class="name">{{ c.title }}</span>
        <span class="track"><span class="fill" :style="{ width: (c.acc ?? 0) + '%', background: c.color }" /></span>
        <span class="pct">{{ c.acc == null ? '–' : c.acc + '%' }}</span>
      </div>
    </div>

    <h2>Cài đặt</h2>
    <div class="themes stagger">
      <button v-for="(o, i) in themes" :key="o.v" class="theme" @pointerdown="bump" :class="{ on: (s.theme ?? 'bien') === o.v }" :style="{ '--i': i }" @click="s.theme = o.v">
        <span class="sw3"><i v-for="c in o.c" :key="c" :style="{ background: c }" /></span>{{ o.t }}
      </button>
    </div>
    <div class="settings">
      <div class="set">
        <span>Giao diện</span>
        <div class="seg">
          <button v-for="o in modes" :key="o.v" :class="{ on: (s.mode ?? 'light') === o.v }" @click="s.mode = o.v">{{ o.t }}</button>
        </div>
      </div>
      <div class="set">
        <span>Cỡ chữ</span>
        <div class="seg">
          <button v-for="o in sizes" :key="o.v" :class="{ on: s.size === o.v }" @click="s.size = o.v">{{ o.t }}</button>
        </div>
      </div>
      <label v-if="state.profile" class="set"><span>Chơi thong thả<small>Gấp đôi thời gian trả lời</small></span><input v-model="state.profile.slow" type="checkbox" class="sw"></label>
      <label v-if="state.profile && state.profile.age !== '<13' && state.profile.age !== '13-17'" class="set"><span>Góp dữ liệu nghiên cứu<small>Ẩn danh, chỉ câu trả lời trong game</small></span><input v-model="state.profile.consent" type="checkbox" class="sw"></label>
      <label class="set"><span>Âm thanh</span><input v-model="s.sound" type="checkbox" class="sw"></label>
      <label class="set"><span>Đọc to câu hỏi</span><input v-model="s.speak" type="checkbox" class="sw" @change="s.speak && speak('Đã bật đọc to', true)"></label>
    </div>
    <Transition name="vetpop"><VetSay v-if="hi" class="vet-pop" :text="HI" mood="wave" /></Transition>
  </div>
</template>

<style scoped>
.page { max-width: 640px; margin: 0 auto; padding: max(20px, env(safe-area-inset-top)) 16px calc(96px + env(safe-area-inset-bottom)); }
.head { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
.head h1 { font-size: calc(26px * var(--k)); }
.head p { margin: 4px 0 0; color: var(--muted); font-weight: 600; font-size: calc(14px * var(--k)); }
h2 { font-size: calc(20px * var(--k)); margin: 26px 0 12px; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.tile { background: var(--card); box-shadow: 0 3px 0 var(--border); border: 2px solid var(--border); border-radius: 16px; padding: 12px 14px; display: flex; flex-direction: column; }
.tile b { display: inline-flex; align-items: center; gap: 6px; font-size: calc(21px * var(--k)); color: var(--c); }
.tile small { color: var(--muted); font-size: calc(14px * var(--k)); }
.bars { display: flex; flex-direction: column; gap: 12px; }
.row { display: grid; grid-template-columns: 96px 1fr 44px; align-items: center; gap: 10px; font-size: calc(15px * var(--k)); }
.name { color: var(--heading); }
.track { position: relative; height: 14px; border-radius: 7px; background: var(--locked); overflow: hidden; }
.fill { position: absolute; inset: 0 auto 0 0; border-radius: 7px; transition: width 600ms var(--ease); }
.pct { text-align: right; color: var(--muted); }
.themes { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }
.theme { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; padding: 12px; border-radius: 16px; border: 2px solid var(--border); background: var(--card); box-shadow: 0 3px 0 var(--border); cursor: pointer; font-weight: 800; text-align: left; transition: border-color 160ms, transform 120ms var(--ease); }
.theme:active { transform: translateY(3px); }
.theme.on { border-color: var(--brand); box-shadow: 0 3px 0 var(--brand); color: var(--brand); }
.sw3 { display: flex; }
.sw3 i { width: 26px; height: 26px; border-radius: 50%; border: 2px solid var(--card); margin-right: -8px; }
.settings { background: var(--card); border: 2px solid var(--border); border-radius: 16px; overflow: hidden; }
.set { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 16px; min-height: 60px; }
.set span small { display: block; color: var(--muted); font-size: calc(13px * var(--k)); font-weight: 600; }
.set + .set { border-top: 2px solid var(--border); }
.seg { display: flex; gap: 6px; }
.seg button { transition: background-color 160ms, border-color 160ms, color 160ms; border: 2px solid var(--border); background: var(--card); border-radius: 12px; padding: 6px 9px; cursor: pointer; font-weight: 800; white-space: nowrap; color: var(--text); }
.seg button.on { border-color: var(--brand); background: var(--brand-soft); color: var(--heading); } /* chữ màu tiêu đề: đọc rõ cả nền sáng lẫn tối */
.sw { appearance: none; width: 52px; height: 32px; border-radius: 16px; background: var(--locked); position: relative; cursor: pointer; transition: background-color 160ms; flex: none; }
.sw::after { content: ''; position: absolute; top: 4px; left: 4px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform 160ms var(--ease); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2); }
.sw:checked { background: var(--brand); }
.sw:checked::after { transform: translateX(20px); }
</style>
