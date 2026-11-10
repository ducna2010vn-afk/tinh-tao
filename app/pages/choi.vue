<script setup lang="ts">
import { buildLesson, challengeStream, CHAPTERS, NODES, formatMoney, type Item } from '~/utils/course'
import QChoice from '~/components/QChoice.vue'
import QOrder from '~/components/QOrder.vue'
import QHotspot from '~/components/QHotspot.vue'
import QInbox from '~/components/QInbox.vue'
import QCall from '~/components/QCall.vue'

// Một trang cho cả bài học (?bai=chương-nút) và thử thách (?che-do=mot-mang|ba-mang|vi-tien).
const route = useRoute()
const router = useRouter()
const { state, finish, log } = useStore()
const { play, speak } = useSound()

const lesson = route.query.bai as string | undefined
const mode = (route.query['che-do'] as string) || 'bai'
const [chap, node] = (lesson ?? '1-0').split('-').map(Number) as [number, number]
const chapter = CHAPTERS[chap - 1] ?? CHAPTERS[0]
const boss = NODES[node] === 'trum'
const seed = Date.now() % 1e9

const queue = ref<Item[]>([])
let next: (() => Item) | null = null
if (mode === 'bai') queue.value = buildLesson(chap, node, boss, seed)
else { next = challengeStream(seed); queue.value = [next(), next()] }
const total = queue.value.length
const item = computed(() => queue.value[0]!)

const hearts = ref(mode === 'mot-mang' ? 1 : mode === 'ba-mang' ? 3 : 5)
const wallet = ref(50_000_000)
const trust = ref(100)
const score = ref(0)
const combo = ref(0)
const right = ref(0)
const answered = ref(0)
const wrongs = ref<Item[]>([])
const startedAt = Date.now()
let shownAt = Date.now()

const ready = ref(false)
const fb = ref<null | { correct: boolean; title: string; text: string }>(null)
const over = ref<null | 'win' | 'lose'>(null)
const lostReason = ref('')
const qref = ref<any>(null)
const hurt = ref(0) // đổi giá trị để chạy lại hiệu ứng mất tim

const comps: Record<Item['kind'], any> = { choice: QChoice, order: QOrder, hotspot: QHotspot, inbox: QInbox, call: QCall }
const needsCheck = computed(() => ['choice', 'order', 'hotspot'].includes(item.value.kind))
const progress = computed(() => mode === 'bai' ? right.value / total : Math.min(combo.value / 10, 1))
const best = computed(() => state.value.best[mode] ?? 0)

watch(item, it => { ready.value = false; shownAt = Date.now(); if (it.prompt) speak(it.prompt) }, { immediate: true })

// Phản hồi trong game chỉ một câu; giải thích đầy đủ để dành cho phần xem lại.
const firstSentence = (t?: string) => (t ?? '').match(/^.+?[.!?](?=\s|$)/)?.[0] ?? t ?? ''
const PRAISE = ['Tuyệt vời!', 'Chính xác!', 'Giỏi lắm!', 'Rất tỉnh táo!']
function onAnswer(r: { correct: boolean; detail?: any; fb?: string; fatal?: boolean; loss?: number; note?: string }) {
  const it = item.value
  answered.value++
  log({ mode, lesson, item: it.id, kind: it.kind, scam: it.scam, chapter: it.chapter, diff: it.diff, correct: r.correct, rtMs: Date.now() - shownAt, detail: r.detail, seed })
  const text = [r.note, firstSentence(r.fb || it.feedback)].filter(Boolean).join(' ')
  if (r.correct) {
    right.value++; combo.value++
    score.value += Math.round(100 * Math.min(1 + 0.25 * (combo.value - 1), 3))
    play('correct')
    fb.value = { correct: true, title: PRAISE[combo.value % PRAISE.length]!, text }
    return
  }
  combo.value = 0
  if (!wrongs.value.some(w => w.id === it.id)) wrongs.value.push(it)
  play('wrong')
  hurt.value++
  if (mode === 'vi-tien') {
    // Bỏ lọt lừa đảo thì mất tiền; nghi ngờ nhầm tình huống thật thì mất uy tín.
    if (it.scam === false) trust.value = Math.max(0, trust.value - 20)
    else wallet.value = Math.max(0, wallet.value - (r.loss || it.loss || 10_000_000))
    if (r.fatal) { wallet.value = 0; lostReason.value = 'Bạn đã mắc đòn chí mạng.' }
  } else hearts.value--
  fb.value = { correct: false, title: it.scam === false ? 'Đây là tình huống thật' : 'Chưa đúng', text }
}

function check() {
  if (!ready.value || fb.value) return
  onAnswer(qref.value.grade())
}

