<script setup lang="ts">
import { CHAPTERS, NODES, lessonId } from '~/utils/course'
// Màn hình chính = lộ trình như tab "Học" của Duolingo.
const { state, finish, streakNow } = useStore()
const { play } = useSound()
const router = useRouter()

// Mở khóa tuần tự: nút hiện tại là nút đầu tiên chưa xong.
const flat = CHAPTERS.flatMap(c => NODES.map((type, i) => ({ id: lessonId(c.n, i), chapter: c.n, i, type })))
const currentId = computed(() => flat.find(n => !state.value.done[n.id])?.id)
const status = (id: string) => state.value.done[id] ? 'done' : id === currentId.value ? 'current' : 'locked'
// Đường zig-zag giống Duolingo.
const OFFSETS = [0, -48, -72, -48, 0, 48]

const open = ref<string | null>(null)
const tipsFor = ref<number | null>(null)
const activeChapter = ref(1)

function tap(id: string) {
  play('tap')
  open.value = open.value === id ? null : id
}
function start(n: (typeof flat)[number]) {
  if (n.type === 'ruong') {
    // Rương: mở là nhận thưởng, không cần làm bài.
    state.value.done[n.id] = 1
    finish(5)
    play('done')
    open.value = null
    return
  }
  router.push({ path: '/choi', query: { bai: n.id } })
}

