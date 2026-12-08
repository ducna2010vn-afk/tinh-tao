<script setup lang="ts">
import type { Mood } from '~/components/Vet.vue'
import { CHAPTERS, courseOf, lessonId, lessonStatus } from '~/utils/course'
// Màn hình chính = lộ trình bài học.
const { state, streakNow } = useStore()
const { play } = useSound()
const router = useRouter()

// Mở khóa tuần tự: nút hiện tại là nút đầu tiên chưa xong.
// Lộ trình theo phiên bản của người chơi (tài khoản đang thực nghiệm: 6 nút cũ; còn lại 12 nút).
const course = computed(() => courseOf(state.value.cv))
const NODES = computed(() => course.value.nodes)
const LESSON_KINDS = computed(() => course.value.kinds)
const flat = computed(() => CHAPTERS.flatMap(c => NODES.value.map((type, i) => ({ id: lessonId(c.n, i), chapter: c.n, i, type }))))
const node = (c: number, i: number) => flat.value.find(f => f.id === lessonId(c, i))!
const { user } = useAccount()
const status = (id: string) => lessonStatus(id, state.value.done, !!user.value, state.value.cv)
// đường zig-zag theo hình sin, dùng cho mọi độ dài chương (6 nút: 0 −55 −78 −55 0 55; 12 nút: thêm nửa vòng)
const offset = (i: number) => Math.round(-78 * Math.sin((i * Math.PI) / 4))
const ICON = { bai: 'star', ruong: 'chest', trum: 'crown' } as const
// Mỗi chương có bộ cảnh riêng (Rive, public/scenes/). Cảnh đứng cạnh các nút trong DECO_AT; vẹt Ớt đứng ở một chỗ khác, chọn ngẫu nhiên.
const SCENES = [
  ['house', 'mailbox', 'tv', 'router'], ['bank', 'atm', 'vault', 'piggy'], ['scooter', 'cart', 'shop', 'gift'],
  ['family', 'school', 'videocall', 'cake'], ['laptop', 'padlock', 'chat', 'profile'], ['chart', 'gold', 'briefcase', 'register'],
]
// Hai thứ đứng cùng phía lộ trình phải cách nhau ít nhất một ô, không thì cảnh và bong bóng lời vẹt đè nhau.
// Phía theo side(): 12 nút l = 0,4–8, r = 1–3,9–11; 6 nút l = 0,4,5, r = 1–3. Lộ trình 6 nút chật nên vẹt đứng thay một cảnh.
const DECO_AT = computed(() => (NODES.value.length > 6 ? [1, 4, 8, 11] : [0, 1, 3, 5]))
const VET_AT = computed(() => (NODES.value.length > 6 ? [3, 6, 9] : [1, 3, 5]))
const vetPick = CHAPTERS.map(() => Math.random())
const vetAt = computed(() => vetPick.map(r => VET_AT.value[Math.floor(r * VET_AT.value.length)]!))
const decoOf = (c: number, i: number) => { const k = DECO_AT.value.indexOf(i); return k < 0 ? null : SCENES[c - 1]![k]! }
const side = (i: number) => offset(i) > 0 || (offset(i) === 0 && i % 4 === 0) ? 'l' : 'r'

const open = ref<string | null>(null)
const tipsFor = ref<number | null>(null)
const activeChapter = ref(1)
const vetTalk = ref('')
// Ớt nhìn về phía lộ trình; lâu không chơi (mất chuỗi) thì ngủ gật cho tới khi được chạm.
const vetMood = ref<Mood | null>(null)
const restMood = (i: number): Mood => (state.value.xp > 0 && !streakNow.value ? 'sleep' : side(i) === 'l' ? 'lookRight' : 'lookLeft')

function tap(id: string) {
  open.value = open.value === id ? null : id
}
function start(n: (typeof flat.value)[number]) {
  if (n.type === 'ruong') return router.push({ path: '/giai-lao', query: { nut: n.id } }) // rương mở bằng mini game
  router.push({ path: '/choi', query: { bai: n.id } })
}
function cheer(text?: string) {
  const tips = CHAPTERS[activeChapter.value - 1]!.tips
  vetTalk.value = text ?? tips[Math.floor(Math.random() * tips.length)]!
  vetMood.value = 'wave'
  play('chirp')
  clearTimeout(cheerTimer) // chạm liên tục: giữ vẫy, không giật về tư thế nghỉ giữa chừng
  cheerTimer = setTimeout(() => { vetMood.value = null; vetTalk.value = '' }, 3200)
}
let cheerTimer: ReturnType<typeof setTimeout> | undefined

