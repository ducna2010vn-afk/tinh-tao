<script setup lang="ts">
import type { Mood } from '~/components/Vet.vue'
import { CHAPTERS, NODES, formatMoney, lessonStatus, type Item } from '~/utils/course'
import { buildLesson, buildPractice, challengeStream } from '~/utils/lessons'
import QChoice from '~/components/QChoice.vue'
import QOrder from '~/components/QOrder.vue'
import QHotspot from '~/components/QHotspot.vue'
import QInbox from '~/components/QInbox.vue'
import QCall from '~/components/QCall.vue'

// Một trang cho bài học (?bai=chương-nút), ôn câu sai (?che-do=on-tap) và thử thách (?che-do=mot-mang|ba-mang|vi-tien).
const route = useRoute()
const router = useRouter()
const { state, finish, log, streakNow, boostLeft, maybeBoost } = useStore()
const { play, speak } = useSound()

const lesson = route.query.bai as string | undefined
const mode = (route.query['che-do'] as string) || 'bai'
const [chap, node] = (lesson ?? '1-0').split('-').map(Number) as [number, number]
const chapter = CHAPTERS[chap - 1] ?? CHAPTERS[0]
const boss = NODES[node] === 'trum'
const seed = Date.now() % 1e9

const queue = ref<Item[]>([])
let next: (() => Item) | null = null
const lessonMode = mode === 'bai' || mode === 'on-tap' // có điểm kết thúc, 5 tim, câu sai quay lại
const age = state.value.profile?.age
if (mode === 'on-tap') queue.value = buildPractice(state.value.wrong, seed)
else if (mode === 'bai') queue.value = buildLesson(chap, node, boss, seed, age)
else { next = challengeStream(seed, age); queue.value = [next(), next()] }
if (!queue.value.length) queue.value = buildLesson(1, 0, false, seed, age) // danh sách ôn trống hoặc mã cũ không còn
const isBoss = mode === 'bai' && !!queue.value[0]?.id.startsWith('boss')
const total = queue.value.length
const item = computed(() => queue.value[0]!)

const hearts = ref(mode === 'mot-mang' ? 1 : mode === 'ba-mang' ? 3 : 5)
const wallet = ref(50_000_000)
const trust = ref(100)
const score = ref(0)
const combo = ref(0)
const right = ref(0)
const answered = ref(0)
// Mở bài bằng đường link khi bài còn khóa (đã đăng nhập): quay về lộ trình. Phiên đăng nhập có thể tải xong sau trang, nên theo dõi.
const { user } = useAccount()
watch(user, u => { if (mode === 'bai' && lesson && u && !answered.value && lessonStatus(lesson, state.value.done, true) === 'locked') navigateTo('/', { replace: true }) }, { immediate: true })
const seen = new Map<string, number>() // số lần mỗi câu đã hiện trong lượt (câu sai quay lại = lần 2)
const wrongs = ref<Item[]>([])
const startedAt = Date.now()
let shownAt = Date.now()

const ready = ref(false)
const fb = ref<null | { correct: boolean; title: string; text: string }>(null)
const over = ref<null | 'win' | 'lose'>(null)
const lostReason = ref('')
const qref = ref<any>(null)
const hurt = ref(0) // đổi giá trị để chạy lại hiệu ứng mất tim

const comps: Record<Item['kind'], any> = { choice: QChoice, order: QOrder, hotspot: QHotspot, inbox: QInbox, call: QCall, branch: QCall }
const needsCheck = computed(() => ['choice', 'order', 'hotspot'].includes(item.value?.kind ?? ''))
const progress = computed(() => lessonMode ? right.value / total : Math.min(combo.value / 10, 1))
const best = computed(() => state.value.best[mode] ?? 0)


