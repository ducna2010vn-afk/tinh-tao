<script setup lang="ts">
import type { Mood } from '~/components/Vet.vue'
import { CHAPTERS, courseOf, lessonId, lessonStatus } from '~/utils/course'
const { state, streakNow } = useStore()
const { play } = useSound()
const router = useRouter()

const course = computed(() => courseOf(state.value.cv))
const NODES = computed(() => course.value.nodes)
const LESSON_KINDS = computed(() => course.value.kinds)
const path = computed(() => CHAPTERS.map(c => NODES.value.map((type, i) => ({ id: lessonId(c.n, i), chapter: c.n, i, type }))))
type PathNode = (typeof path.value)[number][number]
const { user } = useAccount()
const features = useFeatures()
const offline = useState('offline', () => false)
const signed = computed(() => !!user.value || (offline.value && !!state.value.account))
const status = (id: string) => lessonStatus(id, state.value.done, signed.value, state.value.cv)
const offset = (i: number) => Math.round(-78 * Math.sin((i * Math.PI) / 4))
const KIND_ICON: Record<string, string> = { inbox: 'letter', hotspot: 'search', branch: 'bubble', call: 'phone' }
const iconOf = (n: PathNode) => n.type === 'trum' ? 'crown' : KIND_ICON[LESSON_KINDS.value[n.i]?.kinds[0] ?? ''] ?? 'star'
const SCENES = [
  ['house', 'mailbox', 'tv', 'router'], ['bank', 'atm', 'vault', 'piggy'], ['scooter', 'cart', 'shop', 'gift'],
  ['family', 'school', 'videocall', 'cake'], ['laptop', 'padlock', 'chat', 'profile'], ['chart', 'gold', 'briefcase', 'register'],
]
const DECO_AT = computed(() => (NODES.value.length > 6 ? [1, 4, 8, 11] : [0, 1, 3, 5]))
const VET_AT = computed(() => (NODES.value.length > 6 ? [3, 6, 9] : [1, 3, 5]))
const vetPick = CHAPTERS.map(() => Math.random())
const vetAt = computed(() => vetPick.map(r => VET_AT.value[Math.floor(r * VET_AT.value.length)]!))
const decoOf = (c: number, i: number) => { const k = DECO_AT.value.indexOf(i); return k < 0 ? null : SCENES[c - 1]![k]! }
// Đường nối hai nút liền nhau: khoảng cách khớp với .slot trong CSS
const SLOT = 84, GAP = 30, CUR = 62
const road = (nodes: PathNode[], i: number) => {
  const dx = offset(i + 1) - offset(i), dy = SLOT + GAP + (status(nodes[i + 1]!.id) === 'current' ? CUR : 0)
  return `M0 0C0 ${dy / 2} ${dx} ${dy / 2} ${dx} ${dy}`
}
const side = (i: number) => offset(i) > 0 || (offset(i) === 0 && i % 4 === 0) ? 'l' : 'r'

const wide = useMedia('(min-width: 700px)')
const decoSize = computed(() => (wide.value ? 156 : 128))

const open = ref<string | null>(null)
const tipsFor = ref<number | null>(null)
const activeChapter = ref(1)
const vetTalk = ref('')
const vetMood = ref<Mood | null>(null)
const restMood = (i: number): Mood => (state.value.xp > 0 && !streakNow.value ? 'sleep' : side(i) === 'l' ? 'lookRight' : 'lookLeft')

function tap(id: string) {
  open.value = open.value === id ? null : id
}
function start(n: PathNode) {
  if (offline.value) return cheer('Cần mạng để vào bài')
  if (n.type === 'ruong') return router.push({ path: '/giai-lao', query: { nut: n.id } })
  if (features.value.phim && n.i === 0 && n.chapter <= 6 && !(state.value as any).seen?.['c' + n.chapter]) return router.push({ path: '/phim', query: { c: n.chapter, tiep: n.id } })
  router.push({ path: '/choi', query: { bai: n.id } })
}
function cheer(text?: string) {
  const tips = CHAPTERS[activeChapter.value - 1]!.tips
  vetTalk.value = text ?? tips[Math.floor(Math.random() * tips.length)]!
  vetMood.value = 'wave'
  play('chirp')
  clearTimeout(cheerTimer)
  cheerTimer = setTimeout(() => { vetMood.value = null; vetTalk.value = '' }, 3200)
}
let cheerTimer: ReturnType<typeof setTimeout> | undefined

