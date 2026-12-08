<script setup lang="ts">
import { CHAPTERS, totalLessons as lessonsIn } from '~/utils/course'
import { TACTIC_LABEL } from '~/utils/bkt.js'
import type { Badge } from '~/utils/badges'
import { levelInfo, titleOf, MILESTONES } from '~/utils/reward'
const { state, streakNow } = useStore()
const { speak } = useSound()
const s = state.value.settings

const lessons = computed(() => Object.keys(state.value.done).length)
const totalLessons = computed(() => lessonsIn(state.value.cv))
// Độ chính xác theo chương, lấy từ nhật ký quyết định trên máy.
const byChapter = computed(() => CHAPTERS.map(c => {
  const ev = state.value.events.filter(e => e.chapter === c.n)
  return { ...c, n: c.n, count: ev.length, acc: ev.length ? Math.round(100 * ev.filter(e => e.correct).length / ev.length) : null }
}))
// Năng lực theo từng nhóm thủ đoạn (BKT, đề cương): P(L) và gợi ý nhóm cần luyện thêm.
const TACTIC_POOL = [2, 3, 4, 5, 6]
const mastery = computed(() => { void state.value.xp; return currentMastery() }) // xp đổi sau mỗi bài: tính lại khi quay về hồ sơ
const skills = computed(() => TACTIC_POOL.map(t => ({ t, name: TACTIC_LABEL[t as 1], L: mastery.value.L[t]!, n: mastery.value.n[t]! })))
// Chỉ xét nhóm đã có dữ liệu: nhóm chưa gặp câu nào thì L là xác suất ban đầu của mô hình, không phải năng lực thật.
const weakest = computed(() => [...skills.value].filter(k => k.n > 0 && k.L < bktParams().mastered).sort((a, b) => a.L - b.L)[0])
const TACTIC_ICON: Record<number, string> = { 2: 'verified', 3: 'wallet', 4: 'heart', 5: 'lock', 6: 'attach' }
const MASTER = computed(() => bktParams().mastered)
const skillState = (k: { t: number; L: number; n: number }) => !k.n ? 'none' : k.L >= MASTER.value ? 'ok' : k.t === weakest.value?.t ? 'weak' : 'go'
const SKILL_TAG = { none: 'Chưa gặp', ok: 'Thành thạo', weak: 'Nên luyện', go: 'Đang luyện' } as const
const lvTier = (l: number) => (l >= 50 ? 'legend' : l >= 30 ? 'gold' : l >= 10 ? 'silver' : 'bronze') as const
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
const roomy = useMedia('(min-width: 700px)') // điện thoại: bong bóng chào đè lên thẻ nội dung nên không hiện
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

    <section class="lvcard">
      <div class="lvtop">
        <span class="lvbadge" @pointerdown="bump"><BadgeArt :id="`lv${info.level}`" :tier="lvTier(info.level)" :on="true" :size="92" /></span>
        <div class="lvtext">
          <small>Level {{ info.level }}</small>
          <h2>{{ info.title }}</h2>
          <p>{{ info.max ? 'Đã đạt level tối đa' : `Còn ${info.toMile} level tới mốc ${info.mile}` }}</p>
        </div>
      </div>
      <span class="xpbar" role="progressbar" :aria-valuenow="info.cur" :aria-valuemax="info.need" :aria-label="`Kinh nghiệm level ${info.level}`"><span class="fill" :style="{ width: Math.max(4, info.max ? 100 : (info.cur / info.need) * 100) + '%' }"><i /></span></span>
      <p class="xpline"><span class="xpchip"><Icon name="bolt" :size="15" /><b>{{ state.xp }}</b> KN</span><span>{{ info.max ? 'Tối đa' : `Còn ${info.toNext} KN lên level ${info.level + 1}` }}</span></p>
      <div class="map" role="img" :aria-label="`Đường mốc level, đang ở level ${info.level}`">
        <span class="line"><span class="done" :style="{ width: at(info.level) + '%' }" /></span>
        <Vet class="me" :size="40" no-tap :style="{ left: at(info.level) + '%' }" />
        <span v-for="m in MAP" :key="m" class="stop" :class="{ passed: info.level >= m, next: m === info.mile && !info.max }" :style="{ left: at(m) + '%' }">
          <i v-if="m === 1"><Icon name="star" :size="15" /></i>
          <BadgeArt v-else class="medal" :class="{ dim: info.level < m }" :id="`lv${m}`" :tier="lvTier(m)" :on="true" :size="40" />
          <b>{{ m }}</b>
          <small>{{ m === 50 ? 'Tối đa' : titleOf(m) }}</small>
        </span>
      </div>
    </section>
    <div class="mini stagger">
      <div class="tile fire" :class="{ lit: streakNow > 0 }" @click="bump" style="--i: 0"><span class="tico"><Icon name="flame" :size="20" /></span><b>{{ streakNow }}</b><small>Ngày liên tiếp</small></div>
      <div class="tile book" @click="bump" style="--i: 1"><span class="tico"><Icon name="book" :size="20" /></span><b>{{ lessons }}<span>/{{ totalLessons }}</span></b><small>Bài đã xong</small></div>
      <div class="tile cup" @click="bump" style="--i: 2"><span class="tico"><Icon name="trophy" :size="20" /></span><b>{{ Math.max(0, ...Object.values(state.best)) }}</b><small>Điểm cao nhất</small></div>
    </div>

    <h2>Năng lực nhận diện</h2>
    <p class="hint">Theo từng nhóm thủ đoạn. Vượt vạch là đã thành thạo.</p>
    <div class="skills stagger">
      <div v-for="(k, i) in skills" :key="k.t" class="sk" :class="skillState(k)" :style="{ '--i': i }">
        <span class="sico"><Icon :name="TACTIC_ICON[k.t] ?? 'shield'" :size="20" /></span>
        <div class="smain">
          <div class="shead"><span class="sname">{{ k.name }}</span><span class="stag">{{ SKILL_TAG[skillState(k)] }}</span></div>
          <span class="meter" role="img" :aria-label="`${k.name}: ${k.n ? Math.round(k.L * 100) + '%' : 'chưa có dữ liệu'}`">
            <span v-if="k.n && k.L > 0" class="mfill" :style="{ width: Math.max(4, Math.round(k.L * 100)) + '%' }" />
            <i class="goal" :style="{ left: MASTER * 100 + '%' }" />
          </span>
        </div>
        <b class="spct">{{ k.n ? Math.round(k.L * 100) + '%' : '—' }}</b>
      </div>
    </div>
    <NuxtLink v-if="weakest || skills.some(k => !k.n)" :to="{ path: '/choi', query: { 'che-do': 'thich-ung' } }" class="btn practice"><Icon name="bolt" :size="20" />Luyện nhóm yếu</NuxtLink>

    <h2>Huy hiệu</h2>
    <div class="badge-wrap" :class="{ locked: !user }">
    <div class="badges" :inert="!user">
      <button v-for="b in badges" :key="b.id" type="button" class="badge" :class="[b.tier, { on: b.on }]" :aria-label="`${b.name}${b.on ? ', đã đạt' : ''}`" @click="open = b"><BadgeArt :id="b.id" :tier="b.tier" :on="b.on" :size="68" /><small>{{ b.name }}</small></button>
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
          <BadgeArt class="big-art" :id="open.id" :tier="open.tier" :on="open.on" :size="136" />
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
    <Transition name="vetpop"><VetSay v-if="hi && roomy" class="vet-pop" :text="HI" mood="wave" /></Transition>
  </div>