const sections = ref<HTMLElement[]>([])
onMounted(() => {
  if (!state.value.profile) return // đang hiện landing
  // Mỗi phiên, vẹt Ớt chào một câu khi mở trang Học.
  if (!sessionStorage.getItem('tt-hi')) { sessionStorage.setItem('tt-hi', '1'); setTimeout(() => cheer(streakNow.value ? `Chuỗi ${streakNow.value} ngày, giữ lửa nhé!` : 'Chào bạn! Học một bài nhé!'), 600) }
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) activeChapter.value = Number((e.target as HTMLElement).dataset.ch)
  }, { rootMargin: '-140px 0px -60% 0px' })
  sections.value.forEach(s => io.observe(s))
  // Cuộn tới nút đang học nếu nó nằm dưới màn hình đầu tiên.
  const cur = document.querySelector<HTMLElement>('.node.current')
  if (cur && cur.getBoundingClientRect().top > innerHeight * 0.6) window.scrollTo({ top: cur.getBoundingClientRect().top - innerHeight * 0.45 })
  onBeforeUnmount(() => io.disconnect())
})
const ch = computed(() => CHAPTERS[activeChapter.value - 1]!)
const chDone = computed(() => NODES.value.filter((_, i) => state.value.done[lessonId(ch.value.n, i)]).length)
const nodeLabel = (n: (typeof flat.value)[number]) => n.type === 'trum' ? 'Ải trùm cuối chương' : n.type === 'ruong' ? 'Rương giải lao' : `Bài ${NODES.value.slice(0, n.i + 1).filter(t => t === 'bai').length}`
</script>

<template>
  <Landing v-if="!state.profile" @start="router.push('/chao')" />
  <div v-else class="home" @click="open = null">
    <header class="top">
      <NuxtLink to="/ve-cybersafe" class="brand" aria-label="Giới thiệu CyberSafe"><Vet :size="34" no-tap /><b>CyberSafe</b></NuxtLink>
      <StatChips />
    </header>

    <Transition name="unit" mode="out-in">
      <div :key="ch.n" class="unit" :style="{ '--c': ch.color, '--lip': ch.lip }">
        <div class="unit-text">
          <small>PHẦN {{ ch.n }} · {{ chDone }}/{{ NODES.length }}</small>
          <h2>{{ ch.title }}</h2>
          <span class="unit-bar" :aria-label="`Đã xong ${chDone} trên ${NODES.length} nút`"><i :style="{ width: `${(chDone / NODES.length) * 100}%` }" /></span>
        </div>
        <button class="guide" aria-label="Mẹo của chương" @click.stop="tipsFor = ch.n"><Icon name="book" :size="24" /></button>
      </div>
    </Transition>

    <main class="path">
      <section v-for="c in CHAPTERS" :key="c.n" ref="sections" :data-ch="c.n" class="chapter" :style="{ '--c': c.color, '--lip': c.lip }">
        <div v-if="c.n > 1" class="divider"><span><b>Phần {{ c.n }}</b>{{ c.sub }}</span></div>
        <div
          v-for="(t, i) in NODES" :key="i" class="slot" :class="{ open: open === lessonId(c.n, i), cur: status(node(c.n, i).id) === 'current' }"
          :style="{ '--x': `${offset(i)}px`, '--i': i }"
        >
          <div v-if="status(node(c.n, i).id) === 'current'" class="tip">{{ state.done[node(c.n, i).id] ? 'ÔN LẠI' : 'BẮT ĐẦU' }}</div>
          <button
            class="node" :class="[status(node(c.n, i).id), t]" :aria-label="nodeLabel(node(c.n, i))"
            @click.stop="tap(node(c.n, i).id)"
          >
            <Icon :name="status(node(c.n, i).id) === 'locked' ? 'lock' : status(node(c.n, i).id) === 'done' && t === 'bai' ? 'check' : ICON[t]" :size="36" />
          </button>
          <Transition name="pop-card">
            <div v-if="open === node(c.n, i).id" class="popover" @click.stop>
              <b>{{ nodeLabel(node(c.n, i)) }}</b>
              <template v-if="status(node(c.n, i).id) === 'locked'">
                <p>{{ user ? 'Hoàn thành các bài phía trên để mở khóa.' : 'Làm xong các bài phía trên trong chương để mở rương.' }}</p>
                <button class="btn" disabled><Icon name="lock" :size="18" /> Đã khóa</button>
              </template>
              <template v-else>
                <p>{{ t === 'ruong' ? 'Giải lao: Gác cổng tên miền. Đạt 2 sao để mở rương.' : LESSON_KINDS[i] ? `${LESSON_KINDS[i].name} · ${c.sub}` : c.sub }}</p>
                <button class="btn shine" @click="start(node(c.n, i))">{{ t === 'ruong' ? 'Chơi giải lao' : status(node(c.n, i).id) === 'done' ? 'Ôn lại' : 'Bắt đầu' }}</button>
              </template>
            </div>
          </Transition>
          <button v-if="c.n === activeChapter && vetAt[c.n - 1] === i" class="mascot" :class="side(i)" aria-label="Vẹt Ớt" @click.stop="cheer()">
            <Transition name="bubble"><span v-if="vetTalk" class="say">{{ vetTalk }}</span></Transition>
            <Vet :size="104" :mood="vetMood ?? restMood(i)" no-tap />
          </button>
          <PathScene v-else-if="decoOf(c.n, i)" class="deco" :class="side(i)" :name="decoOf(c.n, i)!" :size="120" />
        </div>
      </section>
    </main>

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
.home { min-height: 100dvh; max-width: 640px; margin: 0 auto; padding-bottom: calc(92px + env(safe-area-inset-bottom)); }
.top { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 12px; padding: max(8px, env(safe-area-inset-top)) 16px 8px; background: color-mix(in srgb, var(--bg) 92%, transparent); backdrop-filter: blur(8px); border-bottom: 2px solid var(--border); }
.brand { text-decoration: none; display: flex; align-items: center; gap: 6px; margin-right: auto; color: var(--brand); font-size: calc(20px * var(--k)); font-weight: 900; }