// Banner đổi theo chương đang cuộn tới.
const sections = ref<HTMLElement[]>([])
onMounted(() => {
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
const nodeLabel = (n: (typeof flat)[number]) => n.type === 'trum' ? 'Thử thách cuối chương' : n.type === 'ruong' ? 'Rương phần thưởng' : `Bài ${n.i < 2 ? n.i + 1 : n.i}`
</script>

<template>
  <div class="home" @click="open = null">
    <header class="top">
      <span class="logo"><Owl :size="30" /> </span>
      <span class="stat fire" :class="{ off: !streakNow }" title="Chuỗi ngày">🔥 {{ streakNow }}</span>
      <span class="stat xp" title="Kinh nghiệm">⚡ {{ state.xp }}</span>
    </header>

    <div class="unit" :style="{ '--c': ch.color, '--lip': ch.lip }">
      <div>
        <small>PHẦN {{ ch.n }}</small>
        <h2>{{ ch.title }}</h2>
      </div>
      <button class="guide" aria-label="Hướng dẫn chương" @click.stop="tipsFor = ch.n">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" /><path d="M9 9h6M9 13h6" /></svg>
      </button>
    </div>

    <main class="path">
      <section v-for="c in CHAPTERS" :key="c.n" ref="sections" :data-ch="c.n" class="chapter" :style="{ '--c': c.color, '--lip': c.lip }">
        <div v-if="c.n > 1" class="divider"><span>{{ c.sub }}</span></div>
        <div v-for="(t, i) in NODES" :key="i" class="slot" :class="{ open: open === lessonId(c.n, i) }" :style="{ transform: `translateX(${OFFSETS[i]}px)` }">
          <template v-for="n in [flat.find(f => f.id === lessonId(c.n, i))!]" :key="n.id">
            <div v-if="status(n.id) === 'current'" class="tip">{{ state.done[n.id] ? 'ÔN LẠI' : 'BẮT ĐẦU' }}</div>
            <button
              class="node" :class="[status(n.id), n.type]" :aria-label="nodeLabel(n)"
              @click.stop="tap(n.id)"
            >
              <svg v-if="n.type === 'bai'" viewBox="0 0 24 24" width="34" height="34"><path fill="currentColor" d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5-4.9-4.5 6.6-.8z" /></svg>
              <svg v-else-if="n.type === 'trum'" viewBox="0 0 24 24" width="34" height="34"><path fill="currentColor" d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5z" /></svg>
              <span v-else class="chest">🎁</span>
            </button>
            <Transition name="pop-card">
              <div v-if="open === n.id" class="popover" @click.stop>
                <b>{{ nodeLabel(n) }}</b>
                <template v-if="status(n.id) === 'locked'">
                  <p>Hoàn thành các bài phía trên để mở khóa.</p>
                  <button class="btn" disabled>Đã khóa</button>
                </template>
                <template v-else>
                  <p>{{ n.type === 'ruong' ? 'Nhận 5 KN thưởng' : `${c.sub}` }}</p>
                  <button class="btn" @click="start(n)">{{ n.type === 'ruong' ? 'Mở rương' : status(n.id) === 'done' ? 'Ôn lại +10 KN' : `Bắt đầu +${n.type === 'trum' ? 25 : 10} KN` }}</button>
                </template>
              </div>
            </Transition>
          </template>
        </div>
        <Owl v-if="c.n === activeChapter" class="mascot" :size="110" />
      </section>
    </main>

    <BottomNav />

    <Transition name="fade">
      <div v-if="tipsFor" class="modal" @click="tipsFor = null">
        <div class="sheet pop" @click.stop>
          <h2>Chương {{ tipsFor }}: {{ CHAPTERS[tipsFor - 1]!.title }}</h2>
          <ul><li v-for="(t, i) in CHAPTERS[tipsFor - 1]!.tips" :key="i">{{ t }}</li></ul>
          <button class="btn blue" @click="tipsFor = null">Đã hiểu</button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.home { min-height: 100dvh; max-width: 640px; margin: 0 auto; padding-bottom: calc(88px + env(safe-area-inset-bottom)); }
.top { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 20px; padding: max(10px, env(safe-area-inset-top)) 16px 10px; background: var(--bg); border-bottom: 2px solid var(--border); }
.logo { display: flex; margin-right: auto; }
.stat { font-weight: 900; font-size: 17px; }
.fire { color: var(--orange); } .fire.off { filter: grayscale(1); opacity: 0.6; }
.xp { color: var(--gold-lip); }

.unit { position: sticky; top: 56px; z-index: 4; margin: 12px 12px 0; padding: 12px 12px 12px 16px; border-radius: 16px; background: var(--c); color: #fff; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 4px 0 var(--lip); transition: background-color 300ms, box-shadow 300ms; }
.unit small { font-size: 13px; font-weight: 800; opacity: 0.85; letter-spacing: 0.5px; }
.unit h2 { color: #fff; font-size: 20px; }
.guide { border: 2px solid rgba(0, 0, 0, 0.15); background: transparent; color: #fff; border-radius: 14px; width: 48px; height: 48px; display: grid; place-items: center; cursor: pointer; box-shadow: 0 3px 0 rgba(0, 0, 0, 0.15); }
.guide:active { transform: translateY(3px); box-shadow: none; }

.path { padding: 8px 0 24px; }
.chapter { position: relative; display: flex; flex-direction: column; align-items: center; padding-top: 64px; }
.chapter + .chapter { padding-top: 20px; }
.divider { width: calc(100% - 32px); display: flex; align-items: center; gap: 12px; margin: 8px 0 60px; color: var(--faint); font-size: 15px; }
.divider::before, .divider::after { content: ''; flex: 1; height: 2px; background: var(--border); }
.slot { position: relative; display: flex; flex-direction: column; align-items: center; margin-bottom: 22px; }
.slot.open { z-index: 5; }

.node { width: 72px; height: 66px; border-radius: 50%; border: 0; cursor: pointer; display: grid; place-items: center; background: var(--locked); color: var(--locked-ink); box-shadow: 0 7px 0 var(--locked-lip); transition: transform 100ms var(--ease), box-shadow 100ms var(--ease); touch-action: manipulation; }
.node:active { transform: translateY(7px); box-shadow: 0 0 0 var(--locked-lip); }
.node.done, .node.current { background: var(--c); color: #fff; box-shadow: 0 7px 0 var(--lip); }
.node.done:active, .node.current:active { box-shadow: 0 0 0 var(--lip); }
.node.done.bai svg { opacity: 0.95; }
.node.trum { width: 80px; height: 72px; }
.node.ruong { background: transparent; box-shadow: none; }
.node.ruong.locked .chest { filter: grayscale(1); opacity: 0.6; }
.chest { font-size: 46px; }
.node.current { outline: 6px solid color-mix(in srgb, var(--c) 25%, transparent); outline-offset: 6px; }

.tip { position: absolute; bottom: calc(100% + 10px); padding: 8px 12px; border: 2px solid var(--border); border-radius: 12px; background: var(--bg); color: var(--c); font-weight: 900; font-size: 15px; letter-spacing: 0.5px; white-space: nowrap; animation: bob 1.6s ease-in-out infinite; }
.tip::after { content: ''; position: absolute; left: 50%; top: 100%; width: 10px; height: 10px; background: var(--bg); border: 2px solid var(--border); border-top: 0; border-left: 0; transform: translate(-50%, -5px) rotate(45deg); }
@keyframes bob { 50% { transform: translateY(-6px); } }

.popover { position: absolute; top: calc(100% + 14px); z-index: 3; width: min(300px, 82vw); padding: 16px; border-radius: 16px; background: var(--c); color: #fff; display: flex; flex-direction: column; gap: 8px; box-shadow: 0 4px 0 var(--lip); }
.popover::before { content: ''; position: absolute; left: 50%; top: -8px; width: 16px; height: 16px; background: var(--c); transform: translateX(-50%) rotate(45deg); border-radius: 3px; }
.popover p { margin: 0 0 4px; font-weight: 600; opacity: 0.9; }
.popover .btn { background: #fff; color: var(--lip); box-shadow: 0 4px 0 rgba(0, 0, 0, 0.18); }
.popover .btn:disabled { background: rgba(255, 255, 255, 0.4); color: #fff; box-shadow: none; }
.pop-card-enter-active, .pop-card-leave-active { transition: transform 180ms var(--ease), opacity 160ms; transform-origin: top center; }
.pop-card-enter-from, .pop-card-leave-to { opacity: 0; transform: scale(0.95) translateY(-6px); }

.mascot { position: absolute; right: max(8px, calc(50% - 170px)); top: 46%; pointer-events: none; }

.modal { position: fixed; inset: 0; z-index: 20; background: rgba(0, 0, 0, 0.5); display: flex; align-items: flex-end; }
.modal .sheet { width: 100%; max-width: 640px; margin: 0 auto; background: var(--bg); border-radius: 20px 20px 0 0; padding: 22px 18px max(20px, env(safe-area-inset-bottom)); }
.modal ul { padding-left: 20px; margin: 14px 0 20px; display: flex; flex-direction: column; gap: 10px; font-weight: 600; }
.fade-enter-active, .fade-leave-active { transition: opacity 180ms; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
