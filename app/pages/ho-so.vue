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
const sizes = [{ v: 'md', t: 'Vừa' }, { v: 'lg', t: 'To' }, { v: 'xl', t: 'Rất to' }] as const
</script>

<template>
  <div class="page">
    <header class="head">
      <Owl :size="80" />
      <div>
        <h1>Hồ sơ</h1>
        <p>Mã người chơi: {{ state.player }}</p>
      </div>
    </header>

    <div class="grid stagger">
      <div class="tile" style="--i: 0; --c: #f97316"><b><Icon name="flame" />{{ streakNow }}</b><small>Ngày liên tiếp</small></div>
      <div class="tile" style="--i: 1; --c: var(--gold-ink)"><b><Icon name="bolt" />{{ state.xp }}</b><small>Tổng KN</small></div>
      <div class="tile" style="--i: 2; --c: var(--brand)"><b><Icon name="book" />{{ lessons }}/{{ totalLessons }}</b><small>Bài đã xong</small></div>
      <div class="tile" style="--i: 3; --c: #e8930c"><b><Icon name="trophy" />{{ Math.max(0, ...Object.values(state.best)) }}</b><small>Điểm cao nhất</small></div>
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
    <div class="settings">
      <div class="set">
        <span>Cỡ chữ</span>
        <div class="seg">
          <button v-for="o in sizes" :key="o.v" :class="{ on: s.size === o.v }" @click="s.size = o.v">{{ o.t }}</button>
        </div>
      </div>
      <label class="set"><span>Âm thanh</span><input v-model="s.sound" type="checkbox" class="sw"></label>
      <label class="set"><span>Đọc to câu hỏi</span><input v-model="s.speak" type="checkbox" class="sw" @change="s.speak && speak('Đã bật đọc to', true)"></label>
    </div>
  </div>
</template>

<style scoped>
.page { max-width: 640px; margin: 0 auto; padding: max(20px, env(safe-area-inset-top)) 16px calc(96px + env(safe-area-inset-bottom)); }
.head { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
.head h1 { font-size: 26px; }
.head p { margin: 4px 0 0; color: var(--muted); font-weight: 600; font-size: 14px; }
h2 { font-size: 20px; margin: 26px 0 12px; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.tile { background: var(--card); box-shadow: 0 3px 0 var(--border); border: 2px solid var(--border); border-radius: 16px; padding: 12px 14px; display: flex; flex-direction: column; }
.tile b { display: inline-flex; align-items: center; gap: 6px; font-size: 21px; color: var(--c); }
.tile small { color: var(--muted); font-size: 14px; }
.bars { display: flex; flex-direction: column; gap: 12px; }
.row { display: grid; grid-template-columns: 96px 1fr 44px; align-items: center; gap: 10px; font-size: 15px; }
.name { color: var(--heading); }
.track { position: relative; height: 14px; border-radius: 7px; background: var(--locked); overflow: hidden; }
.fill { position: absolute; inset: 0 auto 0 0; border-radius: 7px; transition: width 600ms var(--ease); }
.pct { text-align: right; color: var(--muted); }
.settings { background: var(--card); border: 2px solid var(--border); border-radius: 16px; overflow: hidden; }
.set { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 16px; min-height: 60px; }
.set + .set { border-top: 2px solid var(--border); }
.seg { display: flex; gap: 6px; }
.seg button { transition: background-color 160ms, border-color 160ms, color 160ms; border: 2px solid var(--border); background: var(--card); border-radius: 12px; padding: 6px 10px; cursor: pointer; font-weight: 800; }
.seg button.on { border-color: var(--brand); background: var(--brand-soft); color: var(--brand); }
.sw { appearance: none; width: 52px; height: 32px; border-radius: 16px; background: var(--locked); position: relative; cursor: pointer; transition: background-color 160ms; flex: none; }
.sw::after { content: ''; position: absolute; top: 4px; left: 4px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform 160ms var(--ease); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2); }
.sw:checked { background: var(--brand); }
.sw:checked::after { transform: translateX(20px); }
</style>
