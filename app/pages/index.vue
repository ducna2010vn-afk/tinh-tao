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
// Đảo nằm ở ba khúc cua (chỗ rộng nhất); Ớt đứng ở khúc giữa, khúc giữa còn lại là đảo thứ tư khi màn rộng
const DECO_AT = computed(() => (NODES.value.length > 6 ? [2, 6, 10] : [2, 5]))
const VET_AT = computed(() => (NODES.value.length > 6 ? [4, 8] : [4]))
// Ớt đứng ở khúc giữa gần bài đang học nhất để luôn nằm trong màn
const vetAt = computed(() => CHAPTERS.map(c => {
  const at = NODES.value.findIndex((_, i) => status(`${c.n}-${i}`) === 'current')
  return VET_AT.value.reduce((a, b) => Math.abs(b - at) < Math.abs(a - at) ? b : a)
}))
const decoOf = (c: number, i: number) => {
  const k = DECO_AT.value.indexOf(i)
  if (k >= 0) return SCENES[c - 1]![k]!
  return wide.value && VET_AT.value.includes(i) && vetAt.value[c - 1] !== i ? SCENES[c - 1]![3]! : null
}
// Đường nối hai nút liền nhau: khoảng cách khớp với .slot trong CSS
const SLOT = 88, GAP = 40, CUR = 66
const road = (nodes: PathNode[], i: number) => {
  const dx = offset(i + 1) - offset(i), dy = SLOT + GAP + (status(nodes[i + 1]!.id) === 'current' ? CUR : 0)
  return `M0 0C0 ${dy / 2} ${dx} ${dy / 2} ${dx} ${dy}`
}
const side = (i: number) => offset(i) > 0 || (offset(i) === 0 && i % 8 === 4) ? 'l' : 'r'

const wide = useMedia('(min-width: 700px)')
const decoSize = computed(() => (wide.value ? 262 : 178))
const night = useNight()
const sky = useState('sky', () => 1)
const coin = (n: PathNode) => {
  const st = status(n.id)
  if (st === 'locked') return night.value ? 'khoa-dem' : 'khoa'
  return n.type === 'trum' ? 'trum' : `${n.chapter}-${st === 'done' ? 'check' : iconOf(n)}`
}
const chest = (n: PathNode) => { const st = status(n.id); return st === 'done' ? 'chestopen' : st === 'locked' ? 'chestlock' : 'chest' }

const open = ref<string | null>(null)
const tipsFor = ref<number | null>(null)
const activeChapter = ref(1)
watchEffect(() => { sky.value = activeChapter.value })
const vetTalk = ref('')
const vetMood = ref<Mood | null>(null)
const restMood = (i: number): Mood => (state.value.xp > 0 && !streakNow.value ? 'sleep' : side(i) === 'l' ? 'lookRight' : 'lookLeft')