function proceed() {
  const it = queue.value.shift()!
  const wasWrong = !fb.value!.correct
  fb.value = null
  const dead = mode === 'vi-tien' ? wallet.value <= 0 || trust.value <= 0 : hearts.value <= 0
  if (dead) return end('lose')
  if (mode === 'bai') {
    if (wasWrong) queue.value.push(it) // câu sai quay lại cuối bài
    if (!queue.value.length) return end('win')
  } else queue.value.push(next!())
}

function end(r: 'win' | 'lose') {
  over.value = r
  if (mode === 'vi-tien' && !lostReason.value) lostReason.value = wallet.value <= 0 ? 'Ví tiền đã cạn.' : 'Uy tín về 0 vì nghi ngờ nhầm quá nhiều tình huống thật.'
  if (mode === 'bai') {
    if (r === 'win') {
      state.value.done[lesson!] = (state.value.done[lesson!] ?? 0) + 1
      finish(xpEarned.value)
    }
  } else {
    if (score.value > best.value) state.value.best[mode] = score.value
    finish(xpEarned.value)
  }
  play(r === 'win' || mode !== 'bai' ? 'done' : 'lose')
}
const xpEarned = computed(() => mode === 'bai' ? (over.value === 'win' ? (boss ? 25 : 10) + (wrongs.value.length ? 0 : 5) : 0) : Math.floor(score.value / 50))
const accuracy = computed(() => Math.round((right.value / Math.max(answered.value, 1)) * 100))
const minutes = computed(() => { const s = Math.round((Date.now() - startedAt) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` })
const newBest = computed(() => mode !== 'bai' && score.value > 0 && score.value >= best.value)
const celebrate = computed(() => over.value === 'win' || newBest.value)
const CONFETTI = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--gold)']

const quitting = ref(false)
const leave = () => router.push(mode === 'bai' ? '/' : '/thu-thach')
</script>

<template>
  <div class="player">
    <!-- Màn kết thúc -->
    <div v-if="over" class="end">
      <div v-if="celebrate" class="confetti" aria-hidden="true">
        <i v-for="k in 28" :key="k" :style="{ '--x': `${(k * 37) % 100}%`, '--d': `${(k % 7) * 90}ms`, '--r': `${k * 47}deg`, background: CONFETTI[k % CONFETTI.length] }" />
      </div>
      <Owl class="pop" :mood="celebrate || mode !== 'bai' ? 'happy' : 'sad'" :size="150" />
      <h1 v-if="mode === 'bai'" class="pop" :class="over">{{ over === 'win' ? (boss ? 'Đã hạ trùm!' : 'Hoàn thành bài học!') : 'Hết tim mất rồi' }}</h1>
      <h1 v-else class="pop">{{ newBest ? 'Kỷ lục mới!' : 'Kết thúc lượt' }}</h1>
      <p v-if="mode === 'vi-tien'" class="reason">{{ lostReason }}</p>
      <div class="stats stagger">
        <div v-if="mode === 'bai'" class="stat gold" style="--i: 0"><small>Tổng KN</small><b><Icon name="bolt" :size="20" />{{ xpEarned }}</b></div>
        <div v-else class="stat gold" style="--i: 0"><small>Điểm</small><b><Icon name="trophy" :size="20" />{{ score }}</b></div>
        <div class="stat green" style="--i: 1"><small>Chính xác</small><b><Icon name="target" :size="20" />{{ accuracy }}%</b></div>
        <div class="stat brand" style="--i: 2"><small>Thời gian</small><b><Icon name="clock" :size="20" />{{ minutes }}</b></div>
      </div>
      <p v-if="mode !== 'bai'" class="bestline">Kỷ lục: {{ Math.max(best, score) }} điểm</p>
      <details v-if="wrongs.length" class="review">
        <summary>Xem lại {{ wrongs.length }} tình huống sai</summary>
        <ul><li v-for="(w, i) in wrongs" :key="i"><b>{{ w.cat }}</b> {{ w.feedback }}</li></ul>
      </details>
      <div class="end-actions">
        <button v-if="mode === 'bai' && over === 'win'" class="btn shine" @click="leave">Tiếp tục</button>
        <template v-else>
          <button class="btn shine" @click="$router.go(0)">Chơi lại</button>
          <button class="btn ghost" @click="leave">Về trang trước</button>
        </template>
      </div>
    </div>

    <template v-else>
      <header class="bar">
        <button class="x" aria-label="Thoát" @click="quitting = true"><Icon name="close" :size="26" /></button>
        <div v-if="mode === 'vi-tien'" class="meters">
          <span class="meter"><Icon name="wallet" :size="16" class="gold-i" /><span class="track"><span class="fill gold" :style="{ width: (wallet / 50_000_000) * 100 + '%' }" /></span></span>
          <span class="meter"><Icon name="shield" :size="16" class="brand-i" /><span class="track"><span class="fill brandf" :style="{ width: trust + '%' }" /></span></span>
        </div>
        <div v-else class="track main"><span class="fill" :style="{ width: Math.max(progress * 100, 4) + '%' }" /></div>
        <span v-if="mode === 'vi-tien'" class="score"><Icon name="trophy" :size="20" />{{ score }}</span>
        <span v-else :key="hurt" class="hearts" :class="{ low: hearts === 1, hit: hurt }"><Icon name="heart" :size="24" />{{ hearts }}</span>
      </header>
      <div v-if="mode !== 'bai'" class="sub">
        <span>Điểm <b>{{ score }}</b></span>
        <Transition name="combo"><span v-if="combo > 1" :key="combo" class="combo"><Icon name="flame" :size="16" /> Chuỗi đúng ×{{ combo }}</span></Transition>
        <span>Kỷ lục <b>{{ best }}</b></span>
      </div>
      <div v-else-if="boss" class="sub"><span class="boss"><Icon name="crown" :size="18" /> Thử thách cuối chương {{ chapter.n }}</span></div>
      <div v-if="mode === 'vi-tien'" class="sub money"><span>{{ formatMoney(wallet) }}</span><span>Uy tín {{ trust }}</span></div>

      <main class="body">
        <Transition name="slide" mode="out-in">
          <component :is="comps[item.kind]" :key="(item as any).key ?? item.id" ref="qref" :item="item" :locked="!!fb" @ready="ready = $event" @answer="onAnswer" />
        </Transition>
      </main>

      <footer v-if="fb || needsCheck" class="foot" :class="fb && (fb.correct ? 'ok' : 'bad')">
        <Transition name="sheet">
          <div v-if="fb" class="fb">
            <span class="badge"><Icon :name="fb.correct ? 'check' : 'close'" :size="22" /></span>
            <div>
              <h2>{{ fb.title }}</h2>
              <p>{{ fb.text }}</p>
            </div>
          </div>
        </Transition>
        <button v-if="fb" class="btn" :class="fb.correct ? 'green' : 'red'" @click="proceed">Tiếp tục</button>
        <button v-else-if="needsCheck" class="btn" :class="{ shine: ready }" :disabled="!ready" @click="check">Kiểm tra</button>
      </footer>
    </template>

    <!-- Hỏi lại trước khi thoát giữa chừng -->
    <Transition name="modal">
      <div v-if="quitting" class="modal" @click.self="quitting = false">
        <div class="sheet">
          <Owl mood="sad" :size="96" />
          <h2>Khoan đã, bạn muốn dừng?</h2>
          <p>Tiến độ của lượt này sẽ không được lưu.</p>
          <button class="btn" @click="quitting = false">Tiếp tục chơi</button>
          <button class="btn ghost quit" @click="leave">Thoát</button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.player { min-height: 100dvh; display: flex; flex-direction: column; max-width: 640px; margin: 0 auto; }
.bar { display: flex; align-items: center; gap: 14px; padding: max(12px, env(safe-area-inset-top)) 16px 8px; }
.x { border: 0; background: none; color: var(--faint); cursor: pointer; padding: 4px; display: grid; transition: transform 160ms var(--ease), color 160ms; }
.x:active { transform: scale(0.9); color: var(--muted); }
.track { position: relative; flex: 1; height: 16px; border-radius: 8px; background: var(--locked); overflow: hidden; }
.fill { position: absolute; inset: 0 auto 0 0; border-radius: 8px; background: linear-gradient(90deg, var(--brand), color-mix(in srgb, var(--brand) 60%, #fff)); transition: width 500ms var(--spring); overflow: hidden; }
.fill::before { content: ''; position: absolute; left: 6px; right: 6px; top: 3px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.4); }
.fill::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent); transform: translateX(-100%); animation: run 2.4s ease-in-out infinite; }
@keyframes run { 60%, 100% { transform: translateX(100%); } }
.fill.gold { background: var(--gold); } .fill.brandf { background: var(--brand); }
.meters { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.meter { display: flex; align-items: center; gap: 6px; }
.meter .track { height: 12px; }
.gold-i { color: var(--gold-ink); } .brand-i { color: var(--brand); }
.hearts { display: inline-flex; align-items: center; gap: 4px; color: #e5484d; font-weight: 900; font-size: calc(18px * var(--k)); }
.hearts.hit .icon { animation: hurt 600ms var(--ease); }
.hearts.low .icon { animation: beat 0.9s ease-in-out infinite; }
@keyframes hurt { 20% { transform: scale(1.35); } 40% { transform: scale(0.85) rotate(-12deg); } 60% { transform: rotate(10deg); } }
@keyframes beat { 50% { transform: scale(1.18); } }
.score { display: inline-flex; gap: 4px; align-items: center; font-weight: 900; color: var(--gold-ink); }
.sub { display: flex; justify-content: space-between; align-items: center; padding: 0 18px; font-size: calc(14px * var(--k)); color: var(--muted); min-height: 26px; }
.sub b { color: var(--heading); }
.money { color: var(--gold-ink); }
.combo { display: inline-flex; align-items: center; gap: 4px; color: #f97316; font-weight: 900; }
.combo-enter-active { animation: pop 360ms var(--spring); }
.combo-leave-active { display: none; }
.boss { display: inline-flex; align-items: center; gap: 6px; color: var(--gold-ink); font-weight: 900; }
.body { flex: 1; display: flex; flex-direction: column; padding: 14px 16px 22px; }
.body > * { flex: 1; }

.foot { position: sticky; bottom: 0; padding: 14px 16px max(16px, env(safe-area-inset-bottom)); border-top: 2px solid var(--border); background: var(--bg); transition: background-color 240ms var(--ease), border-color 240ms; }
.foot.ok { background: var(--green-soft); border-color: transparent; }
.foot.bad { background: var(--red-soft); border-color: transparent; }
.fb { display: flex; gap: 12px; align-items: flex-start; margin-bottom: 14px; }
.badge { flex: none; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--card); animation: pop 380ms var(--spring); }
.ok .badge, .ok h2, .ok p { color: var(--green-ink); }
.bad .badge, .bad h2, .bad p { color: var(--red-ink); }
.fb h2 { font-size: calc(21px * var(--k)); }
.fb p { margin: 2px 0 0; font-size: calc(15px * var(--k)); font-weight: 700; }
.sheet-enter-active { transition: transform 300ms var(--spring), opacity 200ms; }
.sheet-enter-from { transform: translateY(24px); opacity: 0; }

.slide-enter-active { transition: transform 300ms var(--ease), opacity 220ms; }
.slide-leave-active { transition: transform 180ms var(--ease), opacity 160ms; }
.slide-enter-from { transform: translateX(36px); opacity: 0; }
.slide-leave-to { transform: translateX(-36px); opacity: 0; }

.end { position: relative; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 32px 16px max(24px, env(safe-area-inset-bottom)); text-align: center; overflow: hidden; }
.end h1 { font-size: calc(28px * var(--k)); color: var(--gold-ink); }
.end h1.lose { color: var(--red-ink); }
.reason { margin: 0; color: var(--muted); }
.confetti { position: absolute; inset: 0; pointer-events: none; }
.confetti i { position: absolute; top: -12px; left: var(--x); width: 9px; height: 14px; border-radius: 3px; animation: fall 1.9s var(--ease) var(--d) both; }
@keyframes fall { from { transform: translateY(0) rotate(0); opacity: 1; } to { transform: translateY(70vh) rotate(var(--r)); opacity: 0; } }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; width: 100%; margin-top: 8px; }
.stat { border: 2px solid var(--c); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; background: var(--card); }
.stat small { background: var(--c); color: #fff; font-size: calc(12px * var(--k)); font-weight: 900; text-transform: uppercase; padding: 4px 0; letter-spacing: 0.5px; }
.stat b { display: inline-flex; align-items: center; justify-content: center; gap: 4px; padding: 10px 0; color: var(--c); font-size: calc(18px * var(--k)); }
.stat.gold { --c: var(--gold-ink); } .stat.green { --c: var(--green); } .stat.brand { --c: var(--brand); }
.bestline { margin: 0; color: var(--muted); }
.review { width: 100%; text-align: left; border: 2px solid var(--border); border-radius: 16px; padding: 10px 14px; font-size: calc(15px * var(--k)); background: var(--card); }
.review summary { cursor: pointer; color: var(--brand); font-weight: 900; }
.review li { margin: 8px 0; font-weight: 600; }
.end-actions { width: 100%; display: flex; flex-direction: column; gap: 12px; margin-top: auto; }

.modal { position: fixed; inset: 0; background: rgba(11, 34, 38, 0.55); display: flex; align-items: flex-end; z-index: 10; }
.modal .sheet { width: 100%; max-width: 640px; margin: 0 auto; background: var(--card); border-radius: 24px 24px 0 0; padding: 20px 16px max(20px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
.modal p { margin: 0 0 6px; color: var(--muted); }
.quit { --ink: var(--red-ink); }
.modal-enter-active, .modal-leave-active { transition: opacity 200ms; }
.modal-enter-active .sheet { transition: transform 320ms var(--ease); }
.modal-leave-active .sheet { transition: transform 180ms var(--ease); }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .sheet, .modal-leave-to .sheet { transform: translateY(100%); }
</style>
