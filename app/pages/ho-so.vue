<script setup lang="ts">
import { CHAPTERS, NODES } from '~/utils/course'
import { TACTIC_LABEL } from '~/utils/bkt.js'
import type { Badge } from '~/utils/badges'
import { levelInfo, titleOf, MILESTONES } from '~/utils/reward'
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
// Năng lực theo từng nhóm thủ đoạn (BKT, đề cương): P(L) và gợi ý nhóm cần luyện thêm.
const TACTIC_POOL = [2, 3, 4, 5, 6]
const mastery = computed(() => { void state.value.xp; return currentMastery() }) // xp đổi sau mỗi bài: tính lại khi quay về hồ sơ
const skills = computed(() => TACTIC_POOL.map(t => ({ t, name: TACTIC_LABEL[t as 1], L: mastery.value.L[t]!, n: mastery.value.n[t]! })))
const weakest = computed(() => [...skills.value].filter(k => k.L < bktParams().mastered).sort((a, b) => a.L - b.L)[0])
// Huy hiệu: tính từ dữ liệu trên máy (utils/badges.ts). Đạt rồi thì ghi vào state.badges để giữ lại.
// Huy hiệu chỉ trao khi đã đăng nhập: máy chủ trao (kèm KN) sau mỗi lượt chơi, lưu theo tài khoản.
const { user } = useAccount()
// Máy chủ tính (cần kho câu hỏi); tải lại sau mỗi lượt chơi (KN đổi).
const { data: badgeList } = useFetch<Badge[]>('/api/badges', { server: false, watch: [() => state.value.xp, user] })
const badges = computed(() => {
  const kept = new Set(state.value.badges)
  return (badgeList.value ?? []).map(b => ({ ...b, on: !!user.value && (b.on || kept.has(b.id)) }))
})
const login = () => document.getElementById('tai-khoan')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
// Level: thẻ level và đường mốc 1 → 50 (vẹt đứng ở level hiện tại).
const lvOn = computed(() => !expActive(state.value.exp))
const info = computed(() => levelInfo(state.value.xp))
const MAP = [1, ...MILESTONES]
const at = (l: number) => (l < 10 ? ((l - 1) / 9) * 20 : 20 + ((l - 10) / 40) * 80) // vị trí trên đường (%)
const open = ref<Badge | null>(null)
const TIER: Record<string, string> = { bronze: 'Đồng', silver: 'Bạc', gold: 'Vàng', legend: 'Huyền thoại' }
const barText = (b: { cur: number; need: number; pct?: boolean }) => b.pct ? `${Math.round(b.cur * 100)}% / ${Math.round(b.need * 100)}%` : `${Math.min(b.cur, b.need)} / ${b.need}`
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

    <section v-if="lvOn" class="lvcard">
      <div class="lvtop">
        <span class="lvbadge" @pointerdown="bump"><Icon name="badge" :size="72" /><b>{{ info.level }}</b></span>
        <div>
          <small>Level {{ info.level }}</small>
          <h2>{{ info.title }}</h2>
          <p>{{ info.max ? 'Đã đạt level tối đa' : `Còn ${info.toMile} level tới mốc ${info.mile}` }}</p>
        </div>
      </div>
      <span class="xpbar"><span class="fill" :style="{ width: (info.max ? 100 : (info.cur / info.need) * 100) + '%' }" /></span>
      <p class="xpline"><span><Icon name="bolt" :size="16" /><b>{{ state.xp }}</b> KN</span><span>{{ info.max ? 'Tối đa' : `Còn ${info.toNext} KN lên level ${info.level + 1}` }}</span></p>
      <div class="map" role="img" :aria-label="`Đường mốc level, đang ở level ${info.level}`">
        <span class="line"><span class="done" :style="{ width: at(info.level) + '%' }" /></span>
        <Vet class="me" :size="40" no-tap :style="{ left: at(info.level) + '%' }" />
        <span v-for="m in MAP" :key="m" class="stop" :class="{ passed: info.level >= m, next: m === info.mile && !info.max }" :style="{ left: at(m) + '%' }">
          <i><Icon :name="m === 50 ? 'crown' : m === 1 ? 'star' : 'badge'" :size="16" /></i>
          <b>{{ m }}</b>
          <small>{{ m === 50 ? 'Tối đa' : titleOf(m) }}</small>
        </span>
      </div>
    </section>
    <div class="mini stagger">
      <div class="tile" @click="bump" style="--i: 0; --c: #f97316"><b><Icon name="flame" />{{ streakNow }}</b><small>Ngày liên tiếp</small></div>
      <div class="tile" @click="bump" style="--i: 1; --c: var(--brand)"><b><Icon name="book" />{{ lessons }}/{{ totalLessons }}</b><small>Bài đã xong</small></div>
      <div class="tile" @click="bump" style="--i: 2; --c: var(--gold-ink)"><b><Icon name="trophy" />{{ Math.max(0, ...Object.values(state.best)) }}</b><small>Điểm cao nhất</small></div>
    </div>

    <h2>Năng lực nhận diện</h2>
    <p class="hint">Theo từng nhóm thủ đoạn. Thanh đầy là đã thành thạo.</p>
    <div class="bars">
      <div v-for="k in skills" :key="k.t" class="row skill" :class="{ weak: k.t === weakest?.t }">
        <span class="name">{{ k.name }}</span>
        <span class="track"><span class="fill" :style="{ width: Math.round(k.L * 100) + '%', background: k.L >= bktParams().mastered ? 'var(--green)' : k.t === weakest?.t ? 'var(--red)' : 'var(--brand)' }" /></span>
        <span class="pct">{{ k.n ? Math.round(k.L * 100) + '%' : '–' }}</span>
      </div>
    </div>
    <NuxtLink v-if="weakest" :to="{ path: '/choi', query: { 'che-do': 'thich-ung' } }" class="btn practice"><Icon name="bolt" :size="20" />Luyện nhóm yếu</NuxtLink>

    <h2>Huy hiệu</h2>
    <div class="badge-wrap" :class="{ locked: !user }">
    <div class="badges" :inert="!user">
      <button v-for="b in badges" :key="b.id" type="button" class="badge" :class="[b.tier, { on: b.on }]" :aria-label="`${b.name}${b.on ? ', đã đạt' : ''}`" @click="open = b"><span><Icon :name="b.icon" :size="24" /></span><small>{{ b.name }}</small></button>
    </div>
    <div v-if="!user" class="lockbox">
      <svg class="lk" viewBox="0 0 64 72" width="64" height="72" aria-hidden="true">
        <path class="shackle" d="M18 32V22a14 14 0 0 1 28 0v10" fill="none" stroke-width="7" stroke-linecap="round" />
        <rect class="lip" x="8" y="34" width="48" height="36" rx="11" />
        <rect class="body" x="8" y="30" width="48" height="36" rx="11" />
        <rect class="shine" x="14" y="35" width="20" height="5" rx="2.5" />
        <path class="hole" d="M32 42a5 5 0 0 1 3 9l1.6 7.5h-9.2L29 51a5 5 0 0 1 3-9z" />
      </svg>
      <b>Cần đăng nhập để nhận huy hiệu</b>
      <button class="btn small" @click="login">Đăng nhập / Đăng ký</button>
    </div>
    </div>
    <Transition name="sheet">
      <div v-if="open" class="sheet-bg" @click.self="open = null">
        <div class="sheet" role="dialog" :aria-label="open.name">
          <button class="x" aria-label="Đóng" @click="open = null"><Icon name="close" :size="22" /></button>
          <span class="big badge on" :class="open.tier"><span><Icon :name="open.icon" :size="40" /></span></span>
          <p class="tier" :class="open.tier">{{ TIER[open.tier] }}</p>
          <h3>{{ open.name }}</h3>
          <p class="how">{{ open.how }}</p>
          <div v-for="bar in open.bars" :key="bar.label" class="pbar">
            <span class="pl"><span>{{ bar.label }}</span><b>{{ barText(bar) }}</b></span>
            <span class="track"><span class="fill" :class="{ full: bar.cur >= bar.need }" :style="{ width: Math.min(100, (bar.cur / bar.need) * 100) + '%' }" /></span>
          </div>
          <p class="state" :class="{ ok: open.on }">{{ open.on ? 'Đã đạt' : 'Chưa đạt' }}</p>
        </div>
      </div>
    </Transition>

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
      <label v-if="state.profile && state.profile.age !== '<13'" class="set"><span>Góp dữ liệu nghiên cứu<small>Ẩn danh, chỉ câu trả lời trong game</small></span><input v-model="state.profile.consent" type="checkbox" class="sw"></label>
      <label v-if="user" class="set"><span>Viết tắt tên trên bảng xếp hạng<small>Ví dụ: N.A.Đ.</small></span><input v-model="s.shortName" type="checkbox" class="sw"></label>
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
.mini { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 14px; }
.mini .tile { padding: 10px 12px; }
.mini .tile b { font-size: calc(18px * var(--k)); }
.mini .tile small { font-size: calc(12px * var(--k)); }
.lvcard { background: var(--card); border: 2px solid var(--border); border-radius: 20px; box-shadow: 0 4px 0 var(--border); padding: 16px 16px 12px; }
.lvtop { display: flex; align-items: center; gap: 14px; }
.lvbadge { position: relative; display: grid; place-items: center; color: var(--gold); filter: drop-shadow(0 4px 0 var(--gold-lip, #c47a06)); cursor: pointer; }
.lvbadge b { position: absolute; padding-bottom: 6px; font-size: 26px; font-weight: 900; color: #6b3500; }
.lvtop small { color: var(--muted); font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; font-size: calc(12px * var(--k)); }
.lvtop h2 { margin: 0; font-size: calc(24px * var(--k)); }
.lvtop p { margin: 2px 0 0; color: var(--muted); font-weight: 700; font-size: calc(14px * var(--k)); }
.xpbar { position: relative; display: block; height: 14px; margin-top: 14px; border-radius: 99px; background: var(--border); overflow: hidden; }
.xpbar .fill { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, var(--gold), #ffd65c); transition: width 600ms var(--ease); }
.xpline { display: flex; justify-content: space-between; gap: 10px; margin: 6px 0 0; color: var(--muted); font-weight: 700; font-size: calc(13px * var(--k)); }
.xpline span:first-child { display: inline-flex; align-items: center; gap: 3px; color: var(--gold-ink); }
.map { position: relative; height: 92px; margin: 18px 14px 0; }
.map .line { position: absolute; left: 0; right: 0; top: 46px; height: 6px; border-radius: 99px; background: var(--border); }
.map .done { display: block; height: 100%; border-radius: 99px; background: var(--gold); transition: width 700ms var(--ease); }
.map .me { position: absolute; top: 0; translate: -50% 0; transition: left 700ms var(--ease); }
.stop { position: absolute; top: 37px; translate: -50% 0; display: flex; flex-direction: column; align-items: center; }
.stop i { width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; background: var(--card); border: 2px solid var(--border); color: var(--faint); }
.stop.passed i { background: var(--gold); border-color: var(--gold); color: #fff; }
.stop.next i { border-color: var(--gold); color: var(--gold-ink); animation: ping 1.6s ease-out infinite; }
@keyframes ping { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--gold) 60%, transparent); } 100% { box-shadow: 0 0 0 10px transparent; } }
.stop b { font-size: calc(13px * var(--k)); font-weight: 900; color: var(--heading); }
.stop small { font-size: 10px; font-weight: 800; color: var(--muted); white-space: nowrap; }
@media (max-width: 479px) { .stop small { display: none; } }
.tile { background: var(--card); box-shadow: 0 3px 0 var(--border); border: 2px solid var(--border); border-radius: 16px; padding: 12px 14px; display: flex; flex-direction: column; }
.tile b { display: inline-flex; align-items: center; gap: 6px; font-size: calc(21px * var(--k)); color: var(--c); }
.tile small { color: var(--muted); font-size: calc(14px * var(--k)); }
.hint { margin: -6px 0 12px; color: var(--muted); font-size: calc(14px * var(--k)); }
.row.skill { grid-template-columns: minmax(150px, 42%) 1fr 44px; }
.row.weak .name, .row.weak .pct { color: var(--red-ink); font-weight: 900; }
.practice { text-decoration: none; margin-top: 14px; display: flex; gap: 8px; align-items: center; justify-content: center; }
.badge-wrap { position: relative; }
.badge-wrap.locked .badges { filter: blur(2px) grayscale(1); opacity: 0.45; pointer-events: none; user-select: none; }
.lockbox { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; text-align: center; padding: 16px; border-radius: 20px; border: 2px dashed var(--border); background: color-mix(in srgb, var(--bg) 40%, transparent); }
.lk { overflow: visible; filter: drop-shadow(0 6px 10px rgba(1, 30, 45, 0.18)); animation: lk-sway 3.6s var(--ease) infinite; transform-origin: 50% 0; }
.lk .shackle { stroke: color-mix(in srgb, var(--brand) 55%, #8aa3b3); }
.lk .body { fill: var(--gold); } .lk .lip { fill: var(--gold-lip); }
.lk .shine { fill: #fff; opacity: 0.45; } .lk .hole { fill: var(--gold-lip); }
@keyframes lk-sway { 0%, 80%, 100% { transform: rotate(0); } 85% { transform: rotate(-6deg); } 90% { transform: rotate(5deg); } 95% { transform: rotate(-2deg); } }
@media (prefers-reduced-motion: reduce) { .lk { animation: none; } }
.lockbox b { color: var(--heading); font-size: calc(17px * var(--k)); }
.lockbox .btn { width: auto; padding: 0 22px; }
.badges { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 10px; }
.badge { --t: #aab8c0; --tl: #7f8f98; font: inherit; color: inherit; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; padding: 12px 6px; border-radius: 16px; border: 2px solid var(--border); background: var(--card); transition: transform 120ms var(--spring); }
.badge:active { transform: scale(0.96); }
.badge.bronze { --t: #c9814b; --tl: #9a5a2c; } .badge.silver { --t: #8fa6b6; --tl: #627a8b; } .badge.gold { --t: var(--gold); --tl: var(--gold-lip); } .badge.legend { --t: #8b5cf6; --tl: #5b34b8; }
.badge > span { width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; background: var(--locked); color: color-mix(in srgb, var(--t) 55%, var(--locked-ink)); border: 2px dashed color-mix(in srgb, var(--t) 50%, transparent); }
.badge:not(.on) small { opacity: 0.55; }
.badge.on { box-shadow: 0 4px 0 var(--border); }
.badge.on > span { background: var(--t); color: #fff; border: 0; box-shadow: 0 4px 0 var(--tl); }
.badge.legend.on > span { background: linear-gradient(135deg, #a78bfa, #6d28d9 60%, #f5a201); }
.badge small { font-size: calc(12px * var(--k)); font-weight: 800; line-height: 1.25; color: var(--muted); }
.sheet-bg { position: fixed; inset: 0; z-index: 60; background: rgba(1, 30, 45, 0.45); display: grid; place-items: end center; }
@media (min-width: 700px) { .sheet-bg { place-items: center; } }
.sheet { position: relative; width: min(100%, 440px); background: var(--card); border-radius: 24px 24px 0 0; padding: 28px 22px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; }
@media (min-width: 700px) { .sheet { border-radius: 24px; } }
.sheet .x { position: absolute; right: 12px; top: 12px; border: 0; background: none; color: var(--muted); cursor: pointer; padding: 6px; }
.sheet .big { border: 0; padding: 0; background: none; cursor: default; }
.sheet .big > span { width: 84px; height: 84px; }
.tier { margin: 6px 0 0; font-size: 12px; font-weight: 900; letter-spacing: 1.5px; text-transform: uppercase; color: var(--tl, var(--muted)); }
.tier.bronze { color: #9a5a2c; } .tier.silver { color: #627a8b; } .tier.gold { color: var(--gold-ink, #8a5a00); } .tier.legend { color: #6d28d9; }
.sheet h3 { margin: 0; font-size: calc(22px * var(--k)); color: var(--heading); }
.how { margin: 2px 0 10px; color: var(--muted); line-height: 1.5; }
.pbar { width: 100%; display: grid; gap: 4px; margin-top: 8px; text-align: left; }
.pl { display: flex; justify-content: space-between; font-size: calc(14px * var(--k)); font-weight: 700; }
.pl b { font-variant-numeric: tabular-nums; }
.pbar .track { height: 12px; border-radius: 999px; background: var(--border); overflow: hidden; }
.pbar .fill { display: block; height: 100%; border-radius: inherit; background: var(--brand); transition: width 500ms var(--ease); }
.pbar .fill.full { background: var(--green); }
.state { margin: 14px 0 0; font-weight: 900; color: var(--muted); }
.state.ok { color: var(--green-ink); }
.sheet-enter-active, .sheet-leave-active { transition: opacity 200ms; }
.sheet-enter-active .sheet, .sheet-leave-active .sheet { transition: transform 320ms var(--ease); }
.sheet-enter-from, .sheet-leave-to { opacity: 0; }
.sheet-enter-from .sheet, .sheet-leave-to .sheet { transform: translateY(40px); }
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