function tap(id: string) {
  open.value = open.value === id ? null : id
  vetTalk.value = '' // lời của Ớt không chồng lên hộp bài
  // màn thấp: hộp bài nằm dưới thanh tab thì cuộn lên cho thấy nút
  if (open.value) nextTick(() => document.querySelector('.popover')?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }))
}
// bài phải làm trước để mở nút đang khóa: bài đầu tiên chưa xong (khách thì tính trong chương đó)
const need = (n: PathNode) => path.value.flat().find(x => !state.value.done[x.id] && (signed.value || x.chapter === n.chapter)) ?? n
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function goTo(id: string) {
  open.value = null
  const el = document.querySelector<HTMLElement>(`[data-id="${id}"]`)
  el?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' })
  el?.focus({ preventScroll: true })
}
const curId = computed(() => path.value.flat().find(n => !state.value.done[n.id])?.id ?? '')
const away = ref<'' | 'up' | 'down'>('')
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
  const inView = new Set<number>() // cuộn ngược lên: phần dưới rời dải nhìn thì trả về phần trên, dù phần trên không bắn sự kiện mới
  const io = new IntersectionObserver(es => {
    for (const e of es) inView[e.isIntersecting ? 'add' : 'delete'](Number((e.target as HTMLElement).dataset.ch))
    if (inView.size) activeChapter.value = Math.max(...inView)
  }, { rootMargin: '-140px 0px -60% 0px' })
  sections.value.forEach(s => io.observe(s))
  const cur = document.querySelector<HTMLElement>('.node.current')
  // chừa chỗ cho banner dính và nhãn "Bắt đầu" phía trên nút
  const under = (document.querySelector('.unit-wrap')?.getBoundingClientRect().height ?? 0) + (document.querySelector<HTMLElement>('.top')?.offsetHeight ?? 0) + 96
  if (cur && cur.getBoundingClientRect().top > innerHeight * 0.6) window.scrollTo({ top: cur.getBoundingClientRect().top - Math.max(innerHeight * 0.45, under) })
  const far = new IntersectionObserver(([e]) => { away.value = e!.isIntersecting ? '' : e!.boundingClientRect.top < innerHeight / 2 ? 'up' : 'down' }, { rootMargin: '-160px 0px -100px 0px' })
  if (cur) far.observe(cur)
  onBeforeUnmount(() => { io.disconnect(); far.disconnect() })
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
          <img class="unit-art" :src="`/art/vat/${HERO[ch.n - 1]}.webp`" alt="" decoding="async">
          <div class="unit-acts">
            <button v-if="features.phim && ch.n <= 6" class="guide" aria-label="Xem phim bài học" @click.stop="router.push({ path: '/phim', query: { c: ch.n } })"><Icon name="video" :size="32" /></button>
            <button class="guide" aria-label="Mẹo của chương" @click.stop="tipsFor = ch.n"><Art name="book" :size="36" /><span>Mẹo</span></button>
          </div>
        </div>
      </Transition>
    </div>

    <main class="path">
      <section v-for="c in CHAPTERS" :key="c.n" ref="sections" :data-ch="c.n" class="chapter" :style="{ '--c': c.color, '--lip': c.lip }">
        <header v-if="c.n > 1" class="gate">
          <span class="gate-art" aria-hidden="true"><img class="cl" :src="`/art/may/${(c.n % 3) + 1}${night ? '-dem' : ''}.webp`" alt="" loading="lazy"><img class="ob" :src="`/art/vat/${HERO[c.n - 1]}${night ? '-dem' : ''}.webp`" alt="" loading="lazy"></span>
          <b>Phần {{ c.n }}</b><span>{{ c.sub }}</span>
        </header>
        <div
          v-for="n in path[c.n - 1]" :key="n.i" class="slot" :class="{ open: open === n.id, cur: status(n.id) === 'current' }"
          :style="{ '--x': `${offset(n.i)}px`, '--i': n.i }"
        >
          <svg v-if="n.i < NODES.length - 1" class="road" :class="{ on: status(n.id) === 'done' }" aria-hidden="true"><path v-for="k in ['lip', 'top', 'shine']" :key="k" :class="k" pathLength="1" :d="road(path[c.n - 1]!, n.i)" /></svg>
          <span v-if="status(n.id) === 'current'" class="halo" aria-hidden="true"><i /><i /></span>
          <button v-if="status(n.id) === 'current' && open !== n.id" class="tip" tabindex="-1" @click.stop="tap(n.id)">{{ state.done[n.id] ? 'Ôn lại' : 'Bắt đầu' }}</button>
          <button
            class="node" :class="[status(n.id), n.type]" :data-id="n.id" :aria-label="nodeLabel(n)" :aria-expanded="open === n.id"
            @click.stop="tap(n.id)"
          >
            <Art v-if="n.type === 'ruong'" :name="chest(n)" :size="104" />
            <img v-else class="coin" :src="`/art/nut/${coin(n)}.webp`" alt="" draggable="false" decoding="async" :loading="n.chapter === activeChapter ? 'eager' : 'lazy'">
          </button>
          <Transition name="pop-card">
            <div v-if="open === n.id" class="popover" @click.stop>
              <b>{{ nodeLabel(n) }}</b>
              <template v-if="status(n.id) === 'locked'">
                <p><Icon name="lock" :size="20" /> {{ need(n).chapter === n.chapter ? `Cần làm xong ${nodeLabel(need(n))} trước.` : `Cần làm xong ${nodeLabel(need(n))} ở Phần ${need(n).chapter} trước.` }}</p>
                <button class="btn" @click="goTo(need(n).id)">Tới bài đó</button>
              </template>
              <template v-else>
                <p>{{ n.type === 'ruong' ? 'Giải lao: Gác cổng tên miền. Đạt 2 sao để mở rương.' : LESSON_KINDS[n.i] ? `${LESSON_KINDS[n.i].name}: ${c.sub}` : c.sub }}</p>
                <button class="btn" @click="start(n)">{{ n.type === 'ruong' ? 'Chơi giải lao' : status(n.id) === 'done' ? 'Ôn lại' : 'Bắt đầu' }}</button>
              </template>
            </div>
          </Transition>
          <button v-if="c.n === activeChapter && vetAt[c.n - 1] === n.i" class="mascot" :class="side(n.i)" aria-label="Vẹt Ớt" @click.stop="cheer()">
            <Transition name="bubble"><span v-if="vetTalk" class="say">{{ vetTalk }}</span></Transition>
            <img class="be" :src="`/art/be/${c.n}${night ? '-dem' : ''}.webp`" alt="" loading="lazy">
            <Vet :size="wide ? 128 : 104" :mood="vetMood ?? restMood(n.i)" no-tap no-shadow />
          </button>
          <PathScene v-else-if="decoOf(c.n, n.i)" class="deco" :class="side(n.i)" :name="decoOf(c.n, n.i)!" :size="decoSize" :style="{ '--fd': `${-n.i * 0.7}s` }" />
        </div>
      </section>
    </main>

    <Transition name="bubble">
      <button v-if="away && !open" class="back" type="button" @click.stop="goTo(curId)"><Icon name="back" :size="20" :class="away" />Về bài đang học</button>
    </Transition>

    <InstallPrompt v-if="features.cai" />
    <SusPrompt />
    <Transition name="pop">
      <Pop v-if="tipsFor" :label="`Phần ${tipsFor}: ${CHAPTERS[tipsFor - 1]!.title}`" art="thuong/pop-meo" @close="tipsFor = null">
        <h2>Phần {{ tipsFor }}: {{ CHAPTERS[tipsFor - 1]!.title }}</h2>
        <ul class="tips"><li v-for="(t, i) in CHAPTERS[tipsFor - 1]!.tips" :key="i"><Icon name="check" :size="20" />{{ t }}</li></ul>
        <button class="btn" @click="tipsFor = null">Đã hiểu</button>
      </Pop>
    </Transition>
  </div>
