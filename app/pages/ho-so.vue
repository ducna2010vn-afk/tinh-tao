<script setup lang="ts">
import { NuxtLink } from '#components'
import { CHAPTERS, totalLessons as lessonsIn } from '~/utils/course'
import { TACTIC_LABEL } from '~/utils/bkt.js'
import type { Badge } from '~/utils/badges'
import { levelInfo, titleOf, MILESTONES } from '~/utils/reward'
const { state, streakNow } = useStore()
const { speak } = useSound()
const s = computed(() => state.value.settings)

const lessons = computed(() => Object.keys(state.value.done).length)
const totalLessons = computed(() => lessonsIn(state.value.cv))
const byChapter = computed(() => CHAPTERS.map(c => {
  const ev = state.value.events.filter(e => e.chapter === c.n)
  return { ...c, n: c.n, count: ev.length, acc: ev.length ? Math.round(100 * ev.filter(e => e.correct).length / ev.length) : null }
}))
const TACTIC_POOL = [2, 3, 4, 5, 6]
const mastery = computed(() => { void state.value.xp; return currentMastery() })
const skills = computed(() => TACTIC_POOL.map(t => ({ t, name: TACTIC_LABEL[t as 1], L: mastery.value.L[t]!, n: mastery.value.n[t]! })))
const weakest = computed(() => [...skills.value].filter(k => k.n > 0 && k.L < bktParams().mastered).sort((a, b) => a.L - b.L)[0])
const MASTER = computed(() => bktParams().mastered)
const skillState = (k: { t: number; L: number; n: number }) => !k.n ? 'none' : k.L >= MASTER.value ? 'ok' : k.t === weakest.value?.t ? 'weak' : 'go'
const SKILL_TAG = { none: 'Chưa gặp', ok: 'Thành thạo', weak: 'Nên luyện', go: 'Đang luyện' } as const
const { user } = useAccount()
const { data: badgeList } = useFetch<Badge[]>('/api/badges', { server: false, watch: [() => state.value.xp, user] })
const badges = computed(() => {
  const kept = new Set(state.value.badges)
  return (badgeList.value ?? []).map(b => ({ ...b, on: !!user.value && (b.on || kept.has(b.id)) }))
})
const login = () => document.getElementById('tai-khoan')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
const info = computed(() => levelInfo(state.value.xp))
const MAP = [1, ...MILESTONES]
const at = (l: number) => (l < 10 ? ((l - 1) / 9) * 20 : 20 + ((l - 10) / 40) * 80)
const open = ref<Badge | null>(null)
const TIER: Record<string, string> = { bronze: 'Đồng', silver: 'Bạc', gold: 'Vàng', legend: 'Huyền thoại' }
const barText = (b: { cur: number; need: number; pct?: boolean }) => b.pct ? `${Math.round(b.cur * 100)}% / ${Math.round(b.need * 100)}%` : `${Math.min(b.cur, b.need)} / ${b.need}`
const modes = [{ v: 'auto', t: 'Theo máy' }, { v: 'light', t: 'Sáng' }, { v: 'dark', t: 'Tối' }] as const
const sizes = [{ v: 'md', t: 'Vừa' }, { v: 'lg', t: 'To' }, { v: 'xl', t: 'Rất to' }] as const
// màu khớp --brand trong main.css
const themes = [
  { v: 'bien', t: 'Biển', c: '#1a6bee' },
  { v: 'ngoc', t: 'Ngọc bích', c: '#00806f' },
  { v: 'rung', t: 'Rừng', c: '#2f7d12' },
  { v: 'sanho', t: 'San hô', c: '#cf3b7b' },
]
const roomy = useMedia('(min-width: 700px) and (min-height: 600px)')
</script>