// Phản hồi trong game chỉ một câu; giải thích đầy đủ để dành cho phần xem lại.
const firstSentence = (t?: string) => (t ?? '').match(/^.+?[.!?](?=\s|$)/)?.[0] ?? t ?? ''
const PRAISE = ['Tuyệt vời!', 'Chính xác!', 'Giỏi lắm!', 'Rất cảnh giác!']
// Vẹt Ớt ló ra động viên, không quá dày: cách nhau ít nhất 3 câu, trừ mốc chuỗi đúng.
const VET_GOOD = ['Tuyệt vời!', 'Mắt tinh thật!', 'Quá đỉnh!', 'Kẻ gian hết đường!', 'Cảnh giác lắm!', 'Cứ thế nhé!']
const VET_BAD = ['Không sao, thử lại nhé!', 'Đọc chậm lại một chút!', 'Lần sau sẽ nhận ra!', 'Ai cũng có lúc nhầm mà!']
const vetLine = ref<{ text: string; mood: Mood } | null>({ text: isBoss ? 'Trùm đây rồi! Bình tĩnh nhé.' : lessonMode ? 'Bắt đầu nào! Đọc kỹ nhé.' : 'Phá kỷ lục nào!', mood: isBoss ? 'determined' : 'wave' })
let sinceVet = 0, vetTimer: ReturnType<typeof setTimeout> | undefined
function vetSay(text: string, mood: Mood) {
  vetLine.value = { text, mood }; sinceVet = 0
  clearTimeout(vetTimer); vetTimer = setTimeout(() => (vetLine.value = null), 2200)
}
vetTimer = setTimeout(() => (vetLine.value = null), 2200)
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)]!
function onAnswer(r: { correct: boolean; detail?: any; fb?: string; fatal?: boolean; loss?: number; note?: string }) {
  const it = item.value
  answered.value++
  const attempt = (seen.get(it.id) ?? 0) + 1; seen.set(it.id, attempt)
  // Mỗi quyết định: đúng/sai, thời gian, lần thử thứ mấy, số câu đã làm trong lượt, tim/chuỗi đúng lúc đó, có hỏi người thân không.
  log({
    mode, lesson, item: it.id, kind: it.kind, scam: it.scam, chapter: it.chapter, diff: it.diff, correct: r.correct, rtMs: Date.now() - shownAt,
    attempt, trial: answered.value, hearts: hearts.value, combo: combo.value, advice: advice.value || undefined, timeout: !!r.detail?.timeout,
    fatal: !!r.fatal, slow: !!state.value.profile?.slow, detail: r.detail, seed,
  })
  const text = [r.note, firstSentence(r.fb || it.feedback)].filter(Boolean).join(' ')
  if (r.correct) {
    right.value++; combo.value++
    if (mode === 'on-tap') state.value.wrong = state.value.wrong.filter(id => id !== it.id) // ôn đúng thì gạch khỏi danh sách
    if (helped) { score.value += 30; helped = false }
    score.value += Math.round(100 * Math.min(1 + 0.25 * (combo.value - 1), 3)) * (boostLeft.value > 0 ? 2 : 1) // đang nhân đôi điểm
    play('correct')
    sinceVet++
    if ([3, 5, 8, 12, 20].includes(combo.value)) { play('combo'); vetSay(`${combo.value} câu đúng liền!`, 'happy') }
    else if (sinceVet >= 3 && Math.random() < 0.35) vetSay(pick(VET_GOOD), 'happy')
    fb.value = { correct: true, title: PRAISE[combo.value % PRAISE.length]!, text }
    return
  }
  combo.value = 0
  if (!wrongs.value.some(w => w.id === it.id)) wrongs.value.push(it)
  if (!state.value.wrong.includes(it.id)) state.value.wrong.push(it.id)
  helped = false
  play('wrong')
  if (++sinceVet >= 3 && Math.random() < 0.5) vetSay(pick(VET_BAD), 'sad')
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

// Đếm lượt để câu sai quay lại (kể cả khi chỉ còn đúng câu đó) luôn được dựng lại từ đầu.
const turn = ref(0)
watch([item, turn], ([it]) => { if (!it) return; ready.value = false; shownAt = Date.now(); if (it.prompt) speak(it.prompt) }, { immediate: true }) // hàng đợi rỗng khi vừa xong câu cuối
function proceed() {
  if (!fb.value || over.value) return // chạm đúp nút Tiếp tục
  turn.value++
  const it = queue.value.shift()!
  const wasWrong = !fb.value.correct
  fb.value = null
  const dead = mode === 'vi-tien' ? wallet.value <= 0 || trust.value <= 0 : hearts.value <= 0
  if (dead) return end('lose')
  advice.value = ''
  if (lessonMode) {
    if (wasWrong && !isBoss) queue.value.push(it) // câu sai quay lại cuối bài (ải trùm thì đi tiếp theo kịch bản)
    if (!queue.value.length) return end('win')
  } else queue.value.push(next!())
}

// Màn kết thúc: vẹt hiện ở tư thế nghỉ, đổi sang tâm trạng thật khi đã đứng yên; số liệu đếm dần lên theo từng ô.
const startBest = state.value.best[mode] ?? 0
const endMood = ref<Mood>('idle')
const shown = reactive({ a: 0, b: 0 })
const endTitle = computed(() => lessonMode
  ? (over.value === 'win' ? (mode === 'on-tap' ? 'Ôn tập xong!' : boss ? 'Đã hạ trùm!' : 'Hoàn thành bài học!') : 'Hết tim mất rồi')
  : (newBest.value ? 'Kỷ lục mới!' : 'Hết mạng rồi'))
const endSub = computed(() => {
  if (lessonMode) return over.value === 'win'
    ? (boss ? 'Kẻ gian không lừa được bạn.' : `Bạn nhận ra đúng ${right.value}/${answered.value} tình huống.`)
    : 'Không sao cả. Ôn lại tình huống sai rồi thử lần nữa nhé.'
  return newBest.value ? (startBest ? `Vượt kỷ lục cũ ${startBest} điểm.` : 'Kỷ lục đầu tiên của bạn!') : `Còn ${Math.max(1, startBest - score.value + 1)} điểm nữa là phá kỷ lục.`
})
function countUp(key: 'a' | 'b', to: number, delay: number, ms = 700) {
  setTimeout(() => {
    const t0 = performance.now()
    const step = (now: number) => { const k = Math.min(1, (now - t0) / ms); shown[key] = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step) }
    requestAnimationFrame(step)
  }, delay)
}