const sections = ref<HTMLElement[]>([])
onMounted(() => {
  if (!state.value.profile) return
  if (!sessionStorage.getItem('tt-hi')) { sessionStorage.setItem('tt-hi', '1'); setTimeout(() => cheer(streakNow.value ? `Chuỗi ${streakNow.value} ngày, giữ lửa nhé!` : 'Chào bạn! Học một bài nhé!'), 600) }
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) activeChapter.value = Number((e.target as HTMLElement).dataset.ch)
  }, { rootMargin: '-140px 0px -60% 0px' })
  sections.value.forEach(s => io.observe(s))
  const cur = document.querySelector<HTMLElement>('.node.current')
  // chừa chỗ cho banner dính và nhãn "Bắt đầu" phía trên nút
  const under = (document.querySelector('.unit-wrap')?.getBoundingClientRect().height ?? 0) + (document.querySelector<HTMLElement>('.top')?.offsetHeight ?? 0) + 96
  if (cur && cur.getBoundingClientRect().top > innerHeight * 0.6) window.scrollTo({ top: cur.getBoundingClientRect().top - Math.max(innerHeight * 0.45, under) })
  onBeforeUnmount(() => io.disconnect())
})
const ch = computed(() => CHAPTERS[activeChapter.value - 1]!)
const chDone = computed(() => NODES.value.filter((_, i) => state.value.done[lessonId(ch.value.n, i)]).length)
const nodeLabel = (n: PathNode) => n.type === 'trum' ? 'Ải trùm cuối chương' : n.type === 'ruong' ? 'Rương giải lao' : `Bài ${NODES.value.slice(0, n.i + 1).filter(t => t === 'bai').length}`
</script>

<template>
  <Landing v-if="!state.profile" />
  <div v-else class="home" @click="open = null">
    <header class="top">
      <NuxtLink to="/ve-cybersafe" class="brand" aria-label="Giới thiệu CyberSafe"><Vet :size="34" no-tap /><b>CyberSafe</b></NuxtLink>
      <StatChips />
    </header>
    <OfflineBar />

    <div class="unit-wrap">
      <Transition name="unit" mode="out-in">
        <div :key="ch.n" class="unit" :style="{ '--c': ch.color, '--lip': ch.lip }">
          <div class="unit-text">
            <small>Phần {{ ch.n }}<span class="unit-n">{{ chDone }}/{{ NODES.length }}</span></small>
            <h2>{{ ch.title }}</h2>
            <span class="pips" role="img" :aria-label="`Đã xong ${chDone} trên ${NODES.length} nút`"><i v-for="k in NODES.length" :key="k" :class="{ on: k <= chDone }" /></span>
          </div>
          <button v-if="features.phim && ch.n <= 6" class="guide" aria-label="Xem phim bài học" @click.stop="router.push({ path: '/phim', query: { c: ch.n } })"><Icon name="video" :size="26" /></button>
          <button class="guide" aria-label="Mẹo của chương" @click.stop="tipsFor = ch.n"><Art name="book" :size="30" /><span>Mẹo</span></button>
        </div>
      </Transition>
    </div>

    <main class="path">
      <section v-for="c in CHAPTERS" :key="c.n" ref="sections" :data-ch="c.n" class="chapter" :style="{ '--c': c.color, '--lip': c.lip }">
        <div v-if="c.n > 1" class="divider"><span><b>Phần {{ c.n }}</b>{{ c.sub }}</span></div>
        <div
          v-for="n in path[c.n - 1]" :key="n.i" class="slot" :class="{ open: open === n.id, cur: status(n.id) === 'current' }"
          :style="{ '--x': `${offset(n.i)}px`, '--i': n.i }"
        >
          <svg v-if="n.i < NODES.length - 1" class="road" :class="{ on: status(n.id) === 'done' }" aria-hidden="true"><path :d="road(path[c.n - 1]!, n.i)" /></svg>
          <button v-if="status(n.id) === 'current'" class="tip" tabindex="-1" @click.stop="tap(n.id)">{{ state.done[n.id] ? 'Ôn lại' : 'Bắt đầu' }}</button>
          <button
            class="node" :class="[status(n.id), n.type]" :aria-label="nodeLabel(n)" :aria-expanded="open === n.id"
            @click.stop="tap(n.id)"
          >
            <Art v-if="n.type === 'ruong'" name="chest" :size="88" />
            <Icon v-else :name="status(n.id) === 'locked' ? 'lock' : status(n.id) === 'done' && n.type === 'bai' ? 'check' : iconOf(n)" :size="38" />
          </button>
          <Transition name="pop-card">
            <div v-if="open === n.id" class="popover" @click.stop>
              <b>{{ nodeLabel(n) }}</b>
              <template v-if="status(n.id) === 'locked'">
                <p>{{ signed ? 'Hoàn thành các bài phía trên để mở khóa.' : 'Làm xong các bài phía trên trong chương để mở rương.' }}</p>
                <button class="btn" disabled><Icon name="lock" :size="18" /> Đã khóa</button>
              </template>
              <template v-else>
                <p>{{ n.type === 'ruong' ? 'Giải lao: Gác cổng tên miền. Đạt 2 sao để mở rương.' : LESSON_KINDS[n.i] ? `${LESSON_KINDS[n.i].name}: ${c.sub}` : c.sub }}</p>
                <button class="btn" @click="start(n)">{{ n.type === 'ruong' ? 'Chơi giải lao' : status(n.id) === 'done' ? 'Ôn lại' : 'Bắt đầu' }}</button>
              </template>
            </div>
          </Transition>
          <button v-if="c.n === activeChapter && vetAt[c.n - 1] === n.i" class="mascot" :class="side(n.i)" aria-label="Vẹt Ớt" @click.stop="cheer()">
            <Transition name="bubble"><span v-if="vetTalk" class="say">{{ vetTalk }}</span></Transition>
            <Vet :size="124" :mood="vetMood ?? restMood(n.i)" no-tap />
          </button>
          <PathScene v-else-if="decoOf(c.n, n.i)" class="deco" :class="side(n.i)" :name="decoOf(c.n, n.i)!" :size="decoSize" />
        </div>
      </section>
    </main>

    <InstallPrompt v-if="features.cai" />
    <SusPrompt />
    <Transition name="sheet">
      <div v-if="tipsFor" class="modal" @click="tipsFor = null">
        <div class="sheet" @click.stop>
          <Vet :size="72" mood="happy" />
          <h2>Phần {{ tipsFor }}: {{ CHAPTERS[tipsFor - 1]!.title }}</h2>
          <ul class="stagger"><li v-for="(t, i) in CHAPTERS[tipsFor - 1]!.tips" :key="i" :style="{ '--i': i }"><Icon name="check" :size="20" />{{ t }}</li></ul>
          <button class="btn" @click="tipsFor = null">Đã hiểu</button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.home { min-height: 100dvh; max-width: 640px; margin: 0 auto; padding-bottom: calc(96px + env(safe-area-inset-bottom)); }
