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

// Hàng đợi câu hỏi
const queue = ref<Item[]>([])
let next: (() => Item) | null = null
if (mode === 'bai') queue.value = buildLesson(chap, node, boss, seed)
else { next = challengeStream(seed); queue.value = [next(), next()] }
const total = queue.value.length
const item = computed(() => queue.value[0]!)

// Trạng thái lượt chơi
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
const fb = ref<null | { correct: boolean; title: string; text: string; extra?: string[] }>(null)
const over = ref<null | 'win' | 'lose'>(null)
const lostReason = ref('')
const qref = ref<any>(null)

const comps: Record<Item['kind'], any> = { choice: QChoice, order: QOrder, hotspot: QHotspot, inbox: QInbox, call: QCall }
const needsCheck = computed(() => ['choice', 'order', 'hotspot'].includes(item.value.kind))
const progress = computed(() => mode === 'bai' ? right.value / total : Math.min(combo.value / 10, 1))
const best = computed(() => state.value.best[mode] ?? 0)

watch(item, it => { ready.value = false; shownAt = Date.now(); if (it.prompt) speak(it.prompt) }, { immediate: true })

const PRAISE = ['Tuyệt vời!', 'Chính xác!', 'Giỏi lắm!', 'Rất tỉnh táo!']
function onAnswer(r: { correct: boolean; detail?: any; fb?: string; fatal?: boolean; loss?: number }) {
  const it = item.value
  answered.value++
  log({ mode, lesson, item: it.id, kind: it.kind, scam: it.scam, chapter: it.chapter, diff: it.diff, correct: r.correct, rtMs: Date.now() - shownAt, detail: r.detail, seed })
  const extra = it.kind === 'hotspot' ? (it.cues ?? []).map(c => `“${it.message!.slice(c.start, c.end)}”: ${c.why}`) : undefined
  const text = [r.fb, it.feedback].filter(Boolean).join(' ')
  if (r.correct) {
    right.value++; combo.value++
    score.value += Math.round(100 * Math.min(1 + 0.25 * (combo.value - 1), 3))
    play('correct')
    fb.value = { correct: true, title: PRAISE[combo.value % PRAISE.length]!, text, extra }
    return
  }
  combo.value = 0
  if (!wrongs.value.some(w => w.id === it.id)) wrongs.value.push(it)
  play('wrong')
  if (mode === 'vi-tien') {
    // Bỏ lọt lừa đảo thì mất tiền; nghi ngờ nhầm tình huống thật thì mất uy tín.
    if (it.scam === false) trust.value = Math.max(0, trust.value - 20)
    else wallet.value = Math.max(0, wallet.value - (r.loss || it.loss || 10_000_000))
    if (r.fatal) { wallet.value = 0; lostReason.value = 'Bạn đã mắc đòn chí mạng.' }
  } else hearts.value--
  fb.value = { correct: false, title: it.scam === false ? 'Đây là tình huống thật' : 'Chưa đúng', text, extra }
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
    if (wasWrong) queue.value.push(it) // như Duolingo: câu sai quay lại cuối bài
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

const quitting = ref(false)
const leave = () => router.push(mode === 'bai' ? '/' : '/thu-thach')
</script>

<template>
  <div class="player">
    <!-- Màn kết thúc -->
    <div v-if="over" class="end pop">
      <Owl :mood="over === 'win' || mode !== 'bai' ? 'happy' : 'sad'" :size="140" />
      <h1 v-if="mode === 'bai'" :class="over">{{ over === 'win' ? (boss ? 'Đã hạ trùm!' : 'Hoàn thành bài học!') : 'Hết tim mất rồi' }}</h1>
      <h1 v-else>{{ newBest ? 'Kỷ lục mới!' : 'Kết thúc lượt' }}</h1>
      <p v-if="mode === 'vi-tien'" class="reason">{{ lostReason }}</p>
      <div class="stats">
        <div v-if="mode === 'bai'" class="stat gold"><small>Tổng KN</small><b>⚡ {{ xpEarned }}</b></div>
        <div v-else class="stat gold"><small>Điểm</small><b>🏆 {{ score }}</b></div>
        <div class="stat green"><small>Chính xác</small><b>🎯 {{ accuracy }}%</b></div>
        <div class="stat blue"><small>Thời gian</small><b>⏱ {{ minutes }}</b></div>
      </div>
      <p v-if="mode !== 'bai'" class="bestline">Kỷ lục: {{ Math.max(best, score) }} điểm</p>
      <details v-if="wrongs.length" class="review">
        <summary>Xem lại {{ wrongs.length }} tình huống sai</summary>
        <ul><li v-for="(w, i) in wrongs" :key="i"><b>{{ w.cat }}</b> {{ w.feedback }}</li></ul>
      </details>
      <div class="end-actions">
        <template v-if="mode === 'bai' && over === 'win'">
          <button class="btn" @click="leave">Tiếp tục</button>
        </template>
        <template v-else>
          <button class="btn" @click="$router.go(0)">Chơi lại</button>
          <button class="btn ghost" @click="leave">Về trang trước</button>
        </template>
      </div>
    </div>

    <template v-else>
      <header class="bar">
        <button class="x" aria-label="Thoát" @click="quitting = true">✕</button>
        <div v-if="mode === 'vi-tien'" class="meters">
          <span class="meter"><i>💰</i><span class="track"><span class="fill gold" :style="{ width: (wallet / 50_000_000) * 100 + '%' }" /></span></span>
          <span class="meter"><i>🛡️</i><span class="track"><span class="fill blue" :style="{ width: trust + '%' }" /></span></span>
        </div>
        <div v-else class="track main"><span class="fill" :style="{ width: progress * 100 + '%' }" /></div>
        <span v-if="mode === 'vi-tien'" class="score">{{ score }}</span>
        <span v-else-if="mode !== 'bai'" class="hearts" :class="{ low: hearts === 1 }">❤️ {{ hearts }}</span>
        <span v-else class="hearts">❤️ {{ hearts }}</span>
      </header>
      <div v-if="mode !== 'bai'" class="sub">
        <span>Điểm <b>{{ score }}</b></span>
        <span v-if="combo > 1" class="combo pop" :key="combo">🔥 Chuỗi đúng ×{{ combo }}</span>
        <span>Kỷ lục <b>{{ best }}</b></span>
      </div>
      <div v-else-if="boss" class="sub"><span class="boss">👑 Thử thách cuối chương {{ chapter.n }}</span></div>
      <div v-if="mode === 'vi-tien'" class="sub money"><span>{{ formatMoney(wallet) }}</span><span>Uy tín {{ trust }}</span></div>

      <main class="body">
        <Transition name="slide" mode="out-in">
          <component :is="comps[item.kind]" :key="(item as any).key ?? item.id" ref="qref" :item="item" :locked="!!fb" @ready="ready = $event" @answer="onAnswer" />
        </Transition>
      </main>

      <footer v-if="fb || needsCheck" class="foot" :class="fb && (fb.correct ? 'ok' : 'bad')">
        <Transition name="sheet">
          <div v-if="fb" class="fb">
            <div class="fb-head">
              <span class="badge">{{ fb.correct ? '✓' : '✕' }}</span>
              <h2>{{ fb.title }}</h2>
            </div>
            <div class="fb-text" data-lenis-prevent>
              <p>{{ fb.text }}</p>
              <ul v-if="fb.extra?.length"><li v-for="(e, i) in fb.extra" :key="i">{{ e }}</li></ul>
            </div>
          </div>
        </Transition>
        <button v-if="fb" class="btn" :class="{ red: !fb.correct }" @click="proceed">Tiếp tục</button>
        <button v-else-if="needsCheck" class="btn" :disabled="!ready" @click="check">Kiểm tra</button>
      </footer>
    </template>

    <!-- Hỏi lại trước khi thoát giữa chừng -->
    <Transition name="fade">
      <div v-if="quitting" class="modal" @click.self="quitting = false">
        <div class="sheet pop">
          <Owl mood="sad" :size="90" />
          <h2>Khoan đã, bạn muốn dừng?</h2>
          <p>Tiến độ của lượt này sẽ không được lưu.</p>
          <button class="btn blue" @click="quitting = false">Tiếp tục chơi</button>
          <button class="btn ghost red-ink" @click="leave">Thoát</button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.player { min-height: 100dvh; display: flex; flex-direction: column; max-width: 640px; margin: 0 auto; }
.bar { display: flex; align-items: center; gap: 14px; padding: max(14px, env(safe-area-inset-top)) 16px 8px; }
.x { border: 0; background: none; font-size: 22px; color: var(--faint); cursor: pointer; padding: 4px; }
.track { position: relative; flex: 1; height: 16px; border-radius: 8px; background: var(--locked); overflow: hidden; }
.fill { position: absolute; inset: 0 auto 0 0; border-radius: 8px; background: var(--green); transition: width 400ms var(--ease); }
.fill::after { content: ''; position: absolute; left: 8px; right: 8px; top: 4px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.35); }
.fill.gold { background: var(--gold); } .fill.blue { background: var(--blue); }
.meters { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.meter { display: flex; align-items: center; gap: 6px; }
.meter i { font-style: normal; font-size: 14px; }
.meter .track { height: 12px; }
.hearts { color: var(--red); font-weight: 900; white-space: nowrap; }
.hearts.low { animation: pulse 1s infinite; }
@keyframes pulse { 50% { transform: scale(1.15); } }
.score { font-weight: 900; color: var(--gold-lip); }
.sub { display: flex; justify-content: space-between; align-items: center; padding: 0 18px; font-size: 14px; color: var(--muted); min-height: 24px; }
.sub b { color: var(--heading); }
.money { color: var(--gold-lip); }
.combo { color: var(--orange); font-weight: 900; }
.boss { color: var(--purple); font-weight: 900; }
.body { flex: 1; display: flex; flex-direction: column; padding: 16px 16px 24px; }
.body > * { flex: 1; }

.foot { position: sticky; bottom: 0; padding: 14px 16px max(16px, env(safe-area-inset-bottom)); border-top: 2px solid var(--border); background: var(--bg); transition: background-color 200ms; }
.foot.ok { background: var(--green-soft); border-color: transparent; }
.foot.bad { background: var(--red-soft); border-color: transparent; }
.fb { margin-bottom: 14px; }
.fb-head { display: flex; align-items: center; gap: 10px; }
.badge { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: #fff; font-weight: 900; }
.ok .badge, .ok h2 { color: var(--green-lip); }
.bad .badge, .bad h2 { color: var(--red-lip); }
.fb h2 { font-size: 22px; }
.fb-text { max-height: 34dvh; overflow-y: auto; font-size: 15px; font-weight: 600; }
.ok .fb-text { color: var(--green-lip); } .bad .fb-text { color: var(--red-lip); }
.fb-text p { margin: 8px 0 0; }
.fb-text ul { margin: 6px 0 0; padding-left: 18px; }
.sheet-enter-active { transition: transform 260ms var(--ease), opacity 200ms; }
.sheet-enter-from { transform: translateY(24px); opacity: 0; }

.slide-enter-active, .slide-leave-active { transition: transform 220ms var(--ease), opacity 180ms; }
.slide-enter-from { transform: translateX(32px); opacity: 0; }
.slide-leave-to { transform: translateX(-32px); opacity: 0; }

.end { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 32px 16px max(24px, env(safe-area-inset-bottom)); text-align: center; }
.end h1 { font-size: 28px; color: var(--gold-lip); }
.end h1.lose { color: var(--red-lip); }
.reason { margin: 0; color: var(--muted); }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; width: 100%; margin-top: 8px; }
.stat { border: 2px solid var(--c); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; }
.stat small { background: var(--c); color: #fff; font-size: 12px; font-weight: 900; text-transform: uppercase; padding: 4px 0; }
.stat b { padding: 10px 0; color: var(--c); font-size: 18px; }
.stat.gold { --c: var(--gold); } .stat.green { --c: var(--green); } .stat.blue { --c: var(--blue); }
.bestline { margin: 0; color: var(--muted); }
.review { width: 100%; text-align: left; border: 2px solid var(--border); border-radius: 16px; padding: 10px 14px; font-size: 15px; }
.review summary { cursor: pointer; color: var(--blue); font-weight: 800; }
.review li { margin: 8px 0; font-weight: 600; }
.end-actions { width: 100%; display: flex; flex-direction: column; gap: 12px; margin-top: auto; }

.modal { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); display: flex; align-items: flex-end; z-index: 10; }
.modal .sheet { width: 100%; background: var(--bg); border-radius: 20px 20px 0 0; padding: 20px 16px max(20px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
.modal p { margin: 0 0 6px; color: var(--muted); }
.red-ink { --ink: var(--red); }
.fade-enter-active, .fade-leave-active { transition: opacity 180ms; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