// Kết thúc: (thua) vỡ màn hình → (lượt đầu trong ngày) lửa streak → kết quả.
const phase = ref<'shatter' | 'streak' | 'boost' | 'result'>('result')
const endMult = ref(1) // KN bài này được nhân đôi (thưởng đang chạy lúc xong bài)
const granted = ref(false) // bài này vừa được tặng thưởng nhân đôi
const afterStreak = () => { phase.value = granted.value ? 'boost' : 'result'; if (!granted.value) play(over.value === 'win' || newBest.value ? 'done' : 'lose') }
// phase mặc định đã là 'result' nên phải theo dõi cả over (thắng không qua màn chuỗi ngày thì phase không đổi)
let endShown = false
watch([over, phase], ([o, p]) => {
  if (!o || p !== 'result' || endShown) return
  endShown = true
  setTimeout(() => (endMood.value = celebrate.value ? 'happy' : 'sad'), 650)
  countUp('a', lessonMode ? xpEarned.value : score.value, 900)
  countUp('b', accuracy.value, 1040)
})
let firstToday = false
function end(r: 'win' | 'lose') {
  endMult.value = boostLeft.value > 0 ? 2 : 1
  over.value = r
  // Tóm tắt cả lượt chơi: dùng cho tỉ lệ hoàn thành, thời lượng, điểm.
  log({ type: 'session', mode, lesson, outcome: r, durMs: Date.now() - startedAt, n: answered.value, right: right.value, score: score.value, hearts: hearts.value, helps: 2 - helpLeft.value, seed })
  vetLine.value = null
  if (mode === 'vi-tien' && !lostReason.value) lostReason.value = wallet.value <= 0 ? 'Ví tiền đã cạn.' : 'Uy tín về 0 vì nghi ngờ nhầm quá nhiều tình huống thật.'
  if (mode === 'bai' && r === 'win') state.value.done[lesson!] = (state.value.done[lesson!] ?? 0) + 1
  if (!lessonMode && score.value > best.value) state.value.best[mode] = score.value
  firstToday = finish(xpEarned.value)
  // Bài tốt (không sai hoặc đúng từ 80%) có thể được tặng 10 phút nhân đôi điểm; bài tốt đầu tiên trong ngày thì chắc chắn.
  granted.value = lessonMode && r === 'win' && maybeBoost(!wrongs.value.length || accuracy.value >= 80)
  const after = () => { if (firstToday) { phase.value = 'streak'; play('fire') } else afterStreak() }
  if (r === 'lose') { phase.value = 'shatter'; play('shatter'); setTimeout(() => play('lose'), 500); setTimeout(after, 1500) }
  else after()
}
// Mảnh vỡ: tam giác từ điểm va chạm ra mép màn hình.
const SHARDS = Array.from({ length: 14 }, (_, i) => {
  const pt = (k: number) => { const t = ((k % 14) + 0.3) / 14 * 4, s = Math.floor(t), f = (t - s) * 100; return s === 0 ? [f, 0] : s === 1 ? [100, f] : s === 2 ? [100 - f, 100] : [0, 100 - f] }
  const [a, b] = [pt(i), pt(i + 1)]
  return { pts: `50,46 ${a[0]},${a[1]} ${b[0]},${b[1]}`, line: a, dx: (Math.random() - 0.5) * 60, r: (Math.random() - 0.5) * 120, d: Math.random() * 180 }
})
// 7 ô ngày của tuần này (T2 → CN): sáng các ngày đã qua thuộc chuỗi hiện tại.
const weekDays = computed(() => {
  const t = (new Date().getDay() + 6) % 7 // 0 = thứ Hai
  return ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d, i) => ({ d, on: i <= t && t - i < streakNow.value, today: i === t }))
})
const xpEarned = computed(() => endMult.value * (lessonMode ? (over.value === 'win' ? (boss ? 25 : 10) + (wrongs.value.length ? 0 : 5) : 0) : Math.floor(score.value / 50)))
const accuracy = computed(() => Math.round((right.value / Math.max(answered.value, 1)) * 100))
const minutes = computed(() => { const s = Math.round((Date.now() - startedAt) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` })
const newBest = computed(() => !lessonMode && score.value > 0 && score.value >= best.value)
const celebrate = computed(() => over.value === 'win' || newBest.value)
const CONFETTI = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--gold)']

const quitting = ref(false)
const leave = () => router.push(mode === 'bai' ? '/' : '/thu-thach')

// Gọi người thân: gửi tình huống (không kèm đáp án) qua link, rồi tự bấm lại lời khuyên nhận được.
const helpLeft = ref(2)
// Bỏ dở giữa chừng cũng là dữ liệu (tỉ lệ bỏ cuộc theo chương/độ khó).
onBeforeUnmount(() => { if (!over.value && answered.value) log({ type: 'session', mode, lesson, outcome: 'quit', durMs: Date.now() - startedAt, n: answered.value, right: right.value, score: score.value, hearts: hearts.value, helps: 2 - helpLeft.value, seed }) })
const helping = ref<0 | 1 | 2>(0) // 0 đóng, 1 gửi link, 2 chọn lời khuyên
const advice = ref('')
const copied = ref(false)
let helped = false
const canHelp = computed(() => helpLeft.value > 0 && !fb.value && !advice.value && ['hotspot', 'inbox', 'call', 'branch'].includes(item.value?.kind ?? ''))
// Link ngắn /h/<mã> (máy chủ lưu tình huống, có thẻ xem trước khi gửi qua Zalo/Messenger); mất mạng thì dùng link dài cũ.
async function helpLink() {
  const it = item.value, st = it.steps?.[0]
  const d = { k: it.kind !== 'inbox' && it.kind !== 'hotspot' && st?.via !== 'msg' ? 'call' : 'msg', c: st?.channel ?? it.channel, s: st?.sender ?? it.sender ?? it.caller?.name, m: it.message ?? st?.say, x: it.ctx }
  try { const r = await $fetch<{ id: string }>('/api/help', { method: 'POST', body: d }); return `${location.origin}/h/${r.id}` }
  catch { return `${location.origin}/hoi#${encodeURIComponent(JSON.stringify(d))}` }
}
async function shareHelp() {
  const url = await helpLink(), text = 'Mình đang gặp tình huống này, xem giúp mình có phải lừa đảo không?'
  try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); copied.value = true } } catch { /* người dùng hủy chia sẻ */ }
  helping.value = 2
}
function gotAdvice(a: string) {
  advice.value = a; helping.value = 0; helpLeft.value--; helped = a !== 'Không liên lạc được'
  log({ type: 'help', item: item.value.id, advice: a, seed })
}
</script>