.top { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 12px; height: var(--top-h); padding: env(safe-area-inset-top) 16px 0; background: var(--bg); }
.brand { text-decoration: none; display: flex; align-items: center; min-height: 44px; gap: 8px; margin-right: auto; color: var(--brand-ink); font-size: calc(22px * var(--k)); font-weight: 900; }

.unit-wrap { position: sticky; top: var(--top-h); z-index: 4; padding: 0 12px 8px; }
.unit-wrap::before { content: ''; position: absolute; z-index: -1; inset: 0 0 2px; background: var(--bg); }
.unit { padding: 14px 14px 16px 20px; border-radius: 20px; background: var(--c); color: #fff; display: flex; align-items: center; gap: 14px; }
.unit-text { flex: 1; min-width: 0; }
.unit small { display: block; font-size: calc(19px * var(--k)); line-height: 1.25; font-weight: 800; }
.unit-n { margin-left: 12px; font-variant-numeric: tabular-nums; }
.unit h2 { color: #fff; font-size: calc(26px * var(--k)); line-height: 1.2; }
.pips { display: flex; gap: 4px; margin-top: 10px; max-width: 360px; }
.pips i { flex: 1; height: 10px; border-radius: 5px; background: rgba(0, 0, 0, 0.24); transition: background-color 300ms var(--ease); }
.pips i.on { background: #fff; }
.guide { flex: none; border: 0; background: var(--lip); color: #fff; border-radius: 14px; min-width: 64px; min-height: 64px; padding: 6px 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; cursor: pointer; font-size: calc(19px * var(--k)); line-height: 1.2; font-weight: 800; box-shadow: 0 4px 0 color-mix(in srgb, var(--lip) 72%, #000); margin-bottom: 4px; transition: transform 90ms var(--ease), box-shadow 90ms var(--ease); }
.guide:active { transform: translateY(4px); box-shadow: 0 0 0 transparent; }
.unit-enter-active, .unit-leave-active { transition: opacity 180ms, transform 240ms var(--ease); }
.unit-enter-from { opacity: 0; transform: translateY(10px); }
.unit-leave-to { opacity: 0; transform: translateY(-6px); }

.path { padding: 8px 0 24px; overflow-x: clip; }
.chapter { position: relative; display: flex; flex-direction: column; align-items: center; padding-top: 76px; }
.chapter + .chapter { padding-top: 24px; }
.divider { width: calc(100% - 32px); display: flex; align-items: center; gap: 16px; margin: 12px 0 76px; color: var(--muted); font-size: calc(18px * var(--k)); }
.divider::before, .divider::after { content: ''; flex: 1 0 20px; height: 4px; border-radius: 2px; background: var(--road); }
.divider span { display: flex; flex-direction: column; text-align: center; text-wrap: balance; }
.divider b { color: color-mix(in srgb, var(--c) var(--ink-mix), var(--ink-to)); font-size: calc(22px * var(--k)); font-weight: 900; }

.slot { position: relative; display: grid; place-items: center; height: 84px; margin-bottom: 30px; transform: translateX(var(--x)); animation: nodeIn 420ms var(--ease) both; animation-delay: calc(var(--i) * 40ms); }
.slot.open { z-index: 5; }
.slot.cur:not(:first-child) { margin-top: 62px; }
@keyframes nodeIn { from { opacity: 0; transform: translateX(var(--x)) translateY(14px); } }
.road { position: absolute; left: 50%; top: 50%; width: 1px; height: 1px; overflow: visible; pointer-events: none; }
.road path { fill: none; stroke: var(--road); stroke-width: 20; stroke-linecap: round; }
.road.on path { stroke: color-mix(in srgb, var(--c) 34%, var(--bg)); }

.node { --face: var(--c); --base: var(--lip); --ink: #fff; position: relative; width: 86px; height: 76px; margin-bottom: 8px; padding: 0; border-radius: 50%; border: 0; cursor: pointer; display: grid; place-items: center; background: var(--face); color: var(--ink); box-shadow: 0 8px 0 var(--base); transition: transform 90ms var(--ease), box-shadow 90ms var(--ease); touch-action: manipulation; }
.node::before { content: ''; position: absolute; inset: 7px 9px 9px; border-radius: 50%; border: 5px solid transparent; border-top-color: rgba(255, 255, 255, 0.38); transform: rotate(-32deg); }
.node:active { transform: translateY(8px); box-shadow: 0 0 0 var(--base); }
.node.locked { --face: var(--locked); --base: var(--locked-lip); --ink: var(--locked-ink); }
.node.locked::before { border-top-color: color-mix(in srgb, var(--locked) 40%, var(--card)); }
.node.trum { width: 98px; height: 84px; }
.node.trum:not(.locked) { --face: var(--gold); --base: var(--gold-lip); --ink: #8a4b00; }
.node.trum:not(.locked)::before { border-top-color: rgba(255, 255, 255, 0.7); }
.node.current::after { content: ''; position: absolute; inset: -14px -14px -22px; border-radius: 50%; border: 7px solid color-mix(in srgb, var(--face) 30%, var(--bg)); transition: transform 90ms var(--ease); }
.node.current:active::after { transform: translateY(-8px); }
.node.ruong { width: 88px; height: 80px; border-radius: 18px; background: none; box-shadow: none; margin: 0; }
.node.ruong::before { display: none; }
.node.ruong:active { transform: translateY(3px); }
.node.ruong.locked .art { filter: grayscale(1) contrast(0.42) brightness(1.42); }
:root[data-mode='dark'] .node.ruong.locked .art { filter: grayscale(1) contrast(0.4) brightness(0.55); }
.node.ruong.current .art { animation: wiggle 2.4s ease-in-out infinite; }
@keyframes wiggle { 0%, 72%, 100% { transform: rotate(0); } 79% { transform: rotate(-7deg); } 87% { transform: rotate(7deg); } }

.tip { position: absolute; z-index: 1; bottom: calc(100% + 16px); padding: 9px 18px; border: 2px solid var(--edge); border-radius: 14px; background: var(--card); color: color-mix(in srgb, var(--c) var(--ink-mix), var(--ink-to)); font: inherit; font-weight: 900; font-size: calc(20px * var(--k)); line-height: 1.2; white-space: nowrap; cursor: pointer; animation: bob 1.8s ease-in-out infinite; }
.tip::after { content: ''; position: absolute; left: 50%; top: 100%; width: 14px; height: 14px; background: var(--card); border: 2px solid var(--edge); border-top: 0; border-left: 0; border-bottom-right-radius: 4px; transform: translate(-50%, -7px) rotate(45deg); }
@keyframes bob { 50% { transform: translateY(-5px); } }

.popover { position: absolute; top: calc(100% + 18px); left: 50%; translate: calc(-50% - var(--x)) 0; z-index: 3; width: min(340px, calc(100vw - 32px)); padding: 18px; border-radius: 20px; background: var(--c); color: #fff; display: flex; flex-direction: column; gap: 6px; transform-origin: calc(50% + var(--x)) top; }
.popover::before { content: ''; position: absolute; left: calc(50% + var(--x)); top: -8px; width: 20px; height: 20px; background: var(--c); transform: translateX(-50%) rotate(45deg); border-radius: 4px; }
.popover b { font-size: calc(22px * var(--k)); line-height: 1.25; font-weight: 900; }
.popover p { margin: 0 0 10px; font-size: calc(19px * var(--k)); line-height: 1.4; font-weight: 700; }
.popover .btn { --c: #fff; --lip: rgba(0, 0, 0, 0.26); --ink: #17242f; background: #fff; }
.popover .btn:hover:not(:disabled) { background: #fff; }
.popover .btn:disabled { background: rgba(0, 0, 0, 0.2); --ink: #fff; box-shadow: none; }
.pop-card-enter-active { transition: transform 220ms var(--ease), opacity 140ms; }
.pop-card-leave-active { transition: transform 110ms var(--ease), opacity 100ms; }
.pop-card-enter-from, .pop-card-leave-to { opacity: 0; transform: scale(0.95) translateY(-6px); }

.mascot { position: absolute; top: -26px; z-index: 1; border: 0; background: none; padding: 0; cursor: pointer; border-radius: 24px; }
.mascot.r { left: calc(100% + 26px); } .mascot.l { right: calc(100% + 26px); }
.deco { position: absolute; top: 50%; translate: 0 -56%; animation: rise 420ms var(--ease) both; animation-delay: calc(var(--i) * 60ms + 160ms); }
.deco.r { left: calc(100% + 30px); } .deco.l { right: calc(100% + 30px); }
.say { position: absolute; bottom: calc(100% - 2px); right: 0; width: max-content; max-width: min(200px, 46vw); padding: 10px 14px; pointer-events: none; z-index: 2; border: 2px solid var(--edge); border-radius: 16px; background: var(--card); color: var(--text); font-size: calc(18px * var(--k)); line-height: 1.35; font-weight: 700; text-align: left; transform-origin: bottom right; }
.mascot.r .say { right: auto; left: 0; transform-origin: bottom left; }
@media (min-width: 700px) {
  .say { bottom: 52%; right: calc(100% + 2px); }
  .mascot.r .say { left: calc(100% + 2px); right: auto; }
}
.bubble-enter-active { transition: transform 260ms var(--ease) 120ms, opacity 200ms var(--ease) 120ms; }
.bubble-leave-active { transition: transform 160ms var(--ease), opacity 140ms; }
.bubble-enter-from { transform: scale(0.95) translateY(6px); opacity: 0; }
.bubble-leave-to { transform: translateY(-4px); opacity: 0; }

.modal { position: fixed; inset: 0; z-index: 20; background: rgba(13, 24, 33, 0.6); display: flex; align-items: flex-end; }
.modal .sheet { width: 100%; max-width: 640px; margin: 0 auto; background: var(--card); border-radius: 28px 28px 0 0; padding: 22px 20px max(22px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
.modal h2 { font-size: calc(24px * var(--k)); }
.modal ul { list-style: none; padding: 0; margin: 10px 0 18px; display: flex; flex-direction: column; gap: 14px; align-self: stretch; text-align: left; }
.modal li { display: flex; gap: 12px; align-items: flex-start; font-weight: 500; }
.modal li .icon { box-sizing: border-box; width: 28px; height: 28px; padding: 4px; border-radius: 50%; background: var(--green); color: #fff; stroke: currentColor; stroke-width: 2; }
@media (min-width: 700px) { .modal { align-items: center; } .modal .sheet { max-width: 520px; border-radius: 28px; padding: 28px; } }
.sheet-enter-active, .sheet-leave-active { transition: opacity 180ms; }
.sheet-enter-active .sheet { transition: transform 300ms var(--ease); }
.sheet-leave-active .sheet { transition: transform 160ms var(--ease); }
.sheet-enter-from, .sheet-leave-to { opacity: 0; }
.sheet-enter-from .sheet, .sheet-leave-to .sheet { transform: translateY(40px); }
@media (max-width: 379px) { .top { gap: 6px; padding-inline: 10px; } .brand { min-width: 44px; } .brand b { display: none; } }
@media (min-width: 1024px) { .brand { visibility: hidden; } }
@media (min-width: 1200px) { .top { display: none; } .unit-wrap { top: 0; padding-top: 24px; } }
</style>