</template>

<style scoped>
.home { min-height: 100dvh; max-width: 640px; margin: 0 auto; padding-bottom: calc(112px + env(safe-area-inset-bottom)); }
/* nằm trái trên điện thoại vì bên phải là nút Hỏi Ớt */
.back { position: sticky; z-index: 5; bottom: calc(108px + env(safe-area-inset-bottom)); margin-left: 12px; display: flex; align-items: center; gap: 8px; min-height: 56px; padding: 0 20px 0 14px; border: 2px solid var(--edge); border-radius: 20px; background: var(--card); color: var(--heading); font: inherit; font-weight: 800; font-size: calc(19px * var(--k)); cursor: pointer; box-shadow: 0 5px 0 var(--edge); transition: transform 90ms var(--ease), box-shadow 90ms var(--ease), opacity 160ms; }
.back:active { transform: translateY(5px); box-shadow: 0 0 0 var(--edge); }
.back .icon { rotate: 90deg; }
.back .down { rotate: -90deg; }
@media (min-width: 700px) { .back { margin-inline: auto; } }
@media (min-width: 1024px) { .back { bottom: 32px; } }
/* thanh đầu và banner dính cùng màu với đỉnh trời, mép mờ dần để đảo trôi vào dưới */
.top { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 10px; height: var(--top-h); padding: env(safe-area-inset-top) 14px 0; background: var(--sa); }
.brand { text-decoration: none; display: flex; align-items: center; min-width: 44px; min-height: 44px; gap: 8px; margin-right: auto; color: var(--brand-ink); font-size: calc(22px * var(--k)); font-weight: 900; }