<template>
  <div class="player" :class="{ play: !over }">
    <!-- Màn lửa streak -->
    <div v-if="over && phase === 'streak'" class="streak">
      <div class="flame"><Icon name="flame" :size="150" /><span class="spark s1" /><span class="spark s2" /><span class="spark s3" /></div>
      <b class="count">{{ streakNow }}</b>
      <h1>ngày liên tiếp!</h1>
      <div class="week"><span v-for="(w, i) in weekDays" :key="i" :class="{ on: w.on, today: w.today }" :style="{ '--i': i }"><i><Icon v-if="w.on" name="check" :size="16" /></i>{{ w.d }}</span></div>
      <VetSay text="Giữ lửa ngày mai nhé!" />
      <button class="btn gold shine" @click="afterStreak">Tiếp tục</button>
    </div>

    <!-- Màn kết thúc: vẹt trồi lên → tiêu đề → lời nhắn → số liệu lần lượt đếm lên → nút trượt lên (kiểu Duolingo) -->
    <div v-else-if="over && phase === 'result'" class="end" :class="over">
      <div v-if="celebrate" class="confetti" aria-hidden="true">
        <i v-for="k in 28" :key="k" :style="{ '--x': `${(k * 37) % 100}%`, '--d': `${500 + (k % 7) * 90}ms`, '--r': `${k * 47}deg`, background: CONFETTI[k % CONFETTI.length] }" />
      </div>
      <div class="stage"><Vet :mood="endMood" :size="150" /></div>
      <h1 class="e-title" :class="celebrate ? 'win' : 'lose'">{{ endTitle }}</h1>
      <p class="e-sub">{{ endSub }}</p>
      <p v-if="mode === 'vi-tien'" class="reason e-sub">{{ lostReason }}</p>
      <div class="stats">
        <div v-if="lessonMode" class="stat gold" style="--i: 0"><small>{{ endMult > 1 ? 'KN ×2' : 'Tổng KN' }}</small><b><Icon name="bolt" :size="20" />{{ shown.a }}</b></div>
        <div v-else class="stat gold" style="--i: 0"><small>Điểm</small><b><Icon name="trophy" :size="20" />{{ shown.a }}</b></div>
        <div class="stat green" style="--i: 1"><small>Chính xác</small><b><Icon name="target" :size="20" />{{ shown.b }}%</b></div>
        <div class="stat brand" style="--i: 2"><small>Thời gian</small><b><Icon name="clock" :size="20" />{{ minutes }}</b></div>
      </div>
      <p v-if="!lessonMode" class="bestline e-late">Kỷ lục: {{ Math.max(best, score) }} điểm</p>
      <details v-if="wrongs.length" class="review e-late">
        <summary>Xem lại {{ wrongs.length }} tình huống sai</summary>
        <ul><li v-for="(w, i) in wrongs" :key="i"><b>{{ w.cat }}</b> {{ w.feedback }}</li></ul>
      </details>
      <div class="end-actions">
        <button v-if="lessonMode && over === 'win'" class="btn shine" @click="leave">Tiếp tục</button>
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
        <BoostChip />
        <button v-if="canHelp" class="helpbtn" aria-label="Gọi người thân" @click="helping = 1"><Icon name="phone" :size="20" /><span>Hỏi người thân</span><b>{{ helpLeft }}</b></button>
      </header>
      <div v-if="!lessonMode" class="sub">
        <span>Điểm <b>{{ score }}</b></span>
        <Transition name="combo"><span v-if="combo > 1" :key="combo" class="combo"><Icon name="flame" :size="16" /> Chuỗi đúng ×{{ combo }}</span></Transition>
        <span>Kỷ lục <b>{{ best }}</b></span>
      </div>
      <div v-else-if="boss || mode === 'on-tap'" class="sub"><span class="boss"><Icon :name="boss ? 'crown' : 'target'" :size="18" /> {{ mode === 'on-tap' ? 'Ôn lại câu đã sai' : isBoss ? queue[0]?.cat : `Thử thách cuối chương ${chapter.n}` }}</span></div>
      <div v-if="mode === 'vi-tien'" class="sub money"><span>{{ formatMoney(wallet) }}</span><span>Uy tín {{ trust }}</span></div>

      <main class="body" :class="{ chk: needsCheck }">
        <Transition name="slide" mode="out-in">
          <component :is="comps[item.kind]" v-if="item" :key="`${(item as any).key ?? item.id}-${turn}`" ref="qref" :item="item" :locked="!!fb" :paused="helping > 0" @ready="ready = $event" @answer="onAnswer" />
        </Transition>
        <p v-if="advice" class="advice pop"><Icon name="user" :size="18" /> Người thân bảo: <b>{{ advice }}</b>. Quyết định vẫn là của bạn.</p>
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

    <!-- Màn thưởng nhân đôi điểm (sau chuỗi ngày, trước kết quả) -->
    <Transition name="shatter-out"><BoostScreen v-if="over && phase === 'boost'" @done="phase = 'result'" /></Transition>

    <!-- Vỡ màn hình khi thua -->
    <Transition name="shatter-out">
    <div v-if="phase === 'shatter'" class="shatter" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <polygon v-for="(s, i) in SHARDS" :key="i" class="shard" :points="s.pts" :style="{ '--dx': `${s.dx}px`, '--r': `${s.r}deg`, '--d': `${s.d}ms` }" />
        <line v-for="(s, i) in SHARDS" :key="'l' + i" class="crack" x1="50" y1="46" :x2="s.line[0]" :y2="s.line[1]" />
      </svg>
      <VetSay class="lose-vet" :text="lessonMode ? 'Ối! Hết tim mất rồi…' : 'Ối! Thua mất rồi…'" mood="sad" :size="110" />
    </div>
    </Transition>

    <!-- Vẹt Ớt ló ra trong lúc chơi -->
    <Transition name="vetpop"><VetSay v-if="vetLine && !over" :key="vetLine.text" class="vet-pop" :text="vetLine.text" :mood="vetLine.mood" /></Transition>

    <!-- Gọi người thân -->
    <Transition name="modal">
      <div v-if="helping" class="modal" @click.self="helping = 0">
        <div class="sheet">
          <Vet :size="80" mood="think" />
          <template v-if="helping === 1">
            <h2>Hỏi người thân</h2>
            <p>Gửi tình huống này cho con cháu, bạn bè qua Zalo. Đồng hồ đang dừng.</p>
            <button class="btn shine" @click="shareHelp"><Icon name="forward" :size="20" /> Gửi tình huống</button>
            <button class="btn ghost" @click="helping = 2">Đã hỏi trực tiếp</button>
          </template>
          <template v-else>
            <h2>Người thân bảo gì?</h2>
            <p>{{ copied ? 'Đã chép link, dán vào Zalo để gửi. ' : '' }}Bấm đúng lời khuyên bạn nhận được.</p>
            <button class="btn red" @click="gotAdvice('Lừa đảo')"><Icon name="warn" :size="20" /> Bảo là lừa đảo</button>
            <button class="btn green" @click="gotAdvice('An toàn')"><Icon name="shield" :size="20" /> Bảo là an toàn</button>
            <button class="btn ghost" @click="gotAdvice('Không liên lạc được')">Không liên lạc được</button>
          </template>
        </div>
      </div>
    </Transition>

    <!-- Hỏi lại trước khi thoát giữa chừng -->
    <Transition name="modal">
      <div v-if="quitting" class="modal" @click.self="quitting = false">
        <div class="sheet">
          <Vet mood="sad" :size="96" />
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
/* Đang chơi: vừa đúng một màn hình, không cuộn trang. Máy tính rộng: chia hai cột (xem .qa trong main.css). */
.player.play { position: relative; height: 100dvh; overflow: hidden; }
@media (min-width: 900px) { .player.play { max-width: 1180px; padding-inline: 24px; } }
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
.body { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 10px 16px max(14px, env(safe-area-inset-bottom)); }
.body.chk { padding-bottom: calc(86px + env(safe-area-inset-bottom)); }
.body > * { flex: 1; }