/* Dải tiêu đề chương: màu chuyển sáng trên trái, viền sáng mép trên, hai vòng sáng mờ phía phải cho có lớp. */
.unit { position: sticky; top: 58px; z-index: 4; margin: 12px 12px 0; padding: 12px 12px 14px 16px; border-radius: 18px; background: linear-gradient(135deg, color-mix(in srgb, var(--c) 78%, #fff) 0%, var(--c) 45%, color-mix(in srgb, var(--c) 88%, #000) 100%); color: #fff; display: flex; align-items: center; justify-content: space-between; gap: 12px; box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.28), 0 5px 0 var(--lip), 0 14px 24px -16px var(--lip); overflow: hidden; }
.unit::before, .unit::after { content: ''; position: absolute; border-radius: 50%; pointer-events: none; }
.unit::before { inset: -60% -6% auto auto; width: 170px; height: 170px; background: radial-gradient(circle, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.04) 70%); }
.unit::after { right: 90px; bottom: -46px; width: 90px; height: 90px; background: rgba(255, 255, 255, 0.07); }
.unit-text { position: relative; z-index: 1; flex: 1; min-width: 0; }
.unit-bar { display: block; height: 8px; margin-top: 8px; max-width: 220px; border-radius: 99px; background: rgba(0, 0, 0, 0.18); box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.2); overflow: hidden; }
.unit-bar i { display: block; height: 100%; min-width: 8px; border-radius: inherit; background: linear-gradient(#fff, color-mix(in srgb, #fff 80%, var(--c))); transition: width 600ms var(--spring); }
.unit small { font-size: calc(13px * var(--k)); font-weight: 900; opacity: 0.85; letter-spacing: 0.8px; }
.unit h2 { color: #fff; font-size: calc(21px * var(--k)); }
.guide { position: relative; z-index: 1; flex: none; border: 2px solid rgba(255, 255, 255, 0.35); background: rgba(255, 255, 255, 0.12); color: #fff; border-radius: 14px; width: 50px; height: 50px; display: grid; place-items: center; cursor: pointer; box-shadow: 0 4px 0 rgba(0, 0, 0, 0.18); transition: transform 120ms var(--ease), box-shadow 120ms; }
.guide:active { transform: translateY(4px); box-shadow: none; }
.unit-enter-active, .unit-leave-active { transition: opacity 200ms, transform 240ms var(--ease); }
.unit-enter-from { opacity: 0; transform: translateY(-8px); }
.unit-leave-to { opacity: 0; }

.path { padding: 8px 0 24px; }
.chapter { position: relative; display: flex; flex-direction: column; align-items: center; padding-top: 64px; }
.chapter + .chapter { padding-top: 20px; }
.divider { width: calc(100% - 32px); display: flex; align-items: center; gap: 12px; margin: 8px 0 60px; color: var(--muted); font-size: calc(15px * var(--k)); }
.divider::before, .divider::after { content: ''; flex: 1; height: 2px; border-radius: 2px; background: linear-gradient(90deg, transparent, var(--border)); }
.divider::after { transform: scaleX(-1); }
.divider span { display: flex; flex-direction: column; align-items: center; padding: 6px 16px; border: 2px solid var(--border); border-radius: 14px; background: var(--card); box-shadow: 0 3px 0 var(--border); font-weight: 700; text-align: center; }
.divider b { color: var(--c); font-size: calc(12px * var(--k)); letter-spacing: 0.8px; text-transform: uppercase; }
.slot { position: relative; display: flex; flex-direction: column; align-items: center; margin-bottom: 24px; transform: translateX(var(--x)); animation: nodeIn 480ms var(--spring) both; animation-delay: calc(var(--i) * 60ms); }
.slot.open { z-index: 5; }
.slot.cur:not(:first-of-type) { margin-top: 46px; } /* chừa chỗ cho nhãn BẮT ĐẦU */
@keyframes nodeIn { from { opacity: 0; transform: translateX(var(--x)) translateY(20px) scale(0.9); } }

/* Nút bài học: tròn, gờ dưới, vệt bóng trên. */
.node { position: relative; width: 74px; height: 68px; border-radius: 50%; border: 0; cursor: pointer; display: grid; place-items: center; background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--locked) 60%, #fff), var(--locked) 62%); color: var(--locked-ink); box-shadow: inset 0 -5px 0 rgba(0, 0, 0, 0.06), 0 7px 0 var(--locked-lip); transition: transform 120ms var(--ease), box-shadow 120ms var(--ease); touch-action: manipulation; }
.node::before { content: ''; position: absolute; top: 7px; left: 14px; width: 26px; height: 12px; border-radius: 50%; background: rgba(255, 255, 255, 0.35); transform: rotate(-20deg); }
.node:active { transform: translateY(7px); box-shadow: 0 0 0 var(--locked-lip); }
.node.done, .node.current, .node.open { background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--c) 70%, #fff), var(--c) 60%); color: #fff; box-shadow: inset 0 -5px 0 rgba(0, 0, 0, 0.12), 0 7px 0 var(--lip), 0 14px 16px -10px var(--lip); }
.node .icon { filter: drop-shadow(0 2px 0 rgba(0, 0, 0, 0.16)); }
.node.trum { width: 82px; height: 74px; }
.node.trum.done, .node.trum.current, .node.trum.open { background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--gold) 55%, #fff), var(--gold) 60%); box-shadow: inset 0 -5px 0 rgba(0, 0, 0, 0.1), 0 7px 0 var(--gold-lip), 0 14px 16px -10px var(--gold-lip); color: #7a4a00; }
.node.ruong.done, .node.ruong.current, .node.ruong.open { background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--gold) 55%, #fff), var(--gold) 60%); box-shadow: inset 0 -5px 0 rgba(0, 0, 0, 0.1), 0 7px 0 var(--gold-lip), 0 14px 16px -10px var(--gold-lip); color: color-mix(in srgb, var(--gold) 35%, #3a2200); }
.node.done:active, .node.current:active, .node.open:active { box-shadow: inset 0 -5px 0 rgba(0, 0, 0, 0.12), 0 0 0 var(--lip); }
.node.ruong.current .icon { animation: wiggle 1.8s ease-in-out infinite; }
@keyframes wiggle { 0%, 70%, 100% { transform: rotate(0); } 78% { transform: rotate(-10deg); } 86% { transform: rotate(10deg); } }
.node.current::after { content: ''; position: absolute; inset: -11px; border-radius: 50%; border: 6px solid color-mix(in srgb, var(--c) 30%, transparent); animation: pulse 1.8s ease-in-out infinite; }
@keyframes pulse { 50% { transform: scale(1.08); opacity: 0.4; } }

.tip { position: absolute; bottom: calc(100% + 14px); padding: 8px 14px; border: 2px solid var(--border); border-radius: 14px; background: var(--card); color: var(--c); font-weight: 900; font-size: calc(15px * var(--k)); letter-spacing: 0.6px; white-space: nowrap; animation: bob 1.6s ease-in-out infinite; box-shadow: 0 3px 0 var(--border); }
.tip::after { content: ''; position: absolute; left: 50%; top: 100%; width: 12px; height: 12px; background: var(--card); border: 2px solid var(--border); border-top: 0; border-left: 0; transform: translate(-50%, -6px) rotate(45deg); }
@keyframes bob { 50% { transform: translateY(-6px); } }

.popover { position: absolute; top: calc(100% + 16px); z-index: 3; width: min(300px, 82vw); padding: 16px; border-radius: 18px; background: var(--c); color: #fff; display: flex; flex-direction: column; gap: 8px; box-shadow: 0 5px 0 var(--lip), 0 16px 30px -12px rgba(0, 0, 0, 0.4); }
.popover::before { content: ''; position: absolute; left: 50%; top: -8px; width: 16px; height: 16px; background: var(--c); transform: translateX(-50%) rotate(45deg); border-radius: 3px; }
.popover p { margin: 0 0 4px; font-weight: 700; opacity: 0.9; }
.popover .btn { background: #fff; color: var(--lip); box-shadow: 0 4px 0 rgba(0, 0, 0, 0.2); }
.popover .btn::before { background: rgba(0, 0, 0, 0.04); }
.popover .btn:disabled { background: rgba(255, 255, 255, 0.35); color: #fff; box-shadow: none; }
.pop-card-enter-active { transition: transform 260ms var(--spring), opacity 180ms; transform-origin: top center; }
.pop-card-leave-active { transition: transform 140ms var(--ease), opacity 120ms; transform-origin: top center; }
.pop-card-enter-from, .pop-card-leave-to { opacity: 0; transform: scale(0.94) translateY(-8px); }

.mascot { position: absolute; top: -18px; z-index: 1; border: 0; background: none; padding: 0; cursor: pointer; outline: none; border-radius: 20px; }
.mascot:focus-visible { box-shadow: 0 0 0 3px var(--brand); }
.mascot.r { left: calc(100% + 30px); } .mascot.l { right: calc(100% + 30px); }
.deco { position: absolute; top: -14px; animation: rise 500ms var(--ease) both; animation-delay: calc(var(--i) * 80ms + 200ms); }
.deco.r { left: calc(100% + 36px); } .deco.l { right: calc(100% + 36px); }
.say { position: absolute; bottom: calc(100% - 6px); right: 0; width: max-content; max-width: 170px; padding: 8px 12px; pointer-events: none; z-index: 2; border: 2px solid var(--border); border-radius: 16px; background: var(--card); color: var(--text); font-size: calc(14px * var(--k)); text-align: left; box-shadow: 0 3px 0 var(--border); transform-origin: bottom right; }
/* bong bóng mở ra phía ngoài lộ trình, không trùm lên nút bài */
.mascot.r .say { right: auto; left: 0; transform-origin: bottom left; }
/* màn rộng: đặt ngang cạnh vẹt, phía ngoài lộ trình (lộ trình zíc zắc nên đặt phía trên vẫn đè nút hàng trên) */
@media (min-width: 700px) {
  .say { bottom: 55%; right: calc(100% - 8px); }
  .mascot.r .say { left: calc(100% - 8px); right: auto; }
}
.bubble-enter-active { transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1) 180ms, opacity 240ms cubic-bezier(0.22, 1, 0.36, 1) 180ms; }
.bubble-leave-active { transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms; }
.bubble-enter-from { transform: scale(0.95) translateY(6px); opacity: 0; }
.bubble-leave-to { transform: translateY(-4px); }
.bubble-leave-to { opacity: 0; }

.modal { position: fixed; inset: 0; z-index: 20; background: rgba(11, 34, 38, 0.55); display: flex; align-items: flex-end; }
.modal .sheet { width: 100%; max-width: 640px; margin: 0 auto; background: var(--card); border-radius: 24px 24px 0 0; padding: 18px 18px max(20px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; gap: 8px; }
.modal ul { list-style: none; padding: 0; margin: 10px 0 16px; display: flex; flex-direction: column; gap: 10px; font-weight: 700; align-self: stretch; }
.modal li { display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border-radius: 14px; background: var(--surface); }
.modal li .icon { color: var(--green); margin-top: 2px; }
.sheet-enter-active, .sheet-leave-active { transition: opacity 220ms; }
.sheet-enter-active .sheet { transition: transform 320ms var(--ease); }
.sheet-leave-active .sheet { transition: transform 200ms var(--ease); }
.sheet-enter-from, .sheet-leave-to { opacity: 0; }
.sheet-enter-from .sheet, .sheet-leave-to .sheet { transform: translateY(100%); }
/* desktop: thanh bên đã có logo; từ 1200px cột phải đã có chuỗi ngày, KN nên ẩn luôn thanh trên */
@media (min-width: 1024px) { .brand { visibility: hidden; } }
@media (min-width: 1200px) { .top { display: none; } }
/* bài chưa mở: khối xám đặc có gờ như nút thường (không làm mờ, mờ trông như lỗi tải), ổ khóa khắc chìm */
.node.locked .icon { filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.7)); }
</style>
