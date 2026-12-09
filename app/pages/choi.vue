<script setup lang="ts">
useHead({ htmlAttrs: { class: 'lock' } }) // khung hình đứng yên khi chơi (main.css html.lock)
// Đổi bài trên cùng trang (?bai=…, nút Back/Forward) thì dựng lại trang: toàn bộ trạng thái lượt chơi đọc query một lần lúc dựng.
definePageMeta({ key: route => route.fullPath })
import type { Mood } from '~/components/Vet.vue'
import { CHAPTERS, courseOf, formatMoney, rng, type Item } from '~/utils/course'
import { POLICIES } from '~/utils/bkt.js'
import { ITEM_NAME, type Result } from '~/utils/reward'
import QChoice from '~/components/QChoice.vue'
import QOrder from '~/components/QOrder.vue'
import QHotspot from '~/components/QHotspot.vue'
import QInbox from '~/components/QInbox.vue'
import QCall from '~/components/QCall.vue'

// Một trang cho bài học (?bai=chương-nút), ôn câu sai (?che-do=on-tap) và thử thách (?che-do=mot-mang|ba-mang|vi-tien).
const route = useRoute()
const router = useRouter()
const { state, log, streakNow } = useStore()
const runner = useRun()
const { play, speak } = useSound()

const lesson = route.query.bai as string | undefined
const mode = (route.query['che-do'] as string) || 'bai'
const [chap, node] = (lesson ?? '1-0').split('-').map(Number) as [number, number]
const chapter = CHAPTERS[chap - 1] ?? CHAPTERS[0]
const boss = mode === 'bai' && courseOf(state.value.cv).nodes[node] === 'trum'
const redeemFrom = typeof route.query.tu === 'string' ? route.query.tu : undefined // sửa sai: id lượt gốc
const seed = Date.now() % 1e9 // chỉ để ghi nhật ký; câu do máy chủ dựng

const queue = ref<Item[]>([])
const lessonMode = mode === 'bai' || mode === 'on-tap' || mode === 'thich-ung' || mode === 'sua-sai' // có điểm kết thúc, 5 tim, câu sai quay lại
// Luyện theo năng lực: mỗi câu mới lấy từ nhóm thủ đoạn có P(L) thấp nhất (BKT), tính lại sau từng câu.
const ADAPT_SIZE = 10
// Lượt chơi do máy chủ dựng và chấm (useRun): câu nhận về chưa có đáp án; trả lời xong máy chủ mới gửi lời giải.
let runId = ''
let tactics: number[] = []
const pending: Item[] = [] // câu thử thách máy chủ gửi trước, chưa vào hàng
let received = 0 // số câu đã nhận (để máy chủ trả lại đúng kết quả khi phải gửi lại)
let made = 0
const total = ref(0)
const isBoss = ref(false)
const loaded = ref(false)
const busy = ref(false) // đang chờ máy chủ chấm
const netErr = ref('')
let retryFn: (() => void) | null = null
function fail(e: any, again?: () => void) { netErr.value = e?.message ?? 'Mất kết nối với máy chủ'; retryFn = e?.code && e.code !== 429 ? null : again ?? null }
const R = rng(seed + 1)
let adaptStep = 0
// Hải tặc tấn công: máy chủ báo sau câu nào (ri); rời câu đó thì mở lớp phủ, xong thì đi tiếp bài. Tim không đổi.
let pirateAt = -1
const raid = ref<null | { load: Promise<Item | null> }>(null)
// Sinh tình huống ngay khi câu định sẵn vừa chấm xong (người chơi còn đang đọc phản hồi), để tới lúc bấm Tiếp tục
// thì thường đã có sẵn; AI lỗi thì tàu không xuất hiện luôn (không bay vào rồi biến mất).
let raidPrep: null | { load: Promise<Item | null>; done: boolean; item: Item | null } = null
function prepRaid() {
  const { L, n } = currentMastery() as { L: Record<number, number>; n: Record<number, number> }
  const weak = Object.keys(L).map(Number).filter(t => n[t]! > 0).sort((a, b) => L[a]! - L[b]!)[0]
  const t0 = Date.now(), prep: NonNullable<typeof raidPrep> = { load: null as any, done: false, item: null }
  prep.load = runner.pirate(runId, weak).then(r => {
    prep.done = true; prep.item = r?.item ?? null
    log({ type: 'pirate', lesson, phase: r ? 'ready' : 'skip', genMs: Date.now() - t0, seed })
    return prep.item
  })
  raidPrep = prep
}
function startRaid() {
  const prep = raidPrep
  pirateAt = -1; raidPrep = null
  if (!prep || (prep.done && !prep.item)) return // không sinh được: bỏ lượt, người chơi không thấy gì
  raid.value = { load: prep.load }
}
function endRaid(r: { won: boolean | null }) {
  if (r.won !== null) log({ type: 'pirate', lesson, outcome: r.won ? 'win' : 'lose', seed })
  raid.value = null
  shownAt = Date.now() // thời gian trả lời câu kế không tính lúc đánh hải tặc
}
async function moreAdaptive() {
  const r = await runner.next(runId, POLICIES.adaptive(adaptStep++, currentMastery().L, R.next, tactics, bktParams()), made)
  made++; received++
  return r.item
}
async function begin() {
  netErr.value = ''
  try {
    const r = await runner.start(mode, lesson, redeemFrom)
    runId = r.id; tactics = r.tactics ?? []; received = r.items.length; pirateAt = r.pirate ?? -1
    queue.value = mode === 'thich-ung' ? [await moreAdaptive()] : [...r.items]
    isBoss.value = !!r.boss
    total.value = mode === 'thich-ung' ? ADAPT_SIZE : queue.value.length
    loaded.value = true
  } catch (e: any) {
    if (e?.code === 403) return navigateTo('/', { replace: true }) // bài còn khoá
    fail(e, begin)
  }
}
begin()
const item = computed(() => queue.value[0]!)