.foot { position: fixed; left: 0; right: 0; bottom: 0; /* fixed: tràn hết bề ngang cửa sổ, không bị khung .player (tối đa 1180px) cắt hai bên */ z-index: 5; padding: 14px 16px max(16px, env(safe-area-inset-bottom)); border-top: 2px solid var(--border); background: var(--bg); transition: background-color 240ms var(--ease), border-color 240ms; }
@media (min-width: 900px) { .foot { padding-inline: max(24px, calc(50% - 380px)); } }
/* Thanh đúng/sai cao hơn nút Kiểm tra: chừa chỗ để cuộn cột câu hỏi lên khỏi thanh. */
@media (min-width: 900px) { .player:has(.foot .fb) .body :deep(.qa-side) { padding-bottom: 96px; } }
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

/* Màn kết thúc: mỗi lớp vào lần lượt, cùng một kiểu êm (ease-out), không bật nảy */
.end { position: relative; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 32px 16px max(24px, env(safe-area-inset-bottom)); text-align: center; overflow: hidden; animation: e-bg 360ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes e-bg { from { opacity: 0; } }
.stage { position: relative; display: grid; place-items: center; width: 210px; height: 190px; margin-bottom: 4px; animation: e-rise 640ms cubic-bezier(0.22, 1, 0.36, 1) 120ms both; }
.stage::before { content: ''; position: absolute; inset: 18px 14px 6px; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--gold) 26%, transparent), transparent); }
.end.lose .stage::before { background: radial-gradient(closest-side, color-mix(in srgb, var(--brand) 20%, transparent), transparent); }
@keyframes e-rise { from { opacity: 0; transform: translateY(36px) scale(0.96); } }
.e-title { font-size: calc(28px * var(--k)); animation: e-up 420ms cubic-bezier(0.22, 1, 0.36, 1) 520ms both; }
.e-title.win { color: var(--gold-ink); } .e-title.lose { color: var(--red-ink); }
.e-sub { margin: -4px 0 0; color: var(--muted); max-width: 320px; animation: e-up 420ms cubic-bezier(0.22, 1, 0.36, 1) 640ms both; }
@keyframes e-up { from { opacity: 0; transform: translateY(12px); } }
.e-late { animation: e-up 420ms cubic-bezier(0.22, 1, 0.36, 1) 1250ms both; }
.reason { margin: 0; color: var(--muted); }
.confetti { position: absolute; inset: 0; pointer-events: none; }
.confetti i { position: absolute; top: -12px; left: var(--x); width: 9px; height: 14px; border-radius: 3px; animation: fall 1.9s var(--ease) var(--d) both; }
@keyframes fall { from { transform: translateY(0) rotate(0); opacity: 1; } to { transform: translateY(70vh) rotate(var(--r)); opacity: 0; } }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; width: 100%; margin-top: 8px; }
.stats .stat { animation: e-card 460ms cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: calc(820ms + var(--i) * 140ms); }
@keyframes e-card { from { opacity: 0; transform: translateY(18px) scale(0.96); } }
.stat { border: 2px solid var(--c); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; background: var(--card); }
.stat small { background: var(--c); color: #fff; font-size: calc(12px * var(--k)); font-weight: 900; text-transform: uppercase; padding: 4px 0; letter-spacing: 0.5px; }
.stat b { display: inline-flex; align-items: center; justify-content: center; gap: 4px; padding: 10px 0; color: var(--c); font-size: calc(18px * var(--k)); }
.stat.gold { --c: var(--gold-ink); } .stat.green { --c: var(--green); } .stat.brand { --c: var(--brand); }
.bestline { margin: 0; color: var(--muted); }
.review { width: 100%; text-align: left; border: 2px solid var(--border); border-radius: 16px; padding: 10px 14px; font-size: calc(15px * var(--k)); background: var(--card); }
.review summary { cursor: pointer; color: var(--brand); font-weight: 900; }
.review li { margin: 8px 0; font-weight: 600; }
.end-actions { width: 100%; display: flex; flex-direction: column; gap: 12px; margin-top: auto; animation: e-up 380ms cubic-bezier(0.22, 1, 0.36, 1) 1400ms both; }

.modal { position: fixed; inset: 0; background: rgba(11, 34, 38, 0.55); display: flex; align-items: flex-end; z-index: 10; }
.modal .sheet { width: 100%; max-width: 640px; margin: 0 auto; background: var(--card); border-radius: 24px 24px 0 0; padding: 20px 16px max(20px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
.modal p { margin: 0 0 6px; color: var(--muted); }
.quit { --ink: var(--red-ink); }
.modal-enter-active, .modal-leave-active { transition: opacity 200ms; }
.modal-enter-active .sheet { transition: transform 320ms var(--ease); }
.modal-leave-active .sheet { transition: transform 180ms var(--ease); }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .sheet, .modal-leave-to .sheet { transform: translateY(100%); }

/* Vỡ màn hình */
.shatter { position: fixed; inset: 0; z-index: 30; display: grid; place-items: center; animation: dim 1.5s ease-in forwards; }
@keyframes dim { 0%, 30% { background: transparent; } 100% { background: rgba(5, 15, 18, 0.85); } }
.shatter-out-leave-active { transition: opacity 480ms cubic-bezier(0.22, 1, 0.36, 1); }
.shatter-out-leave-to { opacity: 0; }
.shatter svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.crack { stroke: rgba(255, 255, 255, 0.95); stroke-width: 0.35; stroke-dasharray: 80; stroke-dashoffset: 80; animation: crack 260ms ease-out forwards, fade 300ms 700ms forwards; }
@keyframes crack { to { stroke-dashoffset: 0; } }
@keyframes fade { to { opacity: 0; } }
.shard { fill: rgba(220, 240, 245, 0.18); stroke: rgba(255, 255, 255, 0.6); stroke-width: 0.15; transform-box: fill-box; transform-origin: center; animation: shard-fall 900ms cubic-bezier(0.55, 0, 0.9, 0.4) forwards; animation-delay: calc(450ms + var(--d)); }
@keyframes shard-fall { to { transform: translate(var(--dx), 120vh) rotate(var(--r)); opacity: 0.4; } }
.player:has(.shatter) .bar, .player:has(.shatter) .body, .player:has(.shatter) .foot { animation: quake 400ms ease-out; }
@keyframes quake { 15% { transform: translate(-8px, 4px); } 35% { transform: translate(7px, -5px); } 55% { transform: translate(-5px, 3px); } 75% { transform: translate(3px, -2px); } }
.lose-vet { position: relative; animation: e-rise 620ms cubic-bezier(0.22, 1, 0.36, 1) 700ms both; }

/* Màn lửa streak */
.streak { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 30px 18px max(24px, env(safe-area-inset-bottom)); text-align: center; }
.flame { position: relative; color: #ff8a00; filter: drop-shadow(0 8px 24px rgba(255, 138, 0, 0.45)); animation: ignite 700ms var(--spring) both; }
.flame .icon { animation: burn 1.2s ease-in-out infinite; transform-origin: 50% 100%; }
@keyframes ignite { from { transform: scale(0.2) translateY(40px); opacity: 0; } }
@keyframes burn { 50% { transform: scale(1.05, 0.95) skewX(-2deg); color: #ffb020; } }
.spark { position: absolute; bottom: 40%; left: 50%; width: 8px; height: 8px; border-radius: 50%; background: #ffd35b; animation: spark 1.4s ease-out infinite; }
.s2 { animation-delay: 0.45s; margin-left: -24px; } .s3 { animation-delay: 0.9s; margin-left: 20px; }
@keyframes spark { from { transform: translateY(0); opacity: 1; } to { transform: translateY(-110px); opacity: 0; } }
.count { font-size: calc(64px * var(--k)); line-height: 1; color: #ff8a00; font-weight: 900; animation: pop 500ms var(--spring) 300ms both; }
.streak h1 { color: #ff8a00; font-size: calc(26px * var(--k)); }
.week { display: flex; gap: 6px; margin: 8px 0 4px; }
.week span { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: calc(12px * var(--k)); color: var(--muted); animation: rise 360ms var(--ease) both; animation-delay: calc(500ms + var(--i) * 60ms); }
.week i { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--locked); color: #fff; }
.week .on i { background: #ff8a00; }
.week .today { color: #ff8a00; font-weight: 900; }
.streak .btn { margin-top: auto; }
.body > .advice { flex: none; }
.advice { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 12px 0 0; padding: 10px 12px; border-radius: 14px; background: var(--brand-soft); color: var(--brand); font-size: calc(15px * var(--k)); }
.helpbtn { flex: none; display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 12px; border: 2px solid var(--border); border-radius: 999px; background: var(--card); color: var(--brand); font-weight: 900; font-size: calc(14px * var(--k)); cursor: pointer; transition: transform 120ms var(--ease); }
.helpbtn:active { transform: scale(0.95); }
.helpbtn b { min-width: 20px; height: 20px; border-radius: 10px; display: grid; place-items: center; background: var(--brand); color: #fff; font-size: 12px; }
@media (max-width: 599px) { .helpbtn span { display: none; } .helpbtn { padding: 0 8px; } }
</style>