<template>
  <div class="page">
    <PageHead title="Hồ sơ" :size="80" hi="Bạn đang tiến bộ đấy!">Mã người chơi: <span data-no-tr>{{ state.player }}</span></PageHead>

    <AccountCard />

    <section class="lvcard">
      <div class="lvtop">
        <span class="lvbadge" @pointerdown="bump"><BadgeArt :id="`lv${info.level}`" :on="true" :size="roomy ? 128 : 100" /></span>
        <div class="lvtext">
          <small>Level {{ info.level }}</small>
          <h2>{{ info.title }}</h2>
          <p>{{ info.max ? 'Đã đạt level tối đa' : `Còn ${info.toMile} level tới mốc ${info.mile}` }}</p>
        </div>
      </div>
      <span class="xpbar" role="progressbar" :aria-valuenow="info.cur" :aria-valuemax="info.need" :aria-label="`Kinh nghiệm level ${info.level}`"><span class="fill" :style="{ width: Math.max(4, info.max ? 100 : (info.cur / info.need) * 100) + '%' }" /></span>
      <p class="xpline"><span class="xpchip"><Icon name="bolt" :size="18" /><b>{{ state.xp }}</b> KN</span><span>{{ info.max ? 'Tối đa' : `Còn ${info.toNext} KN lên level ${info.level + 1}` }}</span></p>
      <div class="map" role="img" :aria-label="`Đường mốc level, đang ở level ${info.level}`">
        <span class="line"><span class="done" :style="{ width: at(info.level) + '%' }" /></span>
        <Vet class="me" :size="roomy ? 56 : 44" no-tap :style="{ left: at(info.level) + '%', '--p': at(info.level) / 100 }" />
        <span v-for="m in MAP" :key="m" class="stop" :class="{ passed: info.level >= m, next: m === info.mile && !info.max }" :style="{ left: at(m) + '%', '--p': at(m) / 100 }">
          <i v-if="m === 1"><Icon name="star" :size="18" /></i>
          <BadgeArt v-else class="medal" :class="{ dim: info.level < m }" :id="`lv${m}`" :on="true" :size="roomy ? 52 : 42" />
          <b>{{ m }}</b>
          <small>{{ m === 50 ? 'Tối đa' : titleOf(m) }}</small>
        </span>
      </div>
    </section>
    <div class="mini stagger">
      <div class="tile fire" :class="{ lit: streakNow > 0 }" style="--i: 0"><Art class="tico" :name="streakNow ? 'flame' : 'flameoff'" :size="roomy ? 64 : 52" /><b>{{ streakNow }}</b><small>Ngày liên tiếp</small></div>
      <div class="tile book" style="--i: 1"><Art class="tico" name="nv-bai3" :size="roomy ? 64 : 52" /><b>{{ lessons }}<span>/{{ totalLessons }}</span></b><small>Bài đã xong</small></div>
      <div class="tile cup" style="--i: 2"><Art class="tico" name="cup" :size="roomy ? 64 : 52" /><b>{{ Math.max(0, ...Object.values(state.best)) }}</b><small>Điểm cao nhất</small></div>
    </div>

    <h2>Năng lực nhận diện</h2>
    <p class="hint">Theo từng nhóm thủ đoạn. Vượt vạch là đã thành thạo.</p>
    <div class="skills stagger">
      <div v-for="(k, i) in skills" :key="k.t" class="sk" :class="skillState(k)" :style="{ '--i': i }">
        <Art class="sico" :name="`td-${k.t}`" :size="roomy ? 72 : 56" />
        <div class="smain">
          <div class="shead"><span class="sname">{{ k.name }}</span><span class="stag">{{ SKILL_TAG[skillState(k)] }}</span></div>
          <span class="meter" role="img" :aria-label="`${k.name}: ${k.n ? Math.round(k.L * 100) + '%' : 'chưa có dữ liệu'}`">
            <span v-if="k.n && k.L > 0" class="mfill" :style="{ width: Math.max(4, Math.round(k.L * 100)) + '%' }" />
            <i class="goal" :style="{ left: MASTER * 100 + '%' }" />
          </span>
          <b class="spct">{{ k.n ? Math.round(k.L * 100) + '%' : '—' }}</b>
        </div>
      </div>
    </div>
    <NuxtLink v-if="weakest || skills.some(k => !k.n)" :to="{ path: '/choi', query: { 'che-do': 'thich-ung' } }" class="btn practice"><Icon name="bolt" :size="22" />Luyện nhóm yếu</NuxtLink>

    <h2>Huy hiệu</h2>
    <div class="badge-wrap" :class="{ locked: !user }">
    <div class="badges" :inert="!user">
      <button v-for="b in badges" :key="b.id" type="button" class="card badge" :class="[b.tier, { got: b.on }]" :aria-label="`${b.name}${b.on ? ', đã đạt' : ''}`" @click="open = b"><BadgeArt :id="b.id" :on="b.on" :size="roomy ? 96 : 84" /><small>{{ b.name }}</small></button>
    </div>
    <div v-if="!user" class="lockbox">
      <Art class="lk" name="khoa" :size="92" />
      <b>Cần đăng nhập để nhận huy hiệu</b>
      <button class="btn" @click="login">Đăng nhập / Đăng ký</button>
    </div>
    </div>
    <Transition name="pop">
      <Pop v-if="open" :label="open.name" :tone="open.on ? 'vang' : 'tim'" :mood="open.on ? 'cheer' : 'determined'" @close="open = null">
        <template #art><BadgeArt :id="open.id" :on="open.on" :size="164" /></template>
        <p class="tier" :class="open.tier">{{ TIER[open.tier] }}<span :class="{ ok: open.on }">{{ open.on ? 'Đã đạt' : 'Chưa đạt' }}</span></p>
        <h2>{{ open.name }}</h2>
        <p>{{ open.how }}</p>
        <div v-for="bar in open.bars" :key="bar.label" class="pbar">
          <span class="pl"><span>{{ bar.label }}</span><b>{{ barText(bar) }}</b></span>
          <span class="track"><span class="fill" :class="{ full: bar.cur >= bar.need }" :style="{ width: Math.min(100, (bar.cur / bar.need) * 100) + '%' }" /></span>
        </div>
        <button class="btn" @click="open = null">Đóng</button>
      </Pop>
    </Transition>

    <h2>Độ chính xác theo chủ đề</h2>
    <div class="bars">
      <div v-for="c in byChapter" :key="c.n" class="row">
        <span class="name">{{ c.title }}</span>
        <span class="pct">{{ c.acc == null ? '–' : c.acc + '%' }}</span>
        <span class="track"><span class="fill" :style="{ width: (c.acc ?? 0) + '%', background: c.color }" /></span>
      </div>
    </div>

    <component :is="s.sus?.done ? 'div' : NuxtLink" :to="s.sus?.done ? undefined : '/khao-sat'" class="sus" :class="s.sus?.done ? 'done' : 'card'">
      <img src="/art/thuong/pop-khao-sat.webp" alt="" class="susart">
      <span><b>{{ s.sus?.done ? 'Đã làm khảo sát trải nghiệm' : 'Khảo sát trải nghiệm' }}</b><small>{{ s.sus?.done ? 'Cảm ơn bạn đã góp ý!' : '10 câu, khoảng 2 phút' }}</small></span>
    <Icon v-if="!s.sus?.done" name="chev" :size="24" class="go" />
    </component>

    <h2>Cài đặt</h2>
    <div class="themes stagger">
      <button v-for="(o, i) in themes" :key="o.v" class="card theme" :aria-pressed="(s.theme ?? 'bien') === o.v" :class="{ on: (s.theme ?? 'bien') === o.v }" :style="{ '--i': i }" @click="s.theme = o.v">
        <i class="dot" :style="{ background: o.c }"><Icon v-if="(s.theme ?? 'bien') === o.v" name="check" :size="20" /></i>{{ o.t }}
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
  </div>