.unit-wrap { position: sticky; top: var(--top-h); z-index: 4; padding: 2px 12px 14px; }
.unit-wrap::before { content: ''; position: absolute; z-index: -1; inset: 0 0 -10px; background: linear-gradient(var(--sa) 78%, transparent); -webkit-mask: linear-gradient(90deg, transparent, #000 20px calc(100% - 20px), transparent); mask: linear-gradient(90deg, transparent, #000 20px calc(100% - 20px), transparent); }
.unit { position: relative; padding: 16px 14px 18px 22px; border-radius: 26px; color: #fff; display: flex; align-items: center; gap: 14px;
  background: linear-gradient(112deg, rgba(255, 255, 255, 0.09) 38%, transparent calc(38% + 1px)) var(--c);
  box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.38), inset 0 -3px 0 color-mix(in srgb, var(--lip) 45%, transparent), 0 16px 28px -14px color-mix(in srgb, var(--lip) 75%, transparent); }
.unit-text { flex: 1; min-width: 0; position: relative; z-index: 1; }
.unit small { display: block; font-size: calc(19px * var(--k)); line-height: 1.25; font-weight: 800; }
.unit-n { margin-left: 12px; font-variant-numeric: tabular-nums; }
.unit h2 { color: #fff; font-size: calc(28px * var(--k)); line-height: 1.2; }
/* hình là một ô trong hàng, không nổi tự do: thêm bớt nút hay chữ dài thì hình tự lùi, không đè lên nhau */
.unit-art { flex: none; align-self: flex-end; width: 118px; height: 118px; margin: -30px 0 -6px; object-fit: contain; object-position: 50% 100%; filter: drop-shadow(0 10px 10px rgba(0, 0, 0, 0.18)); animation: hop 560ms var(--spring) 120ms both; }
@keyframes hop { from { opacity: 0; transform: translateY(26px) scale(0.8, 0.7); transform-origin: 50% 100%; } }
.pips { display: flex; gap: 5px; margin-top: 11px; max-width: 330px; }
.pips i { flex: 1; height: 11px; border-radius: 6px; background: rgba(0, 0, 0, 0.22); box-shadow: inset 0 2px 2px rgba(0, 0, 0, 0.14); transition: background-color 300ms var(--ease); }
.pips i.on { background: #fff; box-shadow: 0 2px 0 rgba(0, 0, 0, 0.14); }
.unit-acts { flex: none; display: flex; gap: 10px; }
.guide { position: relative; flex: none; border: 0; background: var(--lip); color: #fff; border-radius: 18px; min-width: 72px; min-height: 72px; padding: 6px 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; cursor: pointer; font-size: calc(19px * var(--k)); line-height: 1.2; font-weight: 800; box-shadow: inset 0 1.5px 0 rgba(255, 255, 255, 0.22), 0 5px 0 color-mix(in srgb, var(--lip) 70%, #000); margin-bottom: 5px; transition: transform 90ms var(--ease), box-shadow 90ms var(--ease); }
.guide .art { margin-top: -8px; transition: transform 260ms var(--spring); }
.guide:hover .art { transform: translateY(-3px) rotate(-6deg) scale(1.08); }
.guide:active { transform: translateY(5px); box-shadow: 0 0 0 transparent; }
.unit-enter-active, .unit-leave-active { transition: opacity 180ms, transform 260ms var(--ease); }
.unit-enter-from { opacity: 0; transform: translateY(12px) scale(0.98); }
.unit-leave-to { opacity: 0; transform: translateY(-6px); }

.path { padding: 8px 0 24px; overflow-x: clip; }
.chapter { position: relative; display: flex; flex-direction: column; align-items: center; padding-top: 80px; }
.chapter + .chapter { padding-top: 36px; }
.gate { display: flex; flex-direction: column; align-items: center; width: min(420px, calc(100% - 32px)); margin: 8px 0 84px; text-align: center; text-wrap: balance; color: var(--text); font-size: calc(18px * var(--k)); font-weight: 700; line-height: 1.4; }
.gate b { color: color-mix(in srgb, var(--c) var(--ink-mix), var(--ink-to)); font-size: calc(28px * var(--k)); font-weight: 900; line-height: 1.2; }
.gate-art { position: relative; width: 300px; height: 210px; margin-bottom: 10px; }
.gate-art .cl { position: absolute; left: 0; bottom: 0; width: 100%; }
.gate-art .ob { position: absolute; left: 50%; bottom: 52px; width: 156px; height: 156px; object-fit: contain; object-position: 50% 100%; translate: -50% 0; animation: sit 5s ease-in-out infinite alternate; }
@keyframes sit { from { transform: translateY(-3px); } to { transform: translateY(5px); } }

.slot { position: relative; display: grid; place-items: center; height: 88px; margin-bottom: 40px; transform: translateX(var(--x)); animation: nodeIn 480ms var(--ease) both; animation-delay: calc(var(--i) * 40ms); }
.slot.open { z-index: 5; }
.slot.cur:not(:first-child) { margin-top: 66px; }
@keyframes nodeIn { from { opacity: 0; transform: translateX(var(--x)) translateY(18px) scale(0.9); } }
.road { position: absolute; left: 50%; top: 50%; width: 1px; height: 1px; overflow: visible; pointer-events: none; }
.road path { fill: none; stroke-linecap: round; }
.road .lip { stroke: var(--road-lip); stroke-width: 32; transform: translateY(8px); }
.road .top { stroke: var(--road); stroke-width: 32; }
.road .shine { stroke: var(--lit); stroke-width: 7; transform: translate(-7px, -2px); }
.road.on .lip { stroke: color-mix(in srgb, var(--c) 62%, var(--road-lip)); }
.road.on .top { stroke: color-mix(in srgb, var(--c) 42%, var(--road)); }
.road.on .shine { stroke: rgba(255, 255, 255, 0.34); }
.road.on path { stroke-dasharray: 1; animation: draw 700ms var(--ease) calc(var(--i) * 40ms + 160ms) both; }
@keyframes draw { from { stroke-dashoffset: 1; } }

.node { position: relative; z-index: 1; width: 104px; height: 96px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; display: grid; place-items: center; touch-action: manipulation; }
.node > * { transition: transform 260ms var(--spring); transform-origin: 50% 88%; }
.coin { width: 104px; height: 104px; margin-top: -4px; filter: drop-shadow(0 9px 7px color-mix(in srgb, var(--lip) 34%, transparent)); user-select: none; -webkit-user-select: none; }
.locked .coin { filter: drop-shadow(0 9px 7px var(--sh)); }
.trum .coin { width: 122px; height: 122px; margin: -13px; }
@media (hover: hover) { .node:hover > * { transform: translateY(-4px) scale(1.03); } }
.node:active > * { transform: scale(1.05, 0.86); transition-duration: 90ms; }
.node.current .coin { animation: breathe 2.6s ease-in-out infinite; }
@keyframes breathe { 0%, 100% { translate: 0 0; } 50% { translate: 0 -5px; } }
.node.ruong .art { filter: drop-shadow(0 9px 7px var(--sh)); }
.node.ruong.current .art { animation: wiggle 2.4s ease-in-out infinite; }
@keyframes wiggle { 0%, 72%, 100% { rotate: 0deg; } 79% { rotate: -7deg; } 87% { rotate: 7deg; } }
.halo { position: absolute; left: 50%; top: 54%; width: 142px; height: 122px; translate: -50% -50%; pointer-events: none; }
.halo i { position: absolute; inset: 0; border-radius: 50%; border: 8px solid color-mix(in srgb, var(--c) 46%, var(--sb)); background: color-mix(in srgb, var(--c) 16%, var(--sb)); }
.halo i + i { border-width: 5px; background: none; animation: wave 2.6s ease-out infinite; }
@keyframes wave { from { transform: scale(0.96); opacity: 0.9; } 75%, to { transform: scale(1.42); opacity: 0; } }

.tip { position: absolute; z-index: 3; bottom: calc(100% + 20px); padding: 10px 20px; border: 0; border-radius: 18px; background: var(--card); color: color-mix(in srgb, var(--c) var(--ink-mix), var(--ink-to)); font: inherit; font-weight: 900; font-size: calc(21px * var(--k)); line-height: 1.2; white-space: nowrap; cursor: pointer; box-shadow: inset 0 1.5px 0 var(--lit), 0 5px 0 color-mix(in srgb, var(--c) 45%, var(--edge)), 0 16px 20px -8px var(--sh); animation: bob 1.9s ease-in-out infinite; }
.tip::after { content: ''; position: absolute; left: 50%; top: calc(100% + 4px); width: 26px; height: 12px; background: color-mix(in srgb, var(--c) 45%, var(--edge)); clip-path: polygon(0 0, 100% 0, 58% 82%, 50% 100%, 42% 82%); translate: -50% 0; }
@keyframes bob { 50% { transform: translateY(-6px); } }

.popover { scroll-margin: 0 0 calc(132px + env(safe-area-inset-bottom)); position: absolute; top: calc(100% + 26px); left: 50%; translate: calc(-50% - var(--x)) 0; z-index: 3; width: min(350px, calc(100vw - 32px)); padding: 20px; border-radius: 26px; color: #fff; display: flex; flex-direction: column; gap: 6px; transform-origin: calc(50% + var(--x)) top;
  background: linear-gradient(112deg, rgba(255, 255, 255, 0.09) 38%, transparent calc(38% + 1px)) var(--c); box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.34), 0 24px 40px -14px color-mix(in srgb, var(--lip) 80%, transparent); }
.popover::before { content: ''; position: absolute; left: calc(50% + var(--x)); top: -9px; width: 24px; height: 24px; background: color-mix(in srgb, var(--c) 92%, #fff); transform: translateX(-50%) rotate(45deg); border-radius: 6px; z-index: -1; }
.popover b { font-size: calc(23px * var(--k)); line-height: 1.25; font-weight: 900; }
.popover p { text-wrap: balance; margin: 0 0 12px; font-size: calc(19px * var(--k)); line-height: 1.4; font-weight: 700; }
.popover .btn { --c: #fff; --lip: color-mix(in srgb, #000 30%, transparent); --ink: #17242f; }
.popover .btn:hover:not(:disabled) { background-color: #fff; }
.popover .btn:disabled { background: rgba(0, 0, 0, 0.2); --ink: #fff; box-shadow: none; }
.pop-card-enter-active { transition: transform 320ms var(--spring), opacity 140ms; }
.pop-card-leave-active { transition: transform 110ms var(--ease), opacity 100ms; }
.pop-card-enter-from, .pop-card-leave-to { opacity: 0; transform: scale(0.86) translateY(-10px); }

.mascot { position: absolute; top: 50%; translate: 0 -62%; z-index: 1; width: 132px; border: 0; background: none; padding: 0; cursor: pointer; border-radius: 24px; display: grid; justify-items: center; }
.mascot > * { grid-area: 1 / 1; }
.mascot .be { width: 100%; align-self: end; margin-bottom: -46px; }
.mascot :deep(.vet) { position: relative; z-index: 1; align-self: end; }
@media (max-width: 379px) { .mascot { scale: 0.7; } .mascot.l { transform-origin: 100% 60%; } .mascot.r { transform-origin: 0 60%; } }
.mascot.r { left: calc(100% + 2px); } .mascot.l { right: calc(100% + 2px); }
.deco { position: absolute; top: 50%; translate: 0 -54%; }
.deco.r { left: calc(100% + 2px); } .deco.l { right: calc(100% + 2px); }
.say { position: absolute; bottom: calc(100% + 4px); right: 0; width: max-content; max-width: min(220px, 52vw); padding: 12px 16px; pointer-events: none; z-index: 2; border-radius: 20px; background: var(--card); color: var(--text); box-shadow: var(--float); font-size: calc(18px * var(--k)); line-height: 1.35; font-weight: 700; text-align: left; transform-origin: bottom right; }
.mascot.r .say { right: 0; }
.mascot.l .say { right: auto; left: 0; transform-origin: bottom left; }
@media (min-width: 700px) {
  .mascot { width: 186px; }
  .mascot .be { margin-bottom: -60px; }
  .mascot.r, .deco.r { left: calc(100% + 18px); } .mascot.l, .deco.l { right: calc(100% + 18px); }
}
.bubble-enter-active { transition: transform 320ms var(--spring) 120ms, opacity 200ms var(--ease) 120ms; }
.bubble-leave-active { transition: transform 160ms var(--ease), opacity 140ms; }
.bubble-enter-from { transform: scale(0.8) translateY(10px); opacity: 0; }
.bubble-leave-to { transform: translateY(-4px); opacity: 0; }

.tips { list-style: none; padding: 0; margin: 10px 0 18px; display: flex; flex-direction: column; gap: 14px; align-self: stretch; text-align: left; }
.tips li { display: flex; gap: 12px; align-items: flex-start; font-weight: 500; }
.tips .icon { box-sizing: border-box; width: 28px; height: 28px; padding: 4px; border-radius: 50%; background: var(--green); color: #fff; stroke: currentColor; stroke-width: 2; }
@media (max-width: 519px) {
  .unit { padding: 14px 12px 15px 18px; gap: 10px; }
  .unit-art { width: 84px; height: 84px; align-self: center; margin: -10px 0; }
  .unit-acts { flex-direction: column; align-items: stretch; gap: 9px; }
  .guide { flex-direction: row; gap: 4px; min-width: 52px; min-height: 48px; padding: 3px 9px 3px 6px; border-radius: 16px; font-size: calc(17px * var(--k)); }
  .guide .art { width: 28px !important; height: 28px !important; margin: 0; }
}
@media (max-width: 379px) { .unit-art { width: 62px; height: 62px; } .unit { gap: 8px; padding-left: 15px; } }
@media (max-width: 339px) { .unit-art { display: none; } }
@media (max-width: 479px) { .pips { gap: 3px; margin-right: 4px; } .unit h2 { font-size: calc(25px * var(--k)); } }
:root[data-size='xl'] .unit-art { display: none; }
@media (max-width: 480px) { :root[data-size='xl'] .brand b, :root[data-size='lg'] .brand b { display: none; } }
@media (max-width: 519px) { .top:has(.lang) .brand b { display: none; } }
@media (max-width: 379px) { .top { gap: 6px; padding-inline: 10px; } .brand b { display: none; } }
@media (min-width: 1024px) { .brand { visibility: hidden; } }
@media (min-width: 1200px) {
  .top { display: none; } .unit-wrap { top: 0; padding-top: 24px; }
  .unit-wrap::before { inset: 0 -70px -10px; -webkit-mask: linear-gradient(90deg, transparent, #000 110px calc(100% - 110px), transparent); mask: linear-gradient(90deg, transparent, #000 110px calc(100% - 110px), transparent); }
}
</style>
