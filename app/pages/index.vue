<script setup lang="ts">
import type { Mood } from '~/components/Vet.vue'
import { CHAPTERS, NODES, lessonId } from '~/utils/course'
// Màn hình chính = lộ trình bài học.
const { state, streakNow } = useStore()
const { play } = useSound()
const router = useRouter()

// Mở khóa tuần tự: nút hiện tại là nút đầu tiên chưa xong.
const flat = CHAPTERS.flatMap(c => NODES.map((type, i) => ({ id: lessonId(c.n, i), chapter: c.n, i, type })))
const node = (c: number, i: number) => flat.find(f => f.id === lessonId(c, i))!
const currentId = computed(() => flat.find(n => !state.value.done[n.id])?.id)
// Đã đăng nhập: mở dần từng bài theo thứ tự (như Duolingo). Không đăng nhập: mọi bài mở sẵn, riêng rương phải xong các bài trước nó trong chương.
const { user } = useAccount()
const status = (id: string) => {
  if (state.value.done[id]) return 'done'
  if (id === currentId.value) return 'current'
  if (user.value) return 'locked'
  const n = flat.find(f => f.id === id)!
  if (n.type !== 'ruong') return 'open'
  return flat.filter(f => f.chapter === n.chapter && f.i < n.i).every(f => state.value.done[f.id]) ? 'open' : 'locked'
}
const OFFSETS = [0, -52, -78, -52, 0, 52] // đường zig-zag
const ICON = { bai: 'star', ruong: 'chest', trum: 'crown' } as const
// Vẹt Ớt đứng ở một chỗ trống ngẫu nhiên (phía không có nút), các chỗ còn lại là hình trang trí theo chủ đề chương.
const VET_SLOTS = [1, 2, 3, 5]
const vetAt = CHAPTERS.map(() => VET_SLOTS[Math.floor(Math.random() * VET_SLOTS.length)])
const side = (i: number) => OFFSETS[i]! > 0 || (OFFSETS[i] === 0 && i % 2 === 0) ? 'l' : 'r'
const DECO = [['house', 'shield', 'phone'], ['piggy', 'coins', 'hook'], ['parcel', 'chat', 'coins'], ['hearts', 'phone', 'house'], ['chat', 'hook', 'shield'], ['coins', 'piggy', 'hook']]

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
function start(n: (typeof flat)[number]) {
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
const nodeLabel = (n: (typeof flat)[number]) => n.type === 'trum' ? 'Ải trùm cuối chương' : n.type === 'ruong' ? 'Rương giải lao' : `Bài ${n.i < 2 ? n.i + 1 : n.i}`
</script>

<template>
  <div class="home" @click="open = null">
    <header class="top">
      <span class="brand"><Vet :size="34" /><b>Tỉnh Táo</b></span>
      <span class="stat fire" role="button" @click="bump" :class="{ off: !streakNow }" :aria-label="`${streakNow} ngày liên tiếp`"><Icon name="flame" :size="22" />{{ streakNow }}</span>
      <span class="stat xp" role="button" @click="bump" :aria-label="`${state.xp} kinh nghiệm`"><Icon name="bolt" :size="22" />{{ state.xp }}</span>
      <BoostChip />
    </header>

    <Transition name="unit" mode="out-in">
      <div :key="ch.n" class="unit" :style="{ '--c': ch.color, '--lip': ch.lip }">
        <div>
          <small>PHẦN {{ ch.n }}</small>
          <h2>{{ ch.title }}</h2>
        </div>
        <button class="guide" aria-label="Mẹo của chương" @click.stop="tipsFor = ch.n"><Icon name="book" :size="24" /></button>
      </div>
    </Transition>

    <main class="path">
      <section v-for="c in CHAPTERS" :key="c.n" ref="sections" :data-ch="c.n" class="chapter" :style="{ '--c': c.color, '--lip': c.lip }">
        <div v-if="c.n > 1" class="divider"><span>{{ c.sub }}</span></div>
        <div
          v-for="(t, i) in NODES" :key="i" class="slot" :class="{ open: open === lessonId(c.n, i), cur: status(node(c.n, i).id) === 'current' }"
          :style="{ '--x': `${OFFSETS[i]}px`, '--i': i }"
        >
          <div v-if="status(node(c.n, i).id) === 'current'" class="tip">{{ state.done[node(c.n, i).id] ? 'ÔN LẠI' : 'BẮT ĐẦU' }}</div>
          <button
            class="node" :class="[status(node(c.n, i).id), t]" :aria-label="nodeLabel(node(c.n, i))"
            @click.stop="tap(node(c.n, i).id)"
          >
            <Icon :name="status(node(c.n, i).id) === 'done' && t === 'bai' ? 'check' : ICON[t]" :size="36" />
          </button>
          <Transition name="pop-card">
            <div v-if="open === node(c.n, i).id" class="popover" @click.stop>
              <b>{{ nodeLabel(node(c.n, i)) }}</b>
              <template v-if="status(node(c.n, i).id) === 'locked'">
                <p>{{ user ? 'Hoàn thành các bài phía trên để mở khóa.' : 'Làm xong các bài phía trên trong chương để mở rương.' }}</p>
                <button class="btn" disabled><Icon name="lock" :size="18" /> Đã khóa</button>
              </template>
              <template v-else>
                <p>{{ t === 'ruong' ? 'Giải lao: Gác cổng tên miền. Đạt 2 sao để mở rương.' : c.sub }}</p>
                <button class="btn shine" @click="start(node(c.n, i))">{{ t === 'ruong' ? 'Chơi giải lao +10 KN' : status(node(c.n, i).id) === 'done' ? 'Ôn lại +10 KN' : `Bắt đầu +${t === 'trum' ? 25 : 10} KN` }}</button>
              </template>
            </div>
          </Transition>
          <button v-if="c.n === activeChapter && vetAt[c.n - 1] === i" class="mascot" :class="side(i)" aria-label="Vẹt Ớt" @click.stop="cheer()">
            <Transition name="bubble"><span v-if="vetTalk" class="say">{{ vetTalk }}</span></Transition>
            <Vet :size="104" :mood="vetMood ?? restMood(i)" no-tap />
          </button>
          <PathScene v-else-if="i % 2 === 0" class="deco" :class="side(i)" :name="DECO[c.n - 1]![i / 2]!" :size="100" />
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
.brand { display: flex; align-items: center; gap: 6px; margin-right: auto; color: var(--brand); font-size: calc(20px * var(--k)); font-weight: 900; }
.stat { display: inline-flex; align-items: center; gap: 4px; font-weight: 900; font-size: calc(18px * var(--k)); }
.fire { color: #f97316; } .fire.off { color: var(--faint); }
.fire:not(.off) .icon { animation: flicker 1.6s ease-in-out infinite; transform-origin: bottom; }
@keyframes flicker { 50% { transform: scale(1.08, 0.94); } }
.xp { color: var(--gold-ink); }

.unit { position: sticky; top: 58px; z-index: 4; margin: 12px 12px 0; padding: 12px 12px 12px 16px; border-radius: 18px; background: var(--c); color: #fff; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 5px 0 var(--lip); overflow: hidden; }
.unit::before { content: ''; position: absolute; inset: -40% -10% auto auto; width: 160px; height: 160px; border-radius: 50%; background: rgba(255, 255, 255, 0.1); }
.unit small { font-size: calc(13px * var(--k)); font-weight: 900; opacity: 0.85; letter-spacing: 0.8px; }
.unit h2 { color: #fff; font-size: calc(21px * var(--k)); }
.guide { position: relative; border: 2px solid rgba(255, 255, 255, 0.35); background: rgba(255, 255, 255, 0.12); color: #fff; border-radius: 14px; width: 50px; height: 50px; display: grid; place-items: center; cursor: pointer; box-shadow: 0 4px 0 rgba(0, 0, 0, 0.18); transition: transform 120ms var(--ease), box-shadow 120ms; }
.guide:active { transform: translateY(4px); box-shadow: none; }
.unit-enter-active, .unit-leave-active { transition: opacity 200ms, transform 240ms var(--ease); }
.unit-enter-from { opacity: 0; transform: translateY(-8px); }
.unit-leave-to { opacity: 0; }

.path { padding: 8px 0 24px; }
.chapter { position: relative; display: flex; flex-direction: column; align-items: center; padding-top: 64px; }
.chapter + .chapter { padding-top: 20px; }
.divider { width: calc(100% - 32px); display: flex; align-items: center; gap: 12px; margin: 8px 0 60px; color: var(--muted); font-size: calc(15px * var(--k)); }
.divider::before, .divider::after { content: ''; flex: 1; height: 2px; background: var(--border); }
.slot { position: relative; display: flex; flex-direction: column; align-items: center; margin-bottom: 24px; transform: translateX(var(--x)); animation: nodeIn 480ms var(--spring) both; animation-delay: calc(var(--i) * 60ms); }
.slot.open { z-index: 5; }
.slot.cur:not(:first-of-type) { margin-top: 46px; } /* chừa chỗ cho nhãn BẮT ĐẦU */
@keyframes nodeIn { from { opacity: 0; transform: translateX(var(--x)) translateY(20px) scale(0.9); } }

/* Nút bài học: tròn, gờ dưới, vệt bóng trên. */
.node { position: relative; width: 74px; height: 68px; border-radius: 50%; border: 0; cursor: pointer; display: grid; place-items: center; background: var(--locked); color: var(--locked-ink); box-shadow: 0 7px 0 var(--locked-lip); transition: transform 120ms var(--ease), box-shadow 120ms var(--ease); touch-action: manipulation; }
.node::before { content: ''; position: absolute; top: 7px; left: 14px; width: 26px; height: 12px; border-radius: 50%; background: rgba(255, 255, 255, 0.35); transform: rotate(-20deg); }
.node:active { transform: translateY(7px); box-shadow: 0 0 0 var(--locked-lip); }
.node.done, .node.current, .node.open { background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--c) 70%, #fff), var(--c) 60%); color: #fff; box-shadow: 0 7px 0 var(--lip); }
.node.done:active, .node.current:active, .node.open:active { box-shadow: 0 0 0 var(--lip); }
.node.trum { width: 82px; height: 74px; }
.node.trum.done, .node.trum.current, .node.trum.open { background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--gold) 55%, #fff), var(--gold) 60%); box-shadow: 0 7px 0 var(--gold-lip); color: #7a4a00; }
.node.ruong.done, .node.ruong.current, .node.ruong.open { background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--gold) 55%, #fff), var(--gold) 60%); box-shadow: 0 7px 0 var(--gold-lip); color: color-mix(in srgb, var(--gold) 35%, #3a2200); }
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
.say { position: absolute; bottom: calc(100% - 6px); right: 0; width: 200px; padding: 10px 12px; border: 2px solid var(--border); border-radius: 16px; background: var(--card); color: var(--text); font-size: calc(14px * var(--k)); text-align: left; box-shadow: 0 3px 0 var(--border); }
.mascot.l .say { right: auto; left: 0; }
.bubble-enter-active { transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1) 180ms, opacity 240ms cubic-bezier(0.22, 1, 0.36, 1) 180ms; transform-origin: bottom right; }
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
</style>