</template>

<style scoped>
h2 { font-size: calc(24px * var(--k)); margin: 34px 0 14px; }
.lvcard { color: #fff; border-radius: 28px; padding: 18px 18px 16px; background: var(--brand); box-shadow: var(--float); }
.lvtop { display: flex; align-items: center; gap: 14px; }
.lvbadge { flex: none; margin: -4px 0 -6px -4px; }
.lvtext small { font-weight: 800; font-size: calc(17px * var(--k)); }
.lvtext h2 { margin: 0; color: #fff; font-size: calc(30px * var(--k)); line-height: 1.1; }
.lvtext p { margin: 4px 0 0; font-weight: 700; font-size: calc(17px * var(--k)); line-height: 1.35; }
.xpbar { display: block; height: 20px; margin-top: 16px; border-radius: 99px; background: var(--brand-lip); overflow: hidden; }
.xpbar .fill { position: static; display: block; height: 100%; border-radius: 99px; background: var(--gold); transition: width 700ms var(--spring); }
.xpline { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 4px 12px; margin: 10px 0 0; font-weight: 700; font-size: calc(17px * var(--k)); }
.xpchip { display: inline-flex; align-items: center; gap: 4px; }
.xpchip .icon { color: var(--gold); }
.xpchip b { font-size: calc(19px * var(--k)); }
/* đường mốc: --at là tâm vạch, huy hiệu đứng giữa vạch */
.map { position: relative; height: calc(104px + 22px * var(--k)); margin: 16px 0 0; padding: 0 26px; border-radius: 20px; background: var(--brand-lip); }
.map > * { left: 0; }
.map .line { position: absolute; left: 26px; right: 26px; top: 71px; height: 8px; border-radius: 99px; background: color-mix(in srgb, var(--brand) 60%, #fff); }
.map .done { display: block; height: 100%; border-radius: 99px; background: var(--gold); transition: width 700ms var(--ease); }
.map .me, .stop { margin-left: calc(26px - 52px * var(--p)); }
.map .me { position: absolute; top: 5px; translate: -50% 0; z-index: 1; transition: left 700ms var(--ease); }
.stop { position: absolute; top: 54px; translate: -50% 0; display: flex; flex-direction: column; align-items: center; }
.stop .medal.dim { filter: grayscale(1) brightness(0.8); }
.stop i { width: 30px; height: 30px; margin: 6px 0; border-radius: 50%; display: grid; place-items: center; background: var(--gold); color: #4a3000; }
.stop.next .medal { animation: ping 1.8s ease-in-out infinite; }
@keyframes ping { 50% { transform: scale(1.12); } }
.stop b { font-size: calc(17px * var(--k)); font-weight: 900; line-height: 1.3; }
.stop small { display: none; }
.mini { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 16px; }
.tile { --ink: var(--flame-ink); display: grid; justify-items: center; align-content: start; gap: 4px; padding: 14px 6px; border-radius: 22px; text-align: center; background: var(--card); box-shadow: var(--float); }
.tile b { font-size: calc(28px * var(--k)); font-weight: 900; line-height: 1.1; color: var(--ink); font-variant-numeric: tabular-nums; }
.tile b span { font-size: 0.62em; color: var(--muted); }
.tile small { color: var(--muted); font-weight: 700; font-size: calc(16px * var(--k)); line-height: 1.25; }
.tile.book { --ink: var(--brand-ink); } .tile.cup { --ink: var(--gold-ink); } .tile.fire:not(.lit) { --ink: var(--muted); }
.tile.fire.lit .tico { animation: tflick 1.4s ease-in-out infinite; transform-origin: 50% 90%; }
@keyframes tflick { 50% { transform: scale(1.06, 1.14) rotate(-3deg); } }
.hint { margin: -8px 0 14px; color: var(--muted); font-size: calc(17px * var(--k)); }
/* khung chỉ để đọc: một tấm, chia dòng */
.skills, .bars { background: var(--card); border-radius: 26px; box-shadow: var(--float); padding: 4px 18px; }
.sk { --c: var(--brand); --ink: var(--brand-ink); display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 14px; padding: 16px 0; }
.sk + .sk, .row + .row { border-top: 2px solid var(--border); }
.sk.ok { --c: var(--green); --ink: var(--green-ink); } .sk.weak { --c: var(--red); --ink: var(--red-ink); } .sk.none { --c: var(--faint); --ink: var(--muted); }
.sk.none .sico { filter: grayscale(1); opacity: 0.55; }
.smain { min-width: 0; display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 8px 12px; }
.shead { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 10px; }
.sname { color: var(--heading); font-weight: 800; font-size: calc(18px * var(--k)); line-height: 1.3; }
.stag { flex: none; padding: 3px 12px; border-radius: 99px; font-size: calc(16px * var(--k)); font-weight: 800; color: var(--ink); background: color-mix(in srgb, var(--c) 14%, var(--card)); }
.sk.none .stag { background: var(--surface); }
.meter { position: relative; height: 14px; border-radius: 99px; background: var(--locked); }
.mfill { position: absolute; inset: 0 auto 0 0; border-radius: 99px; background: var(--c); transition: width 700ms var(--spring); }
.goal { position: absolute; top: -5px; bottom: -5px; width: 4px; margin-left: -2px; border-radius: 2px; background: var(--green-ink); }
.spct { min-width: calc(48px * var(--k)); text-align: right; color: var(--ink); font-size: calc(19px * var(--k)); font-weight: 900; line-height: 1; font-variant-numeric: tabular-nums; }
.practice { margin-top: 18px; }
.badge-wrap { position: relative; }
.badge-wrap.locked .badges { opacity: 0.35; max-height: 460px; overflow: hidden; pointer-events: none; user-select: none; }
.lockbox { position: absolute; inset: 0; margin: auto; width: min(100% - 32px, 400px); height: fit-content; display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; padding: 24px 20px; border-radius: 26px; background: var(--card); box-shadow: var(--float); }
.lk { animation: lk-sway 3.6s var(--ease) infinite; transform-origin: 50% 0; }
@keyframes lk-sway { 0%, 80%, 100% { transform: rotate(0); } 85% { transform: rotate(-6deg); } 90% { transform: rotate(5deg); } 95% { transform: rotate(-2deg); } }
.lockbox b { color: var(--heading); font-size: calc(20px * var(--k)); line-height: 1.3; }
.badges { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 104px * var(--k)), 1fr)); gap: 12px; }
.badge { flex-direction: column; justify-content: flex-start; gap: 8px; text-align: center; padding: 14px 6px 12px; }
.badge.got { --t: #c9814b; background: color-mix(in srgb, var(--t) 13%, var(--card)); }
.badge.got.silver { --t: #8fa6b6; } .badge.got.gold { --t: var(--gold); } .badge.got.legend { --t: var(--c5); }
.badge small { font-size: calc(16px * var(--k)); font-weight: 800; line-height: 1.25; color: var(--muted); overflow-wrap: anywhere; }
.badge.got small { color: var(--heading); }
.tier { display: flex; align-items: center; gap: 10px; font-weight: 900; }
.tier span { padding: 2px 12px; border-radius: 99px; background: var(--surface); color: var(--muted); font-size: calc(16px * var(--k)); } .tier .ok { background: var(--green-soft); color: var(--green-ink); }
.tier.bronze { --t: #c9814b; } .tier.silver { --t: #8fa6b6; } .tier.gold { --t: var(--gold); } .tier.legend { --t: var(--c5); }
.tier { color: color-mix(in srgb, var(--t) 52%, var(--heading)); }
.pbar { width: 100%; display: grid; gap: 6px; margin-top: 8px; text-align: left; }
.pl { display: flex; justify-content: space-between; gap: 10px; font-size: calc(16px * var(--k)); font-weight: 700; }
.pl b { font-variant-numeric: tabular-nums; }
.track { position: relative; height: 14px; border-radius: 99px; background: var(--locked); overflow: hidden; }
.fill { position: absolute; inset: 0 auto 0 0; border-radius: 99px; background: var(--brand); transition: width 600ms var(--ease); }
.fill.full { background: var(--green); }
.row { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 8px 12px; padding: 14px 0; }
.row .track { grid-column: 1 / -1; }
.name { color: var(--heading); font-weight: 800; }
.pct { color: var(--muted); font-weight: 800; font-variant-numeric: tabular-nums; }
.sus { margin: 28px 0 5px; padding: 10px 18px 10px 12px; border-radius: 24px; text-decoration: none; }
.sus.done { display: flex; align-items: center; gap: 14px; background: var(--green-soft); }
.susart { width: 84px; height: 84px; object-fit: contain; flex: none; }
.sus span { flex: 1; display: flex; flex-direction: column; }
.sus b { color: var(--heading); font-size: calc(20px * var(--k)); line-height: 1.25; }
.sus small { color: var(--muted); font-weight: 700; font-size: calc(17px * var(--k)); }
.sus .go { flex: none; rotate: 180deg; color: var(--brand-ink); }
.themes { display: grid; grid-template-columns: repeat(auto-fit, minmax(calc(126px * var(--k)), 1fr)); gap: 12px; margin-bottom: 18px; }
.theme { min-height: 64px; padding: 10px 14px; font-weight: 800; }
.dot { width: 38px; height: 38px; border-radius: 50%; flex: none; display: grid; place-items: center; color: #fff; }
.settings { background: var(--card); border-radius: 26px; box-shadow: var(--float); padding: 4px 18px; }
.set { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 14px; padding: 14px 0; min-height: 68px; font-weight: 700; color: var(--heading); }
label.set { flex-wrap: nowrap; cursor: pointer; }
.set span small { display: block; color: var(--muted); font-size: calc(16px * var(--k)); font-weight: 600; }
.set + .set { border-top: 2px solid var(--border); }
.seg { display: flex; flex-wrap: wrap; gap: 8px; }
.seg button { min-height: 48px; padding: 6px 14px; border: 2px solid var(--border); background: var(--card); border-radius: 16px; box-shadow: 0 4px 0 var(--edge); margin-bottom: 4px; cursor: pointer; font-weight: 800; white-space: nowrap; color: var(--text); transition: transform 90ms var(--ease), box-shadow 90ms var(--ease); }
.seg button:active { transform: translateY(4px); box-shadow: none; }
.seg button.on { border-color: var(--brand); background: var(--brand-soft); color: var(--brand-ink); box-shadow: 0 4px 0 var(--brand-lip); }
.sw { appearance: none; margin: 0; width: 64px; height: 44px; border-radius: 22px; background: var(--faint); border: 4px solid var(--card); position: relative; cursor: pointer; transition: background-color 160ms; flex: none; }
.sw::after { content: ''; position: absolute; top: 4px; left: 4px; width: 28px; height: 28px; border-radius: 50%; background: #fff; transition: transform 160ms var(--ease); }
.sw:checked { background: var(--brand); }
.sw:checked::after { transform: translateX(20px); }
@media (min-width: 700px) and (min-height: 600px) {
  h2 { font-size: calc(28px * var(--k)); margin: 44px 0 18px; }
  .lvcard { padding: 24px 28px 26px; }
  .lvtop { gap: 24px; }
  .lvtext h2 { font-size: calc(38px * var(--k)); }
  .map { height: calc(112px + 68px * var(--k)); padding: 0 52px; margin-top: 20px; }
  .map .line { left: 52px; right: 52px; top: 88px; }
  .map .me, .stop { margin-left: calc(52px - 104px * var(--p)); }
  .map .me { top: 8px; }
  .stop { top: 66px; } .stop i { margin: 11px 0; }
  .stop small { display: block; font-size: calc(16px * var(--k)); font-weight: 700; line-height: 1.2; width: 94px; text-align: center; }
  .mini { gap: 16px; margin-top: 20px; }
  .tile { padding: 20px 10px; } .tile b { font-size: calc(36px * var(--k)); } .tile small { font-size: calc(17px * var(--k)); }
  .skills, .bars, .settings { padding-inline: 26px; }
  .sk { gap: 20px; } .sname, .name, .set { font-size: calc(19px * var(--k)); }
  .badges { grid-template-columns: repeat(auto-fill, minmax(calc(130px * var(--k)), 1fr)); gap: 16px; }
}
</style>