</template>

<style scoped>
.page { max-width: 640px; margin: 0 auto; padding: max(20px, env(safe-area-inset-top)) 16px calc(96px + env(safe-area-inset-bottom)); }
.head { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
.head h1 { font-size: calc(26px * var(--k)); }
.head p { margin: 4px 0 0; color: var(--muted); font-weight: 600; font-size: calc(14px * var(--k)); }
h2 { font-size: calc(20px * var(--k)); margin: 26px 0 12px; }
.lvcard { position: relative; overflow: hidden; color: #fff; border-radius: 26px; padding: 18px 18px 14px;
  background: radial-gradient(120% 90% at 100% 0%, color-mix(in srgb, var(--brand) 70%, #5fd0ff) 0%, transparent 55%), linear-gradient(160deg, var(--brand) 0%, color-mix(in srgb, var(--brand) 80%, #021623) 100%);
  box-shadow: 0 5px 0 color-mix(in srgb, var(--brand) 60%, #000), 0 20px 34px -22px color-mix(in srgb, var(--brand) 80%, #000); }
.lvcard::before { content: ''; position: absolute; right: -60px; top: -70px; width: 220px; height: 220px; border-radius: 50%; background: radial-gradient(circle, rgba(255, 255, 255, 0.16), transparent 70%); pointer-events: none; }
.lvtop { position: relative; display: flex; align-items: center; gap: 14px; }
.lvbadge { flex: none; margin: -6px -2px -10px -6px; cursor: pointer; filter: drop-shadow(0 8px 12px rgba(0, 0, 0, 0.28)); }
.lvtext small { color: #fff; opacity: 0.9; font-weight: 900; text-transform: uppercase; letter-spacing: 1.2px; font-size: calc(12px * var(--k)); }
.lvtext h2 { margin: 0; color: #fff; font-size: calc(28px * var(--k)); line-height: 1.1; }
.lvtext p { margin: 4px 0 0; color: #fff; font-weight: 700; font-size: calc(14px * var(--k)); }
/* thanh KN: rãnh lõm, phần đầy vàng có vệt sáng trên và ánh sáng lướt qua */
.xpbar { position: relative; display: block; height: 18px; margin-top: 18px; border-radius: 99px; background: rgba(0, 0, 0, 0.22); box-shadow: inset 0 2px 3px rgba(0, 0, 0, 0.25); overflow: hidden; }
.xpbar .fill { position: relative; display: block; height: 100%; border-radius: 99px; overflow: hidden; background: linear-gradient(180deg, #ffe37a, #f5a201); box-shadow: inset 0 -3px 0 rgba(160, 90, 0, 0.35); transition: width 700ms var(--spring); }
.xpbar .fill::before { content: ''; position: absolute; left: 8px; right: 8px; top: 4px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.55); }
.xpbar .fill i { position: absolute; inset: 0; background: linear-gradient(100deg, transparent 30%, rgba(255, 255, 255, 0.6) 48%, transparent 66%); transform: translateX(-100%); animation: xpshine 3.2s ease-in-out 1s infinite; }
@keyframes xpshine { 0%, 55% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
.xpline { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin: 8px 0 0; color: #fff; font-weight: 700; font-size: calc(13px * var(--k)); }
.xpchip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px 3px 7px; border-radius: 99px; background: rgba(0, 0, 0, 0.22); color: #ffe37a; }
.xpchip b { color: #fff; font-size: calc(15px * var(--k)); }
/* đường mốc trên một khay sáng lõm vào thẻ */
/* mốc đặt theo % của .map (không đệm), khay sáng là lớp ::before tràn ra hai bên nên mốc 1 và 50 không bị cắt */
.map { position: relative; height: 112px; margin: 14px 26px 0; }
.map::before { content: ''; position: absolute; inset: 0 -24px; border-radius: 18px; background: rgba(255, 255, 255, 0.1); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12); }
.map .line { position: absolute; left: 0; right: 0; top: 58px; height: 6px; border-radius: 99px; background: rgba(0, 0, 0, 0.25); }
.map .done { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #ffd25c, #ffb703); box-shadow: 0 0 10px rgba(255, 210, 92, 0.6); transition: width 700ms var(--ease); }
.map .me { position: absolute; top: 4px; translate: -50% 0; transition: left 700ms var(--ease); filter: drop-shadow(0 3px 4px rgba(0, 0, 0, 0.3)); }
.stop { position: absolute; top: 42px; translate: -50% 0; display: flex; flex-direction: column; align-items: center; }
.stop .medal { margin: -9px 0 -6px; }
.stop .medal.dim { filter: grayscale(0.85) brightness(1.15); opacity: 0.55; } /* chưa tới: mờ, không ổ khoá (nhỏ quá thì ổ khoá chỉ thành vết rối) */
.stop i { width: 26px; height: 26px; margin: 2px 0 4px; border-radius: 50%; display: grid; place-items: center; background: linear-gradient(180deg, #ffe37a, #f5a201); color: #fff; box-shadow: 0 2px 0 rgba(160, 90, 0, 0.5); }
.stop.next .medal { animation: ping 1.8s ease-in-out infinite; }
@keyframes ping { 50% { transform: scale(1.12); } }
.stop b { font-size: calc(13px * var(--k)); font-weight: 900; color: #fff; }
.stop small { font-size: 10px; font-weight: 800; color: #fff; opacity: 0.85; white-space: nowrap; }
.stop:not(.passed) b { opacity: 0.75; }
@media (max-width: 479px) { .stop small { display: none; } .map { height: 98px; margin-inline: 22px; } .map::before { inset: 0 -18px; } }
/* ba ô thống kê: đĩa biểu tượng màu chuyển, số to, nền ánh màu riêng */
.mini { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 14px; }
.tile { --c1: #ffb057; --c2: #f0590e; --ink: #c2410c; position: relative; overflow: hidden; display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto auto; column-gap: 10px; align-items: center; padding: 12px; border-radius: 18px; cursor: pointer;
  border: 2px solid color-mix(in srgb, var(--c2) 20%, var(--border)); box-shadow: 0 4px 0 color-mix(in srgb, var(--c2) 20%, var(--border));
  background: radial-gradient(120% 100% at 0% 0%, color-mix(in srgb, var(--c1) 16%, var(--card)), var(--card) 60%); transition: transform 120ms var(--ease); }
.tile:active { transform: translateY(3px); }
.tico { grid-row: span 2; width: 40px; height: 40px; display: grid; place-items: center; border-radius: 13px; color: #fff; background: radial-gradient(circle at 30% 25%, var(--c1), var(--c2) 75%); box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.15), inset 0 2px 0 rgba(255, 255, 255, 0.35), 0 3px 8px -3px var(--c2); }
.tile b { font-size: calc(22px * var(--k)); font-weight: 900; line-height: 1.1; color: var(--ink); font-variant-numeric: tabular-nums; }
.tile b span { font-size: 0.62em; color: var(--muted); }
.tile small { color: var(--muted); font-weight: 700; font-size: calc(12px * var(--k)); line-height: 1.25; }
.tile.book { --c1: #4fb7e6; --c2: var(--brand); --ink: var(--brand); }
/* nền tối: chữ xanh thương hiệu chìm, dùng bản sáng */
@media (prefers-color-scheme: dark) { :root:not([data-mode='light']) .tile.book { --ink: color-mix(in srgb, var(--brand) 45%, #fff); } :root:not([data-mode='light']) .tile.fire.lit { --ink: #ffa14a; } }
:root[data-mode='dark'] .tile.book { --ink: color-mix(in srgb, var(--brand) 45%, #fff); }
:root[data-mode='dark'] .tile.fire.lit { --ink: #ffa14a; }
.tile.cup { --c1: #ffe27a; --c2: #e99a00; --ink: var(--gold-ink); }
.tile.fire:not(.lit) { --c1: #d7e0e6; --c2: #a9b7c1; --ink: var(--faint); }
.tile.fire.lit .tico .icon { animation: tflick 1.4s ease-in-out infinite; transform-origin: 50% 90%; }
@keyframes tflick { 50% { transform: scale(1.06, 1.14) rotate(-3deg); } }
@media (max-width: 420px) { .tile { grid-template-columns: 1fr; text-align: center; justify-items: center; row-gap: 4px; } .tico { grid-row: auto; } }
.hint { margin: -6px 0 12px; color: var(--muted); font-size: calc(14px * var(--k)); }
/* năng lực: mỗi nhóm một thẻ, vạch đứt là ngưỡng thành thạo */
.skills { display: flex; flex-direction: column; gap: 10px; }
.sk { --c: var(--brand); display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 18px; background: var(--card); border: 2px solid var(--border); box-shadow: 0 3px 0 var(--border); }
.sk { --ink: var(--brand); }
.sk.ok { --c: var(--green); --ink: var(--green-ink); } .sk.weak { --c: var(--red); --ink: var(--red-ink); border-color: color-mix(in srgb, var(--red) 40%, var(--border)); } .sk.none { --c: var(--faint); --ink: var(--muted); }
.sico { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 12px; color: #fff; background: radial-gradient(circle at 30% 25%, color-mix(in srgb, var(--c) 60%, #fff), var(--c) 75%); box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.15); }
.sk.none .sico { background: var(--surface); color: var(--faint); box-shadow: none; }
.smain { min-width: 0; display: flex; flex-direction: column; gap: 7px; }
.shead { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.sname { color: var(--heading); font-weight: 800; font-size: calc(15px * var(--k)); line-height: 1.3; }
.stag { flex: none; padding: 2px 9px; border-radius: 99px; font-size: calc(11px * var(--k)); font-weight: 900; color: var(--ink); background: color-mix(in srgb, var(--c) 14%, var(--card)); }
.sk.none .stag { color: var(--muted); background: var(--surface); }
.meter { position: relative; height: 12px; border-radius: 99px; background: var(--locked); box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.08); }
.sk.none .meter { background: repeating-linear-gradient(90deg, var(--locked) 0 8px, transparent 8px 12px); }
.mfill { position: absolute; inset: 0 auto 0 0; border-radius: 99px; background: linear-gradient(180deg, color-mix(in srgb, var(--c) 70%, #fff), var(--c)); box-shadow: inset 0 -2px 0 rgba(0, 0, 0, 0.12); transition: width 700ms var(--spring); }
.goal { position: absolute; top: -4px; bottom: -4px; width: 3px; margin-left: -1.5px; border-radius: 2px; background: var(--green); opacity: 0.8; }
.spct { min-width: 46px; text-align: right; color: var(--ink); font-size: calc(18px * var(--k)); font-weight: 900; font-variant-numeric: tabular-nums; }
.sk.none .spct { color: var(--faint); }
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
.badge:not(.on) small { opacity: 0.55; }
.badge.on { box-shadow: 0 4px 0 var(--border); }
.badge.on { background: radial-gradient(90% 70% at 50% 30%, color-mix(in srgb, var(--t) 16%, var(--card)), var(--card) 75%); border-color: color-mix(in srgb, var(--t) 45%, var(--border)); }
.big-art { margin: -8px auto 0; filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.18)); animation: art-in 520ms var(--spring) both; }
@keyframes art-in { from { transform: scale(0.7) rotate(-8deg); opacity: 0; } }
.badge small { font-size: calc(12px * var(--k)); font-weight: 800; line-height: 1.25; color: var(--muted); }
.sheet-bg { position: fixed; inset: 0; z-index: 60; background: rgba(1, 30, 45, 0.45); display: grid; place-items: end center; }
@media (min-width: 700px) { .sheet-bg { place-items: center; } }
.sheet { position: relative; width: min(100%, 440px); background: var(--card); border-radius: 24px 24px 0 0; padding: 28px 22px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; }
@media (min-width: 700px) { .sheet { border-radius: 24px; } }
.sheet .x { position: absolute; right: 12px; top: 12px; border: 0; background: none; color: var(--muted); cursor: pointer; padding: 6px; }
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