const hearts = ref(mode === 'mot-mang' || mode === 'sua-sai' ? 1 : mode === 'ba-mang' ? 3 : 5)
const wallet = ref(50_000_000)
const trust = ref(100)
const score = ref(0)
const combo = ref(0)
const right = ref(0)
const answered = ref(0)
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
const textOnly = computed(() => item.value?.kind === 'order' || (item.value?.kind === 'choice' && !item.value.scene))
const needsCheck = computed(() => ['choice', 'order', 'hotspot'].includes(item.value?.kind ?? ''))
const progress = computed(() => lessonMode ? right.value / Math.max(total.value, 1) : Math.min(combo.value / 10, 1))
const best = computed(() => state.value.best[mode] ?? 0)


// Phản hồi trong game chỉ một câu; giải thích đầy đủ để dành cho phần xem lại.
const firstSentence = (t?: string) => (t ?? '').match(/^.+?[.!?](?=\s|$)/)?.[0] ?? t ?? ''
const PRAISE = ['Tuyệt vời!', 'Chính xác!', 'Giỏi lắm!', 'Rất cảnh giác!']
// Vẹt Ớt ló ra động viên, không quá dày: cách nhau ít nhất 3 câu, trừ mốc chuỗi đúng.
const VET_GOOD = ['Tuyệt vời!', 'Mắt tinh thật!', 'Quá đỉnh!', 'Kẻ gian hết đường!', 'Cảnh giác lắm!', 'Cứ thế nhé!']
const VET_BAD = ['Không sao, thử lại nhé!', 'Đọc chậm lại một chút!', 'Lần sau sẽ nhận ra!', 'Ai cũng có lúc nhầm mà!']
const vetLine = ref<{ text: string; mood: Mood } | null>({ text: boss ? 'Trùm đây rồi! Bình tĩnh nhé.' : lessonMode ? 'Bắt đầu nào! Đọc kỹ nhé.' : 'Phá kỷ lục nào!', mood: boss ? 'determined' : 'wave' })
let sinceVet = 0, vetTimer: ReturnType<typeof setTimeout> | undefined
function vetSay(text: string, mood: Mood) {
  vetLine.value = { text, mood }; sinceVet = 0
  clearTimeout(vetTimer); vetTimer = setTimeout(() => (vetLine.value = null), 2200)
}
vetTimer = setTimeout(() => (vetLine.value = null), 2200)
onBeforeUnmount(() => clearTimeout(vetTimer))
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)]!
function onAnswer(r: { correct: boolean; detail?: any; fb?: string; fatal?: boolean; loss?: number; note?: string }) {
  const it = item.value
  // hải tặc: chỉ chuẩn bị khi câu này không làm hết tim (hết tim thì bài kết thúc, không có lượt tấn công)
  if (it.ri === pirateAt && mode === 'bai' && !raidPrep && (r.correct || hearts.value > 1)) prepRaid()
  answered.value++
  const attempt = (seen.get(it.id) ?? 0) + 1; seen.set(it.id, attempt)
  // Mỗi quyết định: đúng/sai, thời gian, lần thử thứ mấy, số câu đã làm trong lượt, tim/chuỗi đúng lúc đó, có hỏi người thân không.
  log({
    mode, lesson, item: it.id, kind: it.kind, scam: it.scam, chapter: it.chapter, diff: it.diff, cat: it.cat, channel: it.channel ?? it.scene?.channel, correct: r.correct, rtMs: Date.now() - shownAt,
    attempt, trial: answered.value, hearts: hearts.value, combo: combo.value, advice: advice.value || undefined, timeout: !!r.detail?.timeout,
    fatal: !!r.fatal, slow: !!state.value.profile?.slow, detail: r.detail, seed,
  })
  const text = [r.note, firstSentence(r.fb || it.feedback)].filter(Boolean).join(' ')
  if (r.correct) {
    right.value++; combo.value++
    // Cùng cách tính với máy chủ (scoreOf trong reward.ts): 10 điểm × chuỗi đúng (tối đa ×3), +3 nếu đã hỏi người thân.
    score.value += Math.round(10 * Math.min(1 + 0.25 * (combo.value - 1), 3)) + (helped ? 3 : 0)
    helped = false
    play('correct')
    sinceVet++
    if ([3, 5, 8, 12, 20].includes(combo.value)) { play('combo'); vetSay(`${combo.value} câu đúng liền!`, 'happy') }
    else if (sinceVet >= 3 && Math.random() < 0.35) vetSay(pick(VET_GOOD), 'happy')
    fb.value = { correct: true, title: PRAISE[combo.value % PRAISE.length]!, text }
    return
  }
  combo.value = 0
  if (!wrongs.value.some(w => w.id === it.id)) wrongs.value.push(it)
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

// Thay câu đang làm bằng bản đầy đủ máy chủ gửi về (giữ key để không dựng lại giao diện câu).
const swap = (full: Item) => { queue.value[0] = { ...full, key: item.value.key } }
async function grade(detail: any) {
  busy.value = true
  try {
    const g = await runner.answer(runId, item.value.ri!, detail, helped, answered.value, received)
    netErr.value = '' // lần trước lỗi, lần này qua: gỡ thông báo đỏ (nó nằm đè lên nút Tiếp tục)
    pending.push(...g.next); received += g.next.length
    swap(g.item)
    await nextTick()
    return g
  } finally { busy.value = false }
}
// Trắc nghiệm, sắp xếp, soi màn hình: gửi lựa chọn cho máy chủ chấm, nhận đáp án rồi hiện đúng/sai như cũ.
async function check() {
  if (!ready.value || fb.value || busy.value) return
  try {
    const g = await grade(qref.value.response())
    const local = qref.value.grade() // tô màu đúng/sai theo đáp án vừa nhận
    onAnswer({ ...local, correct: g.correct, note: g.note ?? local.note })
  } catch (e) { fail(e, check) }
}
// Lướt hộp thư và cuộc gọi tự báo khi người chơi chọn xong.
let lastFinal: { correct: boolean } | null = null
let callK = 0 // số lựa chọn đã gửi trong cuộc gọi đang làm
async function onEmit(r: { correct: boolean; detail?: any; fb?: string; fatal?: boolean; loss?: number }) {
  const kind = item.value.kind
  if ((kind === 'call' || kind === 'branch') && !r.detail?.timeout) return onAnswer({ ...r, correct: !!lastFinal?.correct })
  try { const g = await grade(r.detail); onAnswer({ ...r, correct: g.correct }) } catch (e) { qref.value?.reset?.(); fail(e, () => onEmit(r)) }
}
// Cuộc gọi: mỗi lựa chọn hỏi máy chủ; lựa chọn kết thúc cuộc gọi thì máy chủ ghi kết quả và gửi bản đầy đủ.
async function judge(st: number, i: number) {
  try {
    const r = await runner.step(runId, item.value.ri!, st, i, callK, helped, answered.value, received)
    netErr.value = ''
    callK++
    if (r.next?.length) { pending.push(...r.next); received += r.next.length }
    if (r.final) { lastFinal = r.final; swap(r.final.item); await nextTick() }
    return r.choice ?? r.final!.item.steps![st]!.choices[i]
  } catch (e) { fail(e, () => {}); throw e } // QCall cho chọn lại; "Thử lại" chỉ cần đóng thông báo
}

// Đếm lượt để câu sai quay lại (kể cả khi chỉ còn đúng câu đó) luôn được dựng lại từ đầu.
const turn = ref(0)
// Theo key, không theo cả object: swap() thay bằng bản đầy đủ cùng key, không được xoá kết quả vừa chấm (lastFinal).
watch([() => item.value?.key ?? item.value?.id, turn], () => { const it = item.value; if (!it) return; ready.value = false; callK = 0; lastFinal = null; shownAt = Date.now(); if (it.prompt) speak(it.prompt) }, { immediate: true }) // hàng đợi rỗng khi vừa xong câu cuối
async function proceed() {
  if (!fb.value || over.value || busy.value) return // chạm đúp nút Tiếp tục
  // Thua: giữ nguyên màn hình lúc mất mạng cuối (câu đang chấm, thanh đỏ) để vỡ đúng màn đó.
  const dead = mode === 'vi-tien' ? wallet.value <= 0 || trust.value <= 0 : hearts.value <= 0
  if (dead) return end('lose')
  // Luyện theo năng lực: xin câu kế (nhóm yếu nhất sau câu vừa rồi) trước khi rời câu này.
  let more: Item | null = null
  if (mode === 'thich-ung' && made < ADAPT_SIZE) {
    busy.value = true
    try { more = await moreAdaptive() } catch (e) { return fail(e, proceed) } finally { busy.value = false }
  }
  turn.value++
  const it = queue.value.shift()!
  if (it.ri === pirateAt && mode === 'bai') startRaid()
  const wasWrong = !fb.value.correct
  fb.value = null
  advice.value = ''
  if (lessonMode) {
    if (more) queue.value.push(more)
    if (wasWrong && !isBoss.value) queue.value.push(it) // câu sai quay lại cuối bài (ải trùm thì đi tiếp theo kịch bản)
    if (!queue.value.length) return end('win')
  } else if (pending.length) queue.value.push(pending.shift()!)
  else return end('lose') // hết câu máy chủ chuẩn bị (không xảy ra khi mạng ổn)
}

// Màn kết thúc: vẹt hiện ở tư thế nghỉ, đổi sang tâm trạng thật khi đã đứng yên; số liệu đếm dần lên theo từng ô.
const startBest = state.value.best[mode] ?? 0
const endMood = ref<Mood>('idle')
const shown = reactive({ a: 0, b: 0 })
const endTitle = computed(() => lessonMode
  ? mode === 'sua-sai' ? (over.value === 'win' ? (reward.value?.revived ? 'Hồi sinh thành công!' : 'Sửa sai xong!') : 'Chưa sửa được')
  : (over.value === 'win' ? (mode === 'on-tap' ? 'Ôn tập xong!' : mode === 'thich-ung' ? 'Luyện xong!' : boss ? 'Đã hạ trùm!' : 'Hoàn thành bài học!') : 'Hết tim mất rồi')
  : (newBest.value ? 'Kỷ lục mới!' : 'Hết mạng rồi'))
const endSub = computed(() => {
  if (mode === 'sua-sai') return over.value === 'win'
    ? (reward.value?.revived ? 'Bài học được tính là đã xong.' : 'Những câu này đã nằm chắc trong đầu bạn.')
    : 'Lượt sửa sai chỉ có một. Học lại cả bài để qua nhé.'
  if (lessonMode) return over.value === 'win'
    ? (boss ? 'Kẻ gian không lừa được bạn.' : `Bạn nhận ra đúng ${right.value}/${seen.size} tình huống.`)
    : reward.value?.redeem ? 'Không sao cả. Bạn còn một cơ hội sửa sai ngay bên dưới.' : 'Không sao cả. Ôn lại tình huống sai rồi thử lần nữa nhé.'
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
const playerEl = ref<HTMLElement | null>(null)
const phase = ref<'wait' | 'shatter' | 'streak' | 'boost' | 'level' | 'result'>('result')
const reward = ref<Result | null>(null) // phần thưởng máy chủ (hoặc máy, với khách) tính cho lượt này
const saveErr = ref('') // không lưu được kết quả (mất mạng…): báo trên màn kết quả, cho lưu lại (lượt còn giữ 6 giờ)
const saving = ref(false)
async function saveAgain() {
  saving.value = true; saveErr.value = ''
  const r = await runner.end(runId).catch((e: Error) => { saveErr.value = e.message; return null })
  if (r) { reward.value = r; countUp('a', lessonMode ? r.xp : score.value, 0) } // lần đầu lưu hỏng đã đếm từ 0
  saving.value = false
}
const afterBoost = () => { phase.value = reward.value && reward.value.to > reward.value.from ? 'level' : 'result'; if (phase.value === 'result') play(over.value === 'win' || newBest.value ? 'done' : 'lose') }
const afterStreak = () => { if (reward.value?.boost) phase.value = 'boost'; else afterBoost() }
// phase mặc định đã là 'result' nên phải theo dõi cả over (thắng không qua màn chuỗi ngày thì phase không đổi)
let endShown = false
watch([over, phase], ([o, p]) => {
  if (!o || p !== 'result' || endShown) return
  endShown = true
  setTimeout(() => (endMood.value = celebrate.value ? 'happy' : 'sad'), 650)
  countUp('a', lessonMode ? xpEarned.value : score.value, 900)
  countUp('b', accuracy.value, 1040)
})
async function end(r: 'win' | 'lose') {
  phase.value = 'wait'
  over.value = r
  // Tóm tắt cả lượt chơi: dùng cho tỉ lệ hoàn thành, thời lượng, điểm.
  log({ type: 'session', mode, lesson, outcome: r, durMs: Date.now() - startedAt, n: answered.value, right: right.value, score: score.value, hearts: hearts.value, helps: 2 - helpLeft.value, seed })
  vetLine.value = null
  if (mode === 'vi-tien' && !lostReason.value) lostReason.value = wallet.value <= 0 ? 'Ví tiền đã cạn.' : 'Uy tín về 0 vì nghi ngờ nhầm quá nhiều tình huống thật.'
  const wait = runId ? runner.end(runId).catch((e: Error) => { saveErr.value = e.message; return null }) : Promise.resolve(null)
  const after = async () => { reward.value = await wait; if (reward.value?.first) { phase.value = 'streak'; play('fire') } else afterStreak() }
  if (r === 'lose') { phase.value = 'shatter'; setTimeout(() => play('lose'), 1900); setTimeout(after, 3000) }
  else after()
}
// 7 ô ngày của tuần này (T2 → CN): sáng các ngày đã qua thuộc chuỗi hiện tại.
const weekDays = computed(() => {
  const t = (new Date().getDay() + 6) % 7 // 0 = thứ Hai
  return ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d, i) => ({ d, on: i <= t && t - i < streakNow.value, today: i === t }))
})
const xpEarned = computed(() => reward.value?.xp ?? 0)
const accuracy = computed(() => Math.round((right.value / Math.max(answered.value, 1)) * 100))
const minutes = computed(() => { const s = Math.round((Date.now() - startedAt) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` })
const newBest = computed(() => !lessonMode && score.value > 0 && score.value > startBest)
const celebrate = computed(() => over.value === 'win' || newBest.value)
const CONFETTI = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--gold)']

const quitting = ref(false)
const leave = () => router.push(mode === 'bai' || (mode === 'sua-sai' && lesson) ? '/' : '/thu-thach')
// Sửa sai (một lần mỗi lượt): máy chủ đã cất các câu cần sửa, báo số câu trong kết quả.
const canRedeem = computed(() => mode !== 'sua-sai' && !!reward.value?.redeem && !saveErr.value)
const redeemSub = computed(() => over.value === 'lose' && mode === 'bai'
  ? `Đúng cả ${reward.value?.redeem} câu là vẫn qua bài. Chỉ một lượt, sai là hết.`
  : `Chơi lại ${reward.value?.redeem} câu vừa sai khi còn nhớ. Chỉ một lượt.`)
const redeem = () => router.push({ path: '/choi', query: { 'che-do': 'sua-sai', tu: runId, ...(lesson ? { bai: lesson } : {}) } })
const showWrong = ref(false)
const wide = useMedia('(min-width: 1100px)') // vẹt đứng cạnh câu: chỉ dựng khi màn đủ rộng
// điện thoại hẹp: vẹt bật lên sẽ che lựa chọn; lời khen đã có ở thanh đáy nên không dựng (không thành phần nào đè lên nhau)
const roomy = useMedia('(min-width: 700px)')
// Thanh đáy (fixed) cao lên khi hiện lời giải: đo chiều cao thật và chừa đúng chừng đó dưới phần câu hỏi, để lựa chọn không bao giờ nằm dưới thanh.
const footEl = ref<HTMLElement | null>(null)
const footH = ref(0)
let footRo: ResizeObserver | undefined
watch(footEl, el => {
  footRo?.disconnect(); footH.value = 0
  if (el) { footRo = new ResizeObserver(() => (footH.value = Math.ceil(el.getBoundingClientRect().height))); footRo.observe(el) }
})
onBeforeUnmount(() => footRo?.disconnect())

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
  <div ref="playerEl" class="player" :class="{ play: !over || phase === 'shatter' }">
    <!-- Màn lửa streak -->
    <div v-if="over && phase === 'streak'" class="streak">
      <div class="flame">
        <!-- Lửa ba lớp (ngoài cam, giữa vàng, lõi kem), mỗi lớp lay theo nhịp riêng quanh chân lửa -->
        <svg viewBox="0 0 120 150" width="132" height="165" aria-hidden="true">
          <defs><linearGradient id="fl-out" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e8400c" /><stop offset="1" stop-color="#ff9a1f" /></linearGradient></defs>
          <path class="fl f1" d="M60 146C27 146 8 123 8 96c0-25 16-41 26-58 3 12 9 19 16 22C48 36 56 15 74 4c-3 20 9 33 21 49 10 13 17 26 17 43 0 28-20 50-52 50z" fill="url(#fl-out)" />
          <path class="fl f2" d="M60 146c-21 0-34-14-34-33 0-17 11-28 19-40 2 9 6 14 11 16 0-15 6-28 18-37-2 14 6 24 14 35 6 9 9 17 9 27 0 18-15 32-37 32z" fill="#ffc23d" />
          <path class="fl f3" d="M60 146c-11 0-18-8-18-18 0-9 6-16 11-23 2 5 4 8 8 9 0-8 3-14 9-19-1 8 3 13 7 19 3 4 4 8 4 13 0 11-9 19-21 19z" fill="#fff4cf" />
        </svg>
        <span class="spark s1" /><span class="spark s2" /><span class="spark s3" />
      </div>
      <b class="count">{{ streakNow }}</b>
      <h1>ngày liên tiếp!</h1>
      <div class="week"><span v-for="(w, i) in weekDays" :key="i" :class="{ on: w.on, today: w.today }" :style="{ '--i': i }"><i><Icon v-if="w.on" name="check" :size="16" /></i>{{ w.d }}</span></div>
      <VetSay text="Giữ lửa ngày mai nhé!" />
      <button class="btn gold shine" @click="afterStreak">Tiếp tục</button>
    </div>

    <!-- Màn kết thúc: vẹt trồi lên → tiêu đề → lời nhắn → số liệu lần lượt đếm lên → nút trượt lên (kiểu Duolingo) -->
    <div v-else-if="over && phase === 'wait'" class="saving" role="status"><Vet mood="think" :size="96" no-tap /><p>Đang lưu kết quả…</p></div>
    <div v-else-if="over && phase === 'result'" class="end" :class="over">
      <div v-if="celebrate" class="confetti" aria-hidden="true">
        <i v-for="k in 28" :key="k" :style="{ '--x': `${(k * 37) % 100}%`, '--d': `${500 + (k % 7) * 90}ms`, '--r': `${k * 47}deg`, background: CONFETTI[k % CONFETTI.length] }" />
      </div>
      <div class="stage"><Vet :mood="endMood" :size="150" /></div>
      <h1 class="e-title" :class="celebrate ? 'win' : 'lose'">{{ endTitle }}</h1>
      <p class="e-sub">{{ endSub }}</p>
      <p v-if="mode === 'vi-tien'" class="reason e-sub">{{ lostReason }}</p>
      <div class="stats">
        <div class="stat gold" style="--i: 0">
          <small>{{ lessonMode && reward ? (reward.mult > 1 ? `KN ×${reward.mult}` : 'Tổng KN') : 'Điểm' }}</small>
          <div class="sv"><span class="si"><Icon :name="lessonMode && reward ? 'bolt' : 'trophy'" :size="18" /></span><b>{{ shown.a }}</b></div>
        </div>
        <div class="stat green" style="--i: 1">
          <small>Chính xác</small>
          <div class="sv"><span class="si"><Icon name="target" :size="18" /></span><b>{{ shown.b }}%</b></div>
        </div>
        <div class="stat brand" style="--i: 2">
          <small>Thời gian</small>
          <div class="sv"><span class="si"><Icon name="clock" :size="18" /></span><b>{{ minutes }}</b></div>
        </div>
      </div>
      <p v-if="!lessonMode" class="bestline e-late">Kỷ lục: {{ Math.max(best, score) }} điểm<template v-if="reward"> · +{{ reward.xp }} KN</template></p>
      <p v-if="saveErr" class="save-err e-late"><Icon name="warn" :size="18" /><span>{{ saveErr }}</span><button type="button" :disabled="saving" @click="saveAgain">Lưu lại</button></p>
      <ul v-if="reward && (reward.parts.length > 1 || reward.items.length)" class="gains e-late">
        <li v-for="g in reward.parts" :key="g.label"><span>{{ g.label }}</span><b>+{{ g.xp }} KN</b></li>
        <li v-for="(it, i) in reward.items" :key="i"><span class="gift"><BoostIcon :kind="it" :size="26" />Quà</span><b>{{ ITEM_NAME[it] }}</b></li>
      </ul>
      <!-- Sửa sai: thẻ nổi bật thay cho danh sách câu sai (chỉ một lượt) -->
      <div v-if="canRedeem" class="redeem e-late">
        <svg class="rd-art" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="rd-h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a7a" /><stop offset="1" stop-color="#e5372c" /></linearGradient>
            <linearGradient id="rd-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a" /><stop offset="1" stop-color="#f0a01a" /></linearGradient>
          </defs>
          <g class="rd-ring"><path d="M32 6a26 26 0 1 1-24.2 16.5" fill="none" stroke="url(#rd-a)" stroke-width="6" stroke-linecap="round" /><path d="M2.5 14.5 7.8 22.6l8.8-4.2" fill="none" stroke="url(#rd-a)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" /></g>
          <path class="rd-heart" d="M32 47.5c-9.5-6.3-15-11.6-15-18 0-4.4 3.3-7.5 7.3-7.5 3.2 0 5.7 1.8 7.7 4.6 2-2.8 4.5-4.6 7.7-4.6 4 0 7.3 3.1 7.3 7.5 0 6.4-5.5 11.7-15 18z" fill="url(#rd-h)" />
          <path d="M22.5 27.5c.8-1.8 2.3-2.8 4-2.8" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round" />
        </svg>
        <div class="rd-text"><b>Sửa sai</b><span>{{ redeemSub }}</span></div>
        <button class="btn gold rd-go" @click="redeem">Sửa {{ reward!.redeem }} câu</button>
      </div>
      <!-- Câu còn sai: thẻ gọn, bấm để mở từng lời giải -->
      <section v-else-if="wrongs.length" class="mistakes e-late" :class="{ open: showWrong }">
        <button class="mk-head" type="button" :aria-expanded="showWrong" @click="showWrong = !showWrong">
          <span class="mk-n">{{ wrongs.length }}</span><span>{{ mode === 'sua-sai' ? 'Câu chưa sửa được' : 'Câu đã sai' }}</span><Icon name="chev" :size="20" class="mk-chev" />
        </button>
        <div class="mk-body"><ul>
          <li v-for="(w, i) in wrongs" :key="i" :style="{ '--i': i }"><span class="mk-x"><Icon name="close" :size="14" /></span><div><b>{{ w.cat }}</b><p>{{ w.feedback }}</p></div></li>
        </ul></div>
      </section>
      <div class="end-actions">
        <button v-if="lessonMode && over === 'win'" class="btn shine" @click="leave">Tiếp tục</button>
        <template v-else-if="mode === 'sua-sai'">
          <button v-if="lesson" class="btn shine" @click="router.push({ path: '/choi', query: { bai: lesson } })">Học lại bài</button>
          <button class="btn ghost" @click="leave">Về trang trước</button>
        </template>
        <template v-else>
          <button class="btn" :class="canRedeem ? 'ghost' : 'shine'" @click="$router.go(0)">Chơi lại</button>
          <button class="btn ghost" @click="leave">Về trang trước</button>
        </template>
      </div>
    </div>

    <template v-else>
      <!-- hải tặc đang tấn công: phần bài phía dưới không nhận chạm, không nhận Tab -->
      <div class="under" :inert="!!raid">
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
        <span>Kỷ lục <b>{{ Math.max(best, score) }}</b></span>
      </div>
      <div v-else-if="boss || mode === 'on-tap' || mode === 'sua-sai'" class="sub"><span class="boss"><Icon :name="boss ? 'crown' : mode === 'sua-sai' ? 'heart' : 'target'" :size="18" /> {{ mode === 'sua-sai' ? 'Sửa sai · một tim, một lượt' : mode === 'on-tap' ? 'Ôn lại câu đã sai' : isBoss ? queue[0]?.cat : `Thử thách cuối chương ${chapter.n}` }}</span></div>
      <div v-if="mode === 'vi-tien'" class="sub money"><span>{{ formatMoney(wallet) }}</span><span>Uy tín {{ trust }}</span></div>

      <main class="body" :class="{ chk: needsCheck, solo: textOnly }" :style="footH ? { paddingBottom: `${footH + 12}px` } : undefined">
        <!-- câu chỉ có chữ: trên màn rộng có vẹt Ớt đứng cạnh, đổi nét mặt theo kết quả -->
        <div v-if="textOnly && wide" class="buddy" aria-hidden="true"><Vet :mood="fb ? (fb.correct ? 'happy' : 'sad') : 'think'" :size="170" no-tap /></div>
        <Transition name="slide" mode="out-in">
          <component :is="comps[item.kind]" v-if="item" :key="`${(item as any).key ?? item.id}-${turn}`" ref="qref" :item="item" :locked="!!fb || busy" :paused="helping > 0 || !!raid || quitting" v-bind="item.kind === 'call' || item.kind === 'branch' ? { judge } : {}" @ready="ready = $event" @answer="onEmit" />
        </Transition>
        <p v-if="advice" class="advice pop"><Icon name="user" :size="18" /> Người thân bảo: <b>{{ advice }}</b>. Quyết định vẫn là của bạn.</p>
      </main>

      <footer v-if="fb || needsCheck" ref="footEl" class="foot" :class="fb && (fb.correct ? 'ok' : 'bad')">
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
        <button v-else-if="needsCheck" class="btn" :class="{ shine: ready }" :disabled="!ready || busy" @click="check">Kiểm tra</button>
      </footer>
      </div>
    </template>

    <!-- Lửa chuỗi đúng: mọc từ mép trên thanh đáy -->
    <StreakFire :streak="over ? 0 : combo" :style="footH ? { bottom: `${footH}px` } : undefined" />
    <!-- Mất kết nối / máy chủ từ chối: báo, cho thử lại hoặc thoát -->
    <div v-if="netErr" class="net" role="alert" :style="footH ? { bottom: `${footH + 10}px` } : undefined">
      <p><Icon name="warn" :size="20" />{{ netErr }}</p>
      <div><button v-if="retryFn" class="btn small" @click="netErr = ''; retryFn!()">Thử lại</button><button class="btn small ghost" @click="leave">Thoát</button></div>
    </div>
    <PirateAttack v-if="raid" :run-id="runId" :load="raid.load" @done="endRaid" />
    <!-- Màn thưởng nhân đôi điểm (sau chuỗi ngày, trước kết quả) -->
    <Transition name="shatter-out"><BoostScreen v-if="over && phase === 'boost'" @done="afterBoost" /></Transition>
    <!-- Màn lên level (sau thưởng, trước kết quả) -->
    <Transition name="shatter-out"><LevelUp v-if="over && phase === 'level' && reward" :result="reward" @done="phase = 'result'; play('done')" /></Transition>

    <!-- Vỡ màn hình khi thua: nứt dần qua 3 cú đập rồi vỡ (đưa ra body để bản sao giao diện trong mảnh không chứa chính nó) -->
    <Teleport to="body">
      <Transition name="shatter-out">
        <ScreenBreak v-if="phase === 'shatter'" :target="playerEl" @hit="play('crack')" @break="play('shatter')">
          <LoseHeart :text="mode === 'sua-sai' ? 'Sai mất rồi…' : lessonMode ? 'Hết tim mất rồi…' : 'Thua mất rồi…'" />
        </ScreenBreak>
      </Transition>
    </Teleport>

    <!-- Vẹt Ớt ló ra trong lúc chơi -->
    <Transition name="vetpop"><VetSay v-if="vetLine && !over && roomy" :key="vetLine.text" class="vet-pop" :text="vetLine.text" :mood="vetLine.mood" /></Transition>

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
.player { height: 100dvh; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; max-width: 640px; margin: 0 auto; }
/* Đang chơi: vừa đúng một màn hình, không cuộn trang. Máy tính rộng: chia hai cột (xem .qa trong main.css). */
.player.play { position: relative; height: 100dvh; overflow: hidden; }
@media (min-width: 900px) { .player.play { max-width: 1180px; padding-inline: 24px; } }
/* máy tính lớn: rộng hơn và chữ, nút to hơn một nấc (nhân với cỡ chữ người dùng chọn) */
@media (min-width: 1280px) and (min-height: 760px) {
  /* --fs tính ở gốc trang nên phải khai báo lại ở đây thì chữ thân mới to theo --k mới */
  .player.play { max-width: 1400px; --k: calc(var(--ku) * 1.14); --fs: calc(17px * var(--k)); font-size: var(--fs); }
  .player.play :deep(.qa .card) { min-height: 64px; padding: 16px 18px; border-radius: 18px; }
  .player.play :deep(.qa-side .btn) { min-height: 60px; }
  .player.play :deep(.qa .prompt) { font-size: calc(24px * var(--k)); line-height: 1.3; }
}
.bar { display: flex; align-items: center; gap: 14px; padding: max(12px, env(safe-area-inset-top)) 16px 8px; }
.x { border: 0; background: none; color: var(--faint); cursor: pointer; padding: 4px; display: grid; transition: transform 160ms var(--ease), color 160ms; }
.x:active { transform: scale(0.9); color: var(--muted); }
.track { position: relative; flex: 1; min-width: 96px; height: 16px; border-radius: 8px; background: var(--locked); overflow: hidden; }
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
.body > * { flex: 1; }

.foot { position: fixed; left: 0; right: 0; bottom: 0; /* fixed: tràn hết bề ngang cửa sổ, không bị khung .player (tối đa 1180px) cắt hai bên */ z-index: 5; padding: 14px 16px max(16px, env(safe-area-inset-bottom)); border-top: 2px solid var(--border); background: var(--bg); transition: background-color 240ms var(--ease), border-color 240ms; }
@media (min-width: 900px) { .foot { padding-inline: max(24px, calc(50% - 380px)); } }
@media (min-width: 1280px) and (min-height: 760px) { .foot { padding-inline: max(24px, calc(50% - 460px)); } }
/* Thanh đúng/sai cao hơn nút Kiểm tra: chừa chỗ để cuộn cột câu hỏi lên khỏi thanh. */
/* máy tính: luôn chừa chỗ cho thanh đáy (cả khi chưa có nút Kiểm tra) để lúc hiện phản hồi câu hỏi không bị đẩy nhảy lên */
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
.end { position: relative; flex: none; min-height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 32px 16px max(24px, env(safe-area-inset-bottom)); text-align: center; animation: e-bg 360ms cubic-bezier(0.22, 1, 0.36, 1) both; }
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
.confetti { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.saving { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: var(--muted); font-weight: 800; }
.saving p { margin: 0; animation: e-up 420ms cubic-bezier(0.22, 1, 0.36, 1) 300ms both; }
.confetti i { position: absolute; top: -12px; left: var(--x); width: 9px; height: 14px; border-radius: 3px; animation: fall 1.9s var(--ease) var(--d) both; }
@keyframes fall { from { transform: translateY(0) rotate(0); opacity: 1; } to { transform: translateY(70vh) rotate(var(--r)); opacity: 0; } }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; width: 100%; margin-top: 8px; }
.stats .stat { animation: e-card 460ms cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: calc(820ms + var(--i) * 140ms); }
@keyframes e-card { from { opacity: 0; transform: translateY(18px) scale(0.96); } }
/* Ô số liệu: viền màu dày bao một lõi sáng, gờ dưới đậm như nút; nhãn trên dải màu chuyển có vệt sáng. */
.stat { --lip: color-mix(in srgb, var(--c) 72%, #000); display: flex; flex-direction: column; padding: 0 3px 3px; border-radius: 18px; background: linear-gradient(180deg, color-mix(in srgb, var(--c) 82%, #fff), var(--c) 42%); box-shadow: 0 4px 0 var(--lip), 0 14px 22px -16px var(--lip); }
.stat small { position: relative; padding: 6px 0 5px; color: #fff; font-size: calc(12px * var(--k)); font-weight: 900; text-transform: uppercase; letter-spacing: 0.7px; text-shadow: 0 1px 0 rgba(0, 0, 0, 0.18); }
.sv { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 6px 13px; border-radius: 15px; background: radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, var(--c) 10%, var(--card)), var(--card) 70%); box-shadow: inset 0 -3px 0 color-mix(in srgb, var(--c) 12%, transparent); }
.si { flex: none; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; color: #fff; background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--c) 65%, #fff), var(--c) 65%); box-shadow: 0 2px 0 var(--lip); }
.sv b { color: var(--c); font-size: calc(21px * var(--k)); font-variant-numeric: tabular-nums; line-height: 1; }
.stat.gold { --c: #e7a812; } .stat.gold .sv b { color: var(--gold-ink); }
.stat.green { --c: var(--green); } .stat.green .sv b { color: var(--green-ink); }
.stat.brand { --c: var(--brand); }
@media (max-width: 380px) { .si { display: none; } }
.bestline { margin: 0; color: var(--muted); }
.gains { list-style: none; margin: 0; padding: 0; width: 100%; display: grid; gap: 6px; }
.gains li { display: flex; justify-content: space-between; gap: 12px; padding: 8px 14px; border: 2px solid var(--border); border-radius: 14px; background: var(--card); font-weight: 700; font-size: calc(15px * var(--k)); }
.gains b { color: var(--gold-ink); white-space: nowrap; }
.gains .gift { display: inline-flex; align-items: center; gap: 8px; }
.net { position: fixed; left: 50%; bottom: max(16px, env(safe-area-inset-bottom)); translate: -50% 0; z-index: 40; width: min(440px, calc(100vw - 24px)); padding: 12px 14px; border-radius: 16px; background: var(--card); border: 2px solid var(--red); box-shadow: 0 4px 0 var(--red); }
.net p { display: flex; align-items: center; gap: 8px; margin: 0 0 10px; color: var(--red-ink); font-weight: 800; }
.net div { display: flex; gap: 8px; }
.net .btn { flex: 1; }
.save-err { display: flex; align-items: center; gap: 8px; margin: 0; padding: 10px 14px; border-radius: 14px; background: color-mix(in srgb, var(--red) 12%, var(--card)); color: var(--red-ink); font-weight: 800; }
.save-err span { flex: 1; }
.save-err button { flex: none; min-height: 36px; padding: 0 14px; border: 2px solid currentColor; border-radius: 12px; background: none; color: inherit; font-weight: 900; cursor: pointer; }
/* Thẻ sửa sai: nền vàng nhạt, gờ vàng, hình tim có mũi tên quay vòng */
.redeem { width: 100%; display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 10px 14px; padding: 14px; text-align: left; border: 2px solid color-mix(in srgb, var(--gold) 55%, var(--border)); border-radius: 20px; background: linear-gradient(160deg, color-mix(in srgb, var(--gold) 16%, var(--card)), var(--card) 70%); box-shadow: 0 4px 0 color-mix(in srgb, var(--gold) 45%, var(--border)); }
.rd-art { width: 58px; height: 58px; filter: drop-shadow(0 3px 0 rgba(160, 90, 0, 0.2)); }
.rd-ring { transform-origin: 32px 32px; animation: rd-spin 2.8s cubic-bezier(0.6, 0, 0.3, 1) 1.6s infinite; }
@keyframes rd-spin { 0%, 55% { transform: rotate(0); } 85%, 100% { transform: rotate(-360deg); } }
.rd-heart { transform-origin: 32px 36px; animation: rd-beat 2.8s ease-in-out 1.6s infinite; }
@keyframes rd-beat { 0%, 70%, 100% { transform: scale(1); } 78% { transform: scale(1.14); } 86% { transform: scale(0.97); } }
.rd-text { display: flex; flex-direction: column; gap: 2px; }
.rd-text b { color: var(--gold-ink); font-size: calc(18px * var(--k)); }
.rd-text span { color: var(--muted); font-size: calc(14px * var(--k)); font-weight: 700; line-height: 1.4; }
.rd-go { grid-column: 1 / -1; }
/* Câu đã sai: đầu thẻ có số đếm, mở ra danh sách thẻ con, mỗi thẻ có dấu × đỏ và lời giải */
.mistakes { width: 100%; text-align: left; border: 2px solid var(--border); border-radius: 18px; background: var(--card); box-shadow: 0 3px 0 var(--border); overflow: hidden; }
.mk-head { width: 100%; display: flex; align-items: center; gap: 10px; padding: 12px 14px; border: 0; background: none; color: var(--text); font: inherit; font-weight: 900; font-size: calc(16px * var(--k)); cursor: pointer; text-align: left; }
.mk-head > span:nth-child(2) { flex: 1; }
.mk-n { min-width: 28px; height: 28px; padding: 0 6px; border-radius: 99px; display: grid; place-items: center; background: color-mix(in srgb, var(--red) 14%, var(--card)); color: var(--red-ink); font-size: calc(14px * var(--k)); }
.mk-chev { color: var(--muted); transform: rotate(90deg); transition: transform 240ms var(--ease); }
.mistakes.open .mk-chev { transform: rotate(-90deg); }
.mk-body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 320ms var(--ease); }
.mistakes.open .mk-body { grid-template-rows: 1fr; }
.mk-body ul { min-height: 0; overflow: hidden; list-style: none; margin: 0; padding: 0 12px; display: flex; flex-direction: column; gap: 8px; }
.mistakes.open .mk-body ul { padding-bottom: 12px; }
.mk-body li { display: flex; gap: 10px; padding: 10px 12px; border-radius: 14px; background: var(--surface); border-left: 4px solid var(--red); }
.mistakes.open li { animation: e-up 320ms cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: calc(var(--i) * 50ms); }
.mk-x { flex: none; width: 22px; height: 22px; margin-top: 1px; border-radius: 50%; display: grid; place-items: center; background: var(--red); color: #fff; }
.mk-body b { display: block; color: var(--red-ink); font-size: calc(13px * var(--k)); text-transform: uppercase; letter-spacing: 0.4px; }
.mk-body p { margin: 2px 0 0; font-weight: 600; font-size: calc(15px * var(--k)); line-height: 1.45; }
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
.shatter-out-leave-active { transition: opacity 480ms cubic-bezier(0.22, 1, 0.36, 1); }
.shatter-out-leave-to { opacity: 0; }


/* Màn lửa streak */
.streak { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 30px 18px max(24px, env(safe-area-inset-bottom)); text-align: center; }
/* chữ cam đậm: #ff8a00 trên nền sáng chỉ ~2,3:1, không đọc được */
.streak { --flame-ink: #c2410c; }
@media (prefers-color-scheme: dark) { :root:not([data-mode='light']) .streak { --flame-ink: #ffa14a; } }
:root[data-mode='dark'] .streak { --flame-ink: #ffa14a; }
.flame { position: relative; filter: drop-shadow(0 10px 26px rgba(255, 110, 0, 0.45)); animation: ignite 700ms var(--spring) both; }
.flame svg { display: block; overflow: visible; }
.fl { transform-box: fill-box; transform-origin: 50% 100%; }
.f1 { animation: sway 1.6s ease-in-out 700ms infinite; }
.f2 { animation: sway 1.15s ease-in-out 700ms infinite reverse; }
.f3 { animation: lick 0.9s ease-in-out 700ms infinite; }
@keyframes ignite { from { transform: translateY(36px) scale(0.6); opacity: 0; } }
@keyframes sway { 50% { transform: scale(0.97, 1.05) skewX(-3deg); } }
@keyframes lick { 50% { transform: scale(1.06, 0.92); } }
.spark { position: absolute; bottom: 40%; left: 50%; width: 8px; height: 8px; border-radius: 50%; background: #ffd35b; animation: spark 1.4s ease-out infinite; }
.s2 { animation-delay: 0.45s; margin-left: -24px; } .s3 { animation-delay: 0.9s; margin-left: 20px; }
@keyframes spark { from { transform: translateY(0); opacity: 1; } to { transform: translateY(-110px); opacity: 0; } }
.count { font-size: calc(64px * var(--k)); line-height: 1; color: var(--flame-ink); font-variant-numeric: tabular-nums; font-weight: 900; animation: pop 500ms var(--spring) 300ms both; }
.streak h1 { color: var(--flame-ink); font-size: calc(26px * var(--k)); }
.week { display: flex; gap: 6px; margin: 8px 0 4px; }
.week span { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: calc(12px * var(--k)); color: var(--muted); animation: rise 360ms var(--ease) both; animation-delay: calc(500ms + var(--i) * 60ms); }
.week i { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--locked); color: #fff; }
.week .on i { background: #ea580c; }
.week .today { color: var(--flame-ink); font-weight: 900; }
.streak .btn { margin-top: auto; }
.body > .advice { flex: none; }
.advice { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 12px 0 0; padding: 10px 12px; border-radius: 14px; background: var(--brand-soft); color: var(--brand); font-size: calc(15px * var(--k)); }
.helpbtn { flex: none; display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 12px; border: 2px solid var(--border); border-radius: 999px; background: var(--card); color: var(--brand); font-weight: 900; font-size: calc(14px * var(--k)); cursor: pointer; transition: transform 120ms var(--ease); }
.helpbtn:active { transform: scale(0.95); }
.helpbtn b { min-width: 20px; height: 20px; border-radius: 10px; display: grid; place-items: center; background: var(--brand); color: #fff; font-size: 12px; }
@media (max-width: 599px) { .helpbtn span { display: none; } .helpbtn { padding: 0 8px; } }
.under { display: contents; }
.buddy { display: none; }
@media (min-width: 1100px) {
  .body.solo { position: relative; }
  .buddy { display: block; position: absolute; left: max(0px, calc(50% - 560px)); top: 50%; translate: 0 -60%; pointer-events: none; animation: buddy-in 520ms var(--spring) both; }
  .body.solo > :deep(.qa) { padding-left: 120px; }
}
@keyframes buddy-in { from { opacity: 0; transform: translateX(-20px) scale(0.95); } }
</style>
