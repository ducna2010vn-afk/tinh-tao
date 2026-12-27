<script setup lang="ts">
import { trNow } from '~/composables/useT'
useHead({ htmlAttrs: { class: 'lock' } })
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
const redeemFrom = typeof route.query.tu === 'string' ? route.query.tu : undefined
const seed = Date.now() % 1e9

const queue = ref<Item[]>([])
const lessonMode = mode === 'bai' || mode === 'on-tap' || mode === 'thich-ung' || mode === 'sua-sai'
const ADAPT_SIZE = 10
let runId = ''
let tactics: number[] = []
const pending: Item[] = []
let received = 0
let made = 0
const total = ref(0)
const isBoss = ref(false)
const loaded = ref(false)
const busy = ref(false)
const netErr = ref('')
let retryFn: (() => void) | null = null
// lỗi mạng và lỗi máy chủ đổi thành câu dễ hiểu; lời từ chối viết sẵn cho người chơi (4xx) giữ nguyên
const plain = (e: any) => !e?.code ? 'Mạng đang yếu hoặc mất. Kiểm tra Wi-Fi hoặc 4G nhé.'
  : e.code === 409 ? 'Lượt chơi này đã hết hạn. Bạn vào lại bài nhé.'
  : e.code === 404 || e.code === 429 || e.code >= 500 ? 'Máy chủ đang bận. Bạn đợi một lát nhé.' : e.message
function fail(e: any, again?: () => void) { netErr.value = plain(e); retryFn = e?.code && e.code !== 429 ? null : again ?? null }
const R = rng(seed + 1)
let adaptStep = 0
let pirateAt = -1
const raid = ref<null | { load: Promise<Item | null> }>(null)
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
  if (!prep || (prep.done && !prep.item)) return
  raid.value = { load: prep.load }
}
function endRaid(r: { won: boolean | null }) {
  if (r.won !== null) log({ type: 'pirate', lesson, outcome: r.won ? 'win' : 'lose', seed })
  raid.value = null
  shownAt = Date.now()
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
    if (e?.code === 403) return navigateTo('/', { replace: true })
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
const seen = new Map<string, number>()
const wrongs = ref<Item[]>([])
const skipped = ref(0)
const startedAt = Date.now()
let shownAt = Date.now()

const ready = ref(false)
const fb = ref<null | { correct: boolean; title: string; text: string }>(null)
const over = ref<null | 'win' | 'lose'>(null)
const lostReason = ref('')
const qref = ref<any>(null)
const hurt = ref(0)
const sky = useState('sky', () => 1)
sky.value = lessonMode && mode === 'bai' ? chapter.n : 1
const night = useNight()
const medalEl = ref<HTMLElement | null>(null)
watch(fb, v => { if (v?.correct) nextTick(() => medalEl.value && burst(medalEl.value, ['sao', 'var(--gold)', 'var(--c1)', 'var(--c4)', 'var(--c2)', 'var(--c5)'], { n: 18, r: 1.35, spread: 2.9, size: 28 })) })

const comps: Record<Item['kind'], any> = { choice: QChoice, order: QOrder, hotspot: QHotspot, inbox: QInbox, call: QCall, branch: QCall }
const textOnly = computed(() => item.value?.kind === 'order' || (item.value?.kind === 'choice' && !item.value.scene))
const needsCheck = computed(() => ['choice', 'order', 'hotspot'].includes(item.value?.kind ?? ''))
const progress = computed(() => lessonMode ? (right.value + skipped.value) / Math.max(total.value, 1) : Math.min(combo.value / 10, 1))
const best = computed(() => state.value.best[mode] ?? 0)


// dịch cả câu trước rồi mới cắt; "Mr.", "No." không phải hết câu
const tr = (s?: string) => (s && trNow(s)) || s
const firstSentence = (t?: string) => (t ?? '').match(/^.+?(?<!\b(?:Mr|Mrs|Ms|Dr|No))[.!?](?=\s|$)/)?.[0] ?? t ?? ''
const PRAISE = ['Tuyệt vời!', 'Chính xác!', 'Giỏi lắm!', 'Rất cảnh giác!']
const VET_GOOD = ['Tuyệt vời!', 'Mắt tinh thật!', 'Quá đỉnh!', 'Kẻ gian hết đường!', 'Cảnh giác lắm!', 'Cứ thế nhé!']
const VET_BAD = ['Không sao, thử lại nhé!', 'Đọc chậm lại một chút!', 'Lần sau sẽ nhận ra!', 'Ai cũng có lúc nhầm mà!']
const vetLine = ref<{ text: string; mood: Mood } | null>(null)
let sinceVet = 0, vetTimer: ReturnType<typeof setTimeout> | undefined
function vetSay(text: string, mood: Mood) {
  vetLine.value = { text, mood }; sinceVet = 0
  clearTimeout(vetTimer); vetTimer = setTimeout(() => (vetLine.value = null), 2200)
}
vetSay(boss ? 'Trùm đây rồi! Bình tĩnh nhé.' : lessonMode ? 'Bắt đầu nào! Đọc kỹ nhé.' : 'Phá kỷ lục nào!', boss ? 'determined' : 'wave')
onBeforeUnmount(() => clearTimeout(vetTimer))
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)]!
function onAnswer(r: { correct: boolean; detail?: any; fb?: string; fatal?: boolean; loss?: number; note?: string }) {
  const it = item.value
  if (it.ri === pirateAt && mode === 'bai' && !raidPrep && (r.correct || hearts.value > 1)) prepRaid()
  answered.value++
  const attempt = (seen.get(it.id) ?? 0) + 1; seen.set(it.id, attempt)
  log({
    mode, lesson, item: it.id, kind: it.kind, scam: it.scam, chapter: it.chapter, diff: it.diff, cat: it.cat, channel: it.channel ?? it.scene?.channel, correct: r.correct, rtMs: Date.now() - shownAt,
    attempt, trial: answered.value, hearts: hearts.value, combo: combo.value, advice: advice.value || undefined, timeout: !!r.detail?.timeout,
    fatal: !!r.fatal, slow: !!state.value.profile?.slow, detail: r.detail, seed,
  })
  const text = [tr(r.note), firstSentence(tr(r.fb || it.feedback))].filter(Boolean).join(' ')
  if (r.correct) {
    right.value++; combo.value++
    score.value += Math.round(10 * Math.min(1 + 0.25 * (combo.value - 1), 3)) + (helped ? 3 : 0)
    helped = false
    play('correct')
    sinceVet++
    if ([3, 5, 8, 12, 20].includes(combo.value)) { play('combo'); vetSay(`${combo.value} câu đúng liền!`, 'happy') }
    else if (sinceVet >= 3 && Math.random() < 0.35) vetSay(pick(VET_GOOD), 'happy')
    fb.value = { correct: true, title: tr(PRAISE[combo.value % PRAISE.length]!)!, text }
    return
  }
  combo.value = 0
  if (!wrongs.value.some(w => w.id === it.id)) wrongs.value.push(it)
  helped = false
  play('wrong')
  if (++sinceVet >= 3 && Math.random() < 0.5) vetSay(pick(VET_BAD), 'sad')
  hurt.value++
  if (mode === 'vi-tien') {
    if (it.scam === false) trust.value = Math.max(0, trust.value - 20)
    else wallet.value = Math.max(0, wallet.value - (r.loss || it.loss || 10_000_000))
    if (r.fatal) { wallet.value = 0; lostReason.value = 'Bạn đã mắc đòn chí mạng.' }
  } else hearts.value--
  fb.value = { correct: false, title: tr(it.scam === false ? 'Đây là tình huống thật' : 'Chưa đúng')!, text }
}

const swap = (full: Item) => { queue.value[0] = { ...full, key: item.value.key } }
async function grade(detail: any) {
  busy.value = true
  try {
    const g = await runner.answer(runId, item.value.ri!, detail, helped, answered.value, received)
    netErr.value = ''
    pending.push(...g.next); received += g.next.length
    swap(g.item)
    await nextTick()
    return g
  } finally { busy.value = false }
}
async function check() {
  if (!ready.value || fb.value || busy.value) return
  try {
    const g = await grade(qref.value.response())
    const local = qref.value.grade()
    onAnswer({ ...local, correct: g.correct, note: g.note ?? local.note })
  } catch (e) { fail(e, check) }
}
let lastFinal: { correct: boolean } | null = null
let callK = 0
async function onEmit(r: { correct: boolean; detail?: any; fb?: string; fatal?: boolean; loss?: number }) {
  const kind = item.value.kind
  if ((kind === 'call' || kind === 'branch') && !r.detail?.timeout) return onAnswer({ ...r, correct: !!lastFinal?.correct })
  try { const g = await grade(r.detail); onAnswer({ ...r, correct: g.correct }) } catch (e) { qref.value?.reset?.(); fail(e, () => onEmit(r)) }
}
async function judge(st: number, i: number) {
  try {
    const r = await runner.step(runId, item.value.ri!, st, i, callK, helped, answered.value, received)
    netErr.value = ''
    callK++
    if (r.next?.length) { pending.push(...r.next); received += r.next.length }
    if (r.final) { lastFinal = r.final; swap(r.final.item); await nextTick() }
    return r.choice ?? r.final!.item.steps![st]!.choices[i]
  } catch (e) { fail(e, () => {}); throw e }
}

const turn = ref(0)
watch([() => item.value?.key ?? item.value?.id, turn], () => { const it = item.value; if (!it) return; ready.value = false; callK = 0; lastFinal = null; shownAt = Date.now(); if (it.prompt) speak(it.prompt) }, { immediate: true })
async function proceed() {
  if (!fb.value || over.value || busy.value) return
  const dead = mode === 'vi-tien' ? wallet.value <= 0 || trust.value <= 0 : hearts.value <= 0
  if (dead) return end('lose')
  let more: Item | null = null
  if (mode === 'thich-ung' && made < ADAPT_SIZE) {
    busy.value = true
    try { more = await moreAdaptive() } catch (e) { return fail(e, proceed) } finally { busy.value = false }
  }
  turn.value++
  const it = queue.value.shift()!
  if (it.ri === pirateAt && mode === 'bai') startRaid()
  const wasWrong = !fb.value.correct
  hushSpeech()
  fb.value = null
  advice.value = ''
  if (lessonMode) {
    if (more) queue.value.push(more)
    if (wasWrong && !isBoss.value) { if (seen.get(it.id) === 1) queue.value.push(it); else skipped.value++ }
    if (!queue.value.length) return end('win')
  } else if (pending.length) queue.value.push(pending.shift()!)
  else return end('lose')
}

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
    ? (boss ? 'Kẻ gian không lừa được bạn.' : right.value === answered.value ? 'Bạn không sai câu nào.' : 'Bạn đã làm lại cả những câu sai.')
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

const playerEl = ref<HTMLElement | null>(null)
const phase = ref<'wait' | 'shatter' | 'streak' | 'boost' | 'level' | 'result'>('result')
const reward = ref<Result | null>(null)
const saveErr = ref('')
const saving = ref(false)
const endRun = () => runner.end(runId).catch((e: Error) => { saveErr.value = plain(e); return null })
async function saveAgain() {
  saving.value = true; saveErr.value = ''
  const r = await endRun()
  if (r) { reward.value = r; countUp('a', lessonMode ? r.xp : score.value, 0) }
  saving.value = false
}
const afterBoost = () => { phase.value = reward.value && reward.value.to > reward.value.from ? 'level' : 'result'; if (phase.value === 'result') play(over.value === 'win' || newBest.value ? 'done' : 'lose') }
const afterStreak = () => { if (reward.value?.boost) phase.value = 'boost'; else afterBoost() }
let endShown = false
watch([over, phase], ([o, p]) => {
  if (!o || p !== 'result' || endShown) return
  endShown = true
  setTimeout(() => (endMood.value = celebrate.value ? 'cheer' : 'sad'), 650)
  countUp('a', lessonMode ? xpEarned.value : score.value, 900)
  countUp('b', right.value, 1040)
})
async function end(r: 'win' | 'lose') {
  phase.value = 'wait'
  over.value = r
  endedAt.value = Date.now()
  logSession(r)
  vetLine.value = null
  if (mode === 'vi-tien' && !lostReason.value) lostReason.value = wallet.value <= 0 ? 'Ví tiền đã cạn.' : 'Uy tín về 0 vì nghi ngờ nhầm quá nhiều tình huống thật.'
  const wait = runId ? endRun() : Promise.resolve(null)
  const after = async () => { reward.value = await wait; if (reward.value?.first) { phase.value = 'streak'; play('fire') } else afterStreak() }
  if (r === 'lose') { phase.value = 'shatter'; setTimeout(() => play('lose'), 1900); setTimeout(after, 3000) }
  else after()
}
const weekDays = computed(() => {
  const t = (new Date().getDay() + 6) % 7
  return ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d, i) => ({ d, on: i <= t && t - i < streakNow.value, today: i === t }))
})
const xpEarned = computed(() => reward.value?.xp ?? 0)
const endedAt = ref(0)
const minutes = computed(() => mmss(Math.round((endedAt.value - startedAt) / 1000)))
const newBest = computed(() => !lessonMode && score.value > 0 && score.value > startBest)
const endStats = computed(() => [
  { cls: 'gold', art: lessonMode ? 'bolt' : 'cup', label: lessonMode ? (reward.value && reward.value.mult > 1 ? `KN ×${reward.value.mult}` : 'Tổng KN') : 'Điểm', v: lessonMode && !reward.value ? '–' : shown.a },
  { cls: 'green', art: 'dich', label: 'Câu đúng', v: `${shown.b}/${answered.value}` },
  { cls: 'brand', art: 'dongho', label: 'Thời gian', v: minutes.value },
])
const celebrate = computed(() => over.value === 'win' || newBest.value)

const quitting = ref(false)
const leave = () => router.push(mode === 'bai' || (mode === 'sua-sai' && lesson) ? '/' : '/thu-thach')
const canRedeem = computed(() => mode !== 'sua-sai' && !!reward.value?.redeem && !saveErr.value)
const redeemSub = computed(() => over.value === 'lose' && mode === 'bai'
  ? `Đúng cả ${reward.value?.redeem} câu là vẫn qua bài. Chỉ một lượt, sai là hết.`
  : `Chơi lại ${reward.value?.redeem} câu vừa sai khi còn nhớ. Chỉ một lượt.`)
const again = () => router.replace({ query: { ...route.query, lan: String(Date.now()) } })
const redeem = () => router.push({ path: '/choi', query: { 'che-do': 'sua-sai', tu: runId, ...(lesson ? { bai: lesson } : {}) } })
const showWrong = ref(false)
const wide = useMedia('(min-width: 1100px)')
const stageVet = useMedia('(min-width: 900px) and (min-height: 600px)') // Ớt đã đứng sẵn cạnh câu hỏi
const flat = useMedia('(orientation: landscape) and (max-height: 599px)')
const roomy = useMedia('(min-width: 700px) and (min-height: 501px)')
const reading = ref(false)
async function listen() {
  if (reading.value) return hushSpeech()
  reading.value = true
  await speak(`${fb.value!.title}. ${fb.value!.text}`, true)
  reading.value = false
}
const canRead = import.meta.client && 'speechSynthesis' in window
const footEl = ref<HTMLElement | null>(null)
const footH = ref(0)
let footRo: ResizeObserver | undefined
watch(footEl, el => {
  footRo?.disconnect(); footH.value = 0
  if (el) { footRo = new ResizeObserver(() => (footH.value = Math.ceil(el.getBoundingClientRect().height))); footRo.observe(el) }
})
// tấm chấm trồi lên làm vùng câu hỏi thấp đi: cuộn tới hàng đáp án để không nút nào bị cắt ngang
const showPick = () => { const qa = document.querySelector('.qa:has(button)'); if (fb.value && qa) qa.scrollTo({ top: qa.scrollHeight }) }
watch(footH, showPick, { flush: 'post' })
onBeforeUnmount(() => footRo?.disconnect())

const helpLeft = ref(2)
const logSession = (outcome: 'win' | 'lose' | 'quit') => log({ type: 'session', mode, lesson, outcome, durMs: Date.now() - startedAt, n: answered.value, right: right.value, score: score.value, hearts: hearts.value, helps: 2 - helpLeft.value, seed })
onBeforeUnmount(() => { if (!over.value && answered.value) logSession('quit') })
const helping = ref<0 | 1 | 2>(0)
const advice = ref('')
const copied = ref(false)
let helped = false
const canHelp = computed(() => helpLeft.value > 0 && !fb.value && !advice.value && ['hotspot', 'inbox', 'call', 'branch'].includes(item.value?.kind ?? ''))
async function helpLink() {
  const it = item.value, st = it.steps?.[0]
  const d = { k: it.kind !== 'inbox' && it.kind !== 'hotspot' && st?.via !== 'msg' ? 'call' : 'msg', c: st?.channel ?? it.channel, s: st?.sender ?? it.sender ?? it.caller?.name, m: it.message ?? st?.say, x: it.ctx }
  try { const r = await $fetch<{ id: string }>('/api/help', { method: 'POST', body: d }); return `${location.origin}/h/${r.id}` }
  catch { return `${location.origin}/hoi#${encodeURIComponent(JSON.stringify(d))}` }
}
async function shareHelp() {
  const url = await helpLink(), vi = 'Mình đang gặp tình huống này, xem giúp mình có phải lừa đảo không?', text = trNow(vi) ?? vi
  try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); copied.value = true } } catch {  }
  helping.value = 2
}
function gotAdvice(a: string) {
  advice.value = a; helping.value = 0; helpLeft.value--; helped = a !== 'Không liên lạc được'
  log({ type: 'help', item: item.value.id, advice: a, seed })
}
</script>

<template>
  <div ref="playerEl" class="player" :class="{ play: !over || phase === 'shatter', fin: over && phase === 'result' }" :style="{ '--c': lesson ? chapter.color : undefined, '--san': `url(/art/san/${sky}${night ? '-dem' : ''}.webp)` }">
    <div v-if="over && (phase === 'wait' || phase === 'streak')" class="saving" role="status"><div class="sv"><img :src="`/art/be/${sky}${night ? '-dem' : ''}.webp`" alt=""><Vet mood="think" :size="150" no-tap no-shadow /></div><p>Đang lưu kết quả…</p></div>
    <div v-else-if="over && phase === 'result'" class="end" :class="over">
      <div v-if="celebrate" class="confetti" aria-hidden="true">
        <img v-for="k in 26" :key="k" :src="`/art/${GIAY[k % GIAY.length]}.webp`" alt="" :style="{ '--x': `${(k * 37) % 100}%`, '--d': `${900 + (k % 9) * 130}ms`, '--r': `${k * 47 - 500}deg`, '--s': `${22 + (k % 4) * 7}px`, '--w': `${(k % 2 ? 1 : -1) * (14 + (k % 5) * 9)}px` }">
      </div>
      <div class="e-scene" aria-hidden="true">
        <img v-if="celebrate" class="e-ring" src="/art/thuong/hao-quang.webp" alt="">
        <img class="e-hero" :src="`/art/vat/${HERO[sky - 1]}${night ? '-dem' : ''}.webp`" alt="">
        <img class="be" :src="`/art/be/${sky}${night ? '-dem' : ''}.webp`" alt="">
        <Vet :mood="endMood" :size="stageVet ? 270 : flat ? 104 : 156" no-shadow />
        <img v-if="celebrate" class="cup" src="/art/thuong/cup-to.webp" alt="">
        <img v-else class="rain" src="/art/thuong/may-mua.webp" alt="">
      </div>
      <div class="e-main">
      <h1 class="e-title" :class="celebrate ? 'win' : 'lose'">{{ endTitle }}</h1>
      <p class="e-sub">{{ endSub }}</p>
      <p v-if="mode === 'vi-tien'" class="reason e-sub">{{ lostReason }}</p>
      <div class="ticket">
        <div class="stats">
          <div v-for="(st, i) in endStats" :key="st.cls" class="stat" :class="st.cls" :style="{ '--i': i }">
            <Art :name="st.art" :size="48" />
            <b>{{ st.v }}</b>
            <small>{{ st.label }}</small>
          </div>
        </div>
        <ul v-if="reward && (reward.parts.length > 1 || reward.items.length)" class="gains">
          <li v-for="(g, i) in reward.parts" :key="g.label" :style="{ '--i': i }"><span>{{ g.label }}</span><i /><b>+{{ g.xp }} KN</b></li>
          <li v-for="(it, i) in reward.items" :key="i" :style="{ '--i': reward.parts.length + i }"><span class="gift"><BoostIcon :kind="it" :size="26" />Quà</span><i /><b>{{ ITEM_NAME[it] }}</b></li>
        </ul>
        <Art v-if="celebrate" name="dung" :size="68" class="seal" />
      </div>
      <p v-if="!lessonMode" class="bestline e-late">Kỷ lục: {{ Math.max(best, score) }} điểm<span v-if="reward" class="gain">+{{ reward.xp }} KN</span></p>
      <div v-if="saveErr" class="save-err e-late" role="alert"><Icon name="warn" :size="24" /><p><b>Chưa lưu được kết quả</b>{{ saveErr }}</p><button type="button" class="btn red" :disabled="saving" @click="saveAgain">Lưu lại</button></div>
      <div v-if="canRedeem" class="redeem e-late">
        <img src="/art/thuong/tim-bang.webp" width="76" height="76" alt="" class="rd-art">
        <div class="rd-text"><b>Sửa sai</b><span>{{ redeemSub }}</span></div>
        <button class="btn gold rd-go" @click="redeem">Sửa {{ reward!.redeem }} câu</button>
      </div>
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
        <template v-else>
          <button v-if="mode !== 'sua-sai'" class="btn" :class="canRedeem ? 'ghost' : 'shine'" @click="again">Chơi lại</button>
          <button v-else-if="lesson" class="btn shine" @click="router.push({ path: '/choi', query: { bai: lesson } })">Học lại bài</button>
          <button class="btn ghost" @click="leave">Về trang trước</button>
        </template>
      </div>
      </div>
    </div>

    <template v-else>
      <div class="under" :inert="!!raid">
      <header class="bar">
        <button class="x" aria-label="Thoát" @click="quitting = true"><Icon name="close" :size="26" /></button>
        <div v-if="mode === 'vi-tien'" class="meters">
          <span class="meter"><Icon name="wallet" :size="16" class="gold-i" /><span class="track"><span class="fill gold" :style="{ width: (wallet / 50_000_000) * 100 + '%' }" /></span></span>
          <span class="meter"><Icon name="shield" :size="16" class="brand-i" /><span class="track"><span class="fill brandf" :style="{ width: trust + '%' }" /></span></span>
        </div>
        <div v-else class="track"><span class="fill" :style="{ width: Math.max(progress * 100, 5) + '%' }"><i :key="progress" class="sheen" /></span></div>
        <span v-if="mode === 'vi-tien'" class="score"><Icon name="trophy" :size="20" />{{ score }}</span>
        <span v-else :key="hurt" class="hearts" :class="{ low: hearts === 1, hit: hurt }"><Art name="heart" :size="38" />{{ hearts }}</span>
        <BoostChip />
        <button v-if="canHelp" class="helpbtn" aria-label="Gọi người thân" @click="helping = 1"><Icon name="phone" :size="20" /><span>Hỏi người thân</span><b>{{ helpLeft }}</b></button>
      </header>
      <div v-if="!lessonMode" class="sub">
        <span>Điểm <b>{{ score }}</b></span>
        <Transition name="combo"><span v-if="combo > 1" :key="combo" class="combo"><Icon name="flame" :size="16" /> Chuỗi đúng ×{{ combo }}</span></Transition>
        <span>Kỷ lục <b>{{ Math.max(best, score) }}</b></span>
      </div>
      <div v-else-if="boss || mode === 'on-tap' || mode === 'sua-sai'" class="sub"><span class="boss"><Icon :name="boss ? 'crown' : mode === 'sua-sai' ? 'heart' : 'target'" :size="18" /> {{ mode === 'sua-sai' ? 'Sửa sai: một tim, một lượt' : mode === 'on-tap' ? 'Ôn lại câu đã sai' : isBoss ? queue[0]?.cat : `Thử thách cuối chương ${chapter.n}` }}</span></div>
      <div v-if="mode === 'vi-tien'" class="sub money"><span>{{ formatMoney(wallet) }}</span><span>Uy tín {{ trust }}</span></div>

      <main class="body" :class="{ solo: textOnly }" :style="footH ? { paddingBottom: `${footH + 12}px` } : undefined">
        <div v-if="textOnly && wide" class="buddy" aria-hidden="true"><img :src="`/art/be/${sky}${night ? '-dem' : ''}.webp`" alt=""><Vet :mood="fb ? (fb.correct ? 'happy' : 'sad') : 'think'" :size="190" no-tap no-shadow /></div>
        <Transition name="slide" mode="out-in">
          <component :is="comps[item.kind]" v-if="item" :key="`${(item as any).key ?? item.id}-${turn}`" ref="qref" :item="item" :locked="!!fb || busy" :paused="helping > 0 || !!raid || quitting" v-bind="item.kind === 'call' || item.kind === 'branch' ? { judge } : {}" @ready="ready = $event" @answer="onEmit" />
        </Transition>
        <p v-if="advice" class="advice pop"><Icon name="user" :size="18" /> Người thân bảo: <b>{{ advice }}</b>. Quyết định vẫn là của bạn.</p>
      </main>

      <footer v-if="fb || needsCheck" ref="footEl" class="foot" :class="fb && (fb.correct ? 'ok' : 'bad')">
        <Transition name="sheet">
          <div v-if="fb" class="fb" role="status">
            <span ref="medalEl" class="badge"><Art :name="fb.correct ? 'dung' : 'sai'" :size="78" /></span>
            <div>
              <h2>{{ fb.title }}</h2>
              <p>{{ fb.text }}</p>
            </div>
          </div>
        </Transition>
        <div v-if="fb" class="fb-go">
          <button v-if="canRead" type="button" class="btn ghost listen" @click="listen"><Art name="loa" :size="34" />{{ reading ? 'Dừng' : 'Nghe' }}</button>
          <button class="btn" :class="fb.correct ? 'green' : 'red'" @click="proceed">Tiếp tục</button>
        </div>
        <button v-else-if="needsCheck" class="btn" :disabled="!ready || busy" @click="check">Kiểm tra</button>
      </footer>
      </div>
    </template>

    <StreakFire :streak="over ? 0 : combo" :style="footH ? { bottom: `${footH}px` } : undefined" />
    <div v-if="netErr" class="net" :class="{ mid: !footH }" role="alert" :style="footH ? { bottom: `${footH + 10}px` } : undefined">
      <span v-if="!footH" class="net-art" aria-hidden="true"><img :src="`/art/be/${sky}${night ? '-dem' : ''}.webp`" alt=""><Art name="matmang" :size="104" /><Vet mood="sad" :size="128" no-tap no-shadow /></span>
      <p><Art v-if="footH" name="matmang" :size="46" />{{ netErr }}</p>
      <div><button v-if="retryFn" class="btn" @click="netErr = ''; retryFn!()">Thử lại</button><button class="btn ghost" @click="leave">Thoát</button></div>
    </div>
    <PirateAttack v-if="raid" :run-id="runId" :load="raid.load" @done="endRaid" />
    <Transition name="shatter-out"><StreakScreen v-if="over && phase === 'streak'" :streak="streakNow" :days="weekDays" @done="afterStreak" /></Transition>
    <Transition name="shatter-out"><BoostScreen v-if="over && phase === 'boost'" @done="afterBoost" /></Transition>
    <Transition name="shatter-out"><LevelUp v-if="over && phase === 'level' && reward" :result="reward" @done="phase = 'result'; play('done')" /></Transition>

    <Teleport to="body">
      <Transition name="shatter-out">
        <ScreenBreak v-if="phase === 'shatter'" :target="playerEl" @hit="play('crack')" @break="play('shatter')">
          <LoseHeart :text="mode === 'sua-sai' ? 'Sai mất rồi…' : lessonMode ? 'Hết tim mất rồi…' : 'Thua mất rồi…'" />
        </ScreenBreak>
      </Transition>
    </Teleport>

    <Transition name="vetpop"><VetSay v-if="vetLine && !over && roomy && (textOnly || !stageVet)" :key="vetLine.text" class="vet-pop" :text="vetLine.text" :mood="vetLine.mood" /></Transition>

    <Transition name="pop">
      <Pop v-if="helping === 1" key="1" label="Hỏi người thân" art="thuong/pop-nguoi-than" mood="think" @close="helping = 0">
        <h2>Hỏi người thân</h2>
        <p>Gửi tình huống này cho con cháu, bạn bè qua Zalo. Đồng hồ đang dừng.</p>
        <button class="btn" @click="shareHelp"><Icon name="forward" :size="20" /> Gửi tình huống</button>
        <button class="btn ghost" @click="helping = 2">Đã hỏi trực tiếp</button>
      </Pop>
      <Pop v-else-if="helping" key="2" label="Người thân bảo gì?" art="thuong/pop-nguoi-than" mood="think" @close="helping = 0">
        <h2>Người thân bảo gì?</h2>
        <p>{{ copied ? 'Đã chép link, dán vào Zalo để gửi. ' : '' }}Bấm đúng lời khuyên bạn nhận được.</p>
        <button class="btn red" @click="gotAdvice('Lừa đảo')"><Icon name="warn" :size="20" /> Bảo là lừa đảo</button>
        <button class="btn green" @click="gotAdvice('An toàn')"><Icon name="shield" :size="20" /> Bảo là an toàn</button>
        <button class="btn ghost" @click="gotAdvice('Không liên lạc được')">Không liên lạc được</button>
      </Pop>
      <Pop v-else-if="quitting" key="3" label="Thoát bài" art="thuong/pop-thoat" mood="sad" tone="hong" @close="quitting = false">
        <h2>Khoan đã, bạn muốn dừng?</h2>
        <p>Tiến độ của lượt này sẽ không được lưu.</p>
        <button class="btn" @click="quitting = false">Tiếp tục chơi</button>
        <button class="btn ghost quit" @click="leave">Thoát</button>
      </Pop>
    </Transition>
  </div>
</template>

<style scoped>
.player { height: 100dvh; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; max-width: 640px; margin: 0 auto; }
.player.play { position: relative; height: 100dvh; overflow: hidden; }
@media (min-width: 900px) { .player.play { max-width: 1180px; padding-inline: 24px; } }
@media (orientation: landscape) and (max-height: 500px) and (min-width: 640px) { .player.play { max-width: none; padding-inline: max(12px, env(safe-area-inset-left)); } .player.play :deep(.qa) { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); gap: 0 20px; } .player.play :deep(.qa-scene) { --k: calc(var(--ku) * 0.78); } }
@media (min-width: 1280px) and (min-height: 760px) {
  .player.play { max-width: 1400px; --k: calc(var(--ku) * 1.14); --fs: calc(17px * var(--k)); font-size: var(--fs); }
  .player.play :deep(.qa .card) { min-height: 64px; padding: 16px 18px; border-radius: 18px; }
  .player.play :deep(.qa-side .btn) { min-height: 60px; }
  .player.play :deep(.qa .prompt) { font-size: calc(24px * var(--k)); line-height: 1.3; }
}
.bar { display: flex; align-items: center; gap: 14px; padding: max(14px, env(safe-area-inset-top)) 16px 12px; }
.x { flex: none; border: 0; border-radius: 18px; background: var(--card); box-shadow: inset 0 1.5px 0 var(--lit), 0 5px 0 var(--edge), 0 12px 16px -10px var(--sh); margin-bottom: 5px; color: var(--muted); cursor: pointer; padding: 0; width: 50px; height: 50px; place-items: center; display: grid; transition: background-color 120ms, transform 90ms var(--ease), box-shadow 90ms var(--ease); }
.x .icon { stroke: currentColor; stroke-width: 1.6; stroke-linejoin: round; }
.x:hover { background: var(--surface); }
.x:active { transform: translateY(5px); box-shadow: 0 0 0 var(--edge); }
.track { position: relative; flex: 1; min-width: 80px; height: 26px; border-radius: 13px; background: color-mix(in srgb, var(--card) 72%, var(--edge)); box-shadow: inset 0 3px 5px var(--sh), 0 1.5px 0 var(--lit); overflow: hidden; }
.fill { position: absolute; inset: 4px auto 4px 4px; max-width: calc(100% - 8px); min-width: 22px; border-radius: 10px; overflow: hidden; background: var(--c, var(--brand)); box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.13); transition: width 700ms var(--spring); }
.sheen { position: absolute; inset: 0; background: linear-gradient(100deg, transparent 30%, rgba(255, 255, 255, 0.75) 50%, transparent 70%); transform: translateX(-110%); animation: sheen 900ms var(--ease) 260ms both; }
@keyframes sheen { to { transform: translateX(110%); } }
.fill::before { content: ''; position: absolute; left: 8px; right: 8px; top: 3px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.5); }
.fill.gold { background: var(--gold); } .fill.brandf { background: var(--brand); }
.meters { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.meter { display: flex; align-items: center; gap: 6px; }
.meter .track { height: 16px; }
.gold-i { color: var(--gold-ink); } .brand-i { color: var(--brand-ink); }
.hearts { display: inline-flex; align-items: center; gap: 5px; color: var(--red-ink); font-weight: 900; font-size: calc(24px * var(--k)); font-variant-numeric: tabular-nums; }
.hearts.hit .art { animation: hurt 600ms var(--ease); }
.hearts.low .art { animation: beat 0.9s ease-in-out infinite; }
@keyframes hurt { 20% { transform: scale(1.35); } 40% { transform: scale(0.85) rotate(-12deg); } 60% { transform: rotate(10deg); } }
@keyframes beat { 50% { transform: scale(1.18); } }
.score { display: inline-flex; gap: 4px; align-items: center; font-weight: 900; color: var(--gold-ink); }
.sub { display: flex; justify-content: space-between; align-items: center; padding: 0 18px; font-size: calc(17px * var(--k)); color: var(--muted); min-height: 26px; }
.sub b { color: var(--heading); }
.money { color: var(--gold-ink); }
.combo { display: inline-flex; align-items: center; gap: 4px; color: #f97316; font-weight: 900; }
.combo-enter-active { animation: pop 360ms var(--spring); }
.combo-leave-active { display: none; }
.boss { display: inline-flex; align-items: center; gap: 6px; color: var(--gold-ink); font-weight: 900; }
.body { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 10px 16px max(14px, env(safe-area-inset-bottom)); }
.body > * { flex: 1; }

.foot { position: fixed; left: 0; right: 0; bottom: 0; z-index: 5; padding: 14px 16px max(12px, env(safe-area-inset-bottom)); border-radius: 30px 30px 0 0; background: var(--card); box-shadow: 0 -1px 0 var(--lit), 0 -14px 34px -16px var(--sh); transition: background-color 200ms var(--ease); }
.foot.ok { background: var(--green-soft); }
.foot.bad { background: var(--red-soft); }
.fb { display: flex; gap: 14px; align-items: flex-start; margin-bottom: 14px; }
.badge { position: relative; flex: none; display: grid; margin: -30px 0 0 -4px; animation: medal 620ms var(--spring) both; }
@keyframes medal { from { transform: scale(0.2) rotate(-90deg); opacity: 0; } }
.bad .badge { animation-name: medal-bad; }
@keyframes medal-bad { from { transform: scale(1.7); opacity: 0; } }
.ok h2 { color: var(--green-ink); } .bad h2 { color: var(--red-ink); }
.fb h2 { font-size: calc(26px * var(--k)); }
.fb p { margin: 2px 0 0; color: var(--text); font-size: calc(18px * var(--k)); line-height: 1.4; }
.fb-go { display: grid; grid-template-columns: auto 1fr; gap: 12px; }
.listen { gap: 6px; padding: 6px 18px 6px 12px; white-space: nowrap; }
.foot .listen { --ink: var(--text); }
@media (max-width: 359px) { .fb-go { gap: 8px; } .foot .fb-go .btn { padding-inline: 8px; white-space: nowrap; } }
@media (min-width: 900px) {
  .foot { display: flex; align-items: center; justify-content: flex-end; gap: 32px; min-height: 124px; padding-inline: max(40px, calc(50% - 560px)); }
  .foot .btn { flex: none; width: 290px; min-height: 66px; font-size: calc(21px * var(--k)); }
  .fb-go { flex: none; }
  .foot .fb-go .btn { width: auto; min-width: 136px; } .foot .fb-go .btn:last-child { min-width: 220px; }
  .badge { margin-top: -44px; }
  .badge .art { width: 104px; height: 104px; }
  .fb { flex: 1; margin: 0; align-items: center; }
}
.sheet-enter-active { transition: transform 260ms var(--ease), opacity 160ms; }
.sheet-enter-from { transform: translateY(34px); opacity: 0; }

.slide-enter-active { transition: transform 300ms var(--ease), opacity 220ms; }
.slide-leave-active { transition: transform 180ms var(--ease), opacity 160ms; }
.slide-enter-from { transform: translateX(60px) scale(0.98); opacity: 0; }
.slide-leave-to { transform: translateX(-50px) scale(0.98); opacity: 0; }
.end { position: relative; flex: none; min-height: 100%; display: flex; flex-direction: column; padding: 0 16px max(24px, env(safe-area-inset-bottom)); text-align: center; overflow-x: clip; }
/* Cảnh tính theo bề ngang đảo --w: vật của phần học phía sau, Ớt và cúp phía trước; phiếu kết quả đè lên chân đảo */
.e-scene { --w: min(104vw, 41dvh, 520px); position: relative; flex: none; order: 1; width: var(--w); height: calc(var(--w) * 0.93); margin: 0 0 calc(var(--w) * -0.17) calc(50% - var(--w) / 2); }
.e-scene > * { position: absolute; }
.e-scene .be { left: 0; width: 100%; bottom: 0; animation: s-be 760ms var(--ease) both; }
.e-hero { width: 40%; left: 11%; bottom: 52%; z-index: 1; animation: s-hero 820ms var(--spring) 260ms both; }
.e-scene :deep(.vet) { left: 60%; bottom: 44%; z-index: 2; translate: -50% 0; animation: s-vet 640ms var(--spring) 480ms both; }
.e-scene .rain { width: 40%; left: 41%; bottom: 75%; z-index: 1; animation: s-rain 700ms var(--ease) 700ms both, bobr 3.6s ease-in-out 1.4s infinite alternate; }
@keyframes s-rain { from { transform: translateX(90%); opacity: 0; } }
@keyframes bobr { to { transform: translateX(-10px); } }
.e-scene .cup { width: 32%; left: 68%; bottom: 30%; z-index: 3; animation: cup 700ms var(--spring) 760ms both; }
@keyframes s-be { from { transform: translateY(70%); opacity: 0; } }
@keyframes s-hero { from { transform: translateY(60%) scale(0.7); opacity: 0; } }
@keyframes s-vet { from { transform: translate(40%, -120%) rotate(18deg); opacity: 0; } 40% { opacity: 1; } }
@keyframes cup { from { transform: translateY(-150px) rotate(18deg); opacity: 0; } }
.e-main { display: contents; }
.end { align-items: center; gap: 12px; padding-top: max(28px, env(safe-area-inset-top)); }
.e-main > * { position: relative; z-index: 1; width: 100%; max-width: 560px; }
.ticket ~ *, .ticket { order: 2; }
.e-scene { align-self: flex-start; }
.e-title { position: relative; font-size: calc(38px * var(--k)); line-height: 1.1; letter-spacing: -0.02em; text-wrap: balance; animation: e-up 420ms var(--ease) 620ms both; }
.e-title.win { color: var(--heading); } .e-title.lose { color: var(--red-ink); }
.e-sub { margin: -4px 0 0; color: var(--sky-muted, var(--muted)); max-width: 420px; font-size: calc(19px * var(--k)); animation: e-up 420ms var(--ease) 720ms both; }
@keyframes e-up { from { opacity: 0; transform: translateY(12px); } }
.e-late { animation: e-up 420ms var(--ease) 1350ms both; }
.reason { margin: 0; }
.confetti { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.confetti img { position: absolute; top: -50px; left: var(--x); width: var(--s); animation: fall 3.4s cubic-bezier(0.3, 0.2, 0.6, 1) var(--d) both, waft 0.85s ease-in-out infinite alternate; }
@keyframes fall { from { transform: translateY(0) rotate(0); } 80% { opacity: 1; } to { transform: translateY(96vh) rotate(var(--r)); opacity: 0; } }
@keyframes waft { from { translate: calc(var(--w) * -1) 0; } to { translate: var(--w) 0; } }
.e-ring { left: 50%; top: 40%; width: 175%; translate: -50% -50%; animation: spin 90s linear infinite; }
.e-ring { filter: brightness(0) invert(1) opacity(1.6); } :root[data-night] .e-ring { filter: brightness(0) invert(1) opacity(0.45); }
@keyframes spin { to { rotate: 360deg; } }
/* Phiếu kết quả: một tấm giấy có răng cưa, đường xé, con dấu */
.ticket { --hole: 11px; position: relative; width: 100%; margin-top: 8px; filter: drop-shadow(0 10px 14px var(--sh)); animation: print 720ms var(--ease) 820ms both; }
@keyframes print { from { opacity: 0; transform: translateY(46px) rotate(-1.5deg); clip-path: inset(0 -20px 88% -20px); } to { clip-path: inset(-60px -20px -40px -20px); } }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); padding: 18px 4px 16px; border-radius: 24px 24px 0 0; background: radial-gradient(circle at 0 100%, transparent var(--hole), var(--card) calc(var(--hole) + 0.6px)) 0 0 / 51% 100% no-repeat, radial-gradient(circle at 100% 100%, transparent var(--hole), var(--card) calc(var(--hole) + 0.6px)) 100% 0 / 51% 100% no-repeat; }
.stats:last-child, .stats:has(+ .seal) { border-radius: 24px; background: var(--card); }
.stat { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 0 4px; }
.stat + .stat { border-left: 2px dashed var(--border); }
.stat .art { animation: st-in 480ms var(--spring) calc(1040ms + var(--i) * 110ms) both; }
@keyframes st-in { from { transform: scale(0.3) rotate(-20deg); opacity: 0; } }
.stat b { color: var(--heading); font-size: calc(28px * var(--k)); white-space: nowrap; font-weight: 900; font-variant-numeric: tabular-nums; line-height: 1.1; }
.stat.gold b { color: var(--gold-ink); } .stat.green b { color: var(--green-ink); } .stat.brand b { color: var(--brand-ink); }
.stat small { color: var(--muted); font-size: calc(16px * var(--k)); font-weight: 700; }
.gains { position: relative; list-style: none; margin: 0; padding: 18px 20px 20px; display: grid; gap: 11px; text-align: left; border-radius: 0 0 24px 24px; background: radial-gradient(circle at 0 0, transparent var(--hole), var(--card) calc(var(--hole) + 0.6px)) 0 0 / 51% 100% no-repeat, radial-gradient(circle at 100% 0, transparent var(--hole), var(--card) calc(var(--hole) + 0.6px)) 100% 0 / 51% 100% no-repeat; }
.gains::before { content: ''; position: absolute; left: 18px; right: 18px; top: -1px; border-top: 2px dashed var(--border); }
.gains li { display: flex; align-items: baseline; gap: 10px; font-weight: 700; font-size: calc(17px * var(--k)); line-height: 1.35; animation: e-up 360ms var(--ease) calc(1280ms + var(--i) * 90ms) both; }
.gains li > i { flex: 1; min-width: 16px; border-bottom: 2.5px dotted var(--border); translate: 0 -4px; }
.gains b { color: var(--gold-ink); white-space: nowrap; }
.gains .gift { display: inline-flex; align-items: center; gap: 8px; }
.seal { position: absolute; right: -10px; top: -44px; rotate: 12deg; animation: seal 420ms cubic-bezier(0.2, 1.3, 0.4, 1) 1750ms both; }
@keyframes seal { from { transform: scale(2.6); opacity: 0; } 50% { opacity: 1; } }
.bestline { margin: 0; color: var(--sky-muted, var(--muted)); }
.bestline .gain { margin-left: 10px; color: var(--gold-ink); font-weight: 800; }
@media (min-width: 900px) and (min-height: 600px), (min-width: 640px) and (orientation: landscape) and (max-height: 599px) {
  .player.fin { max-width: none; }
  .end { flex-direction: row-reverse; align-items: center; gap: 24px; padding: 28px max(40px, calc(50vw - 620px)); text-align: left; }
  .e-scene { --w: min(54vw, 78dvh, 740px); order: 0; margin: 0 auto; align-self: center; }
  .e-main { display: flex; flex-direction: column; flex: 0 0 min(480px, 40%); align-items: flex-start; gap: 14px; }
  .e-title { font-size: calc(clamp(44px, 4.2vw, 60px) * (0.5 + 0.5 * var(--k))); }
  .e-sub { font-size: calc(21px * var(--k)); margin: 0; }
  .end-actions { margin-top: 10px; }
}
@media (prefers-reduced-motion: reduce) { .e-scene > *, .e-scene :deep(.vet), .ticket, .stat .art, .gains li, .seal { animation: none; } .confetti { display: none; } }
.saving { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: var(--muted); font-weight: 800; }
.sv { position: relative; width: 260px; margin-bottom: 12px; animation: bobv 2.6s ease-in-out infinite alternate; }
.sv img { display: block; width: 100%; margin-top: 70px; }
.sv :deep(.vet) { position: absolute; left: 50%; bottom: 55%; translate: -50% 0; }
@keyframes bobv { to { transform: translateY(-10px); } }
.saving p { margin: 0; font-size: calc(20px * var(--k)); color: var(--heading); animation: e-up 420ms var(--ease) 300ms both; }
.net { position: fixed; left: 50%; bottom: max(16px, env(safe-area-inset-bottom)); translate: -50% 0; z-index: 40; width: min(480px, calc(100vw - 24px)); padding: 18px 16px 14px; border-radius: 26px; background: var(--card); box-shadow: inset 0 0 0 2.5px var(--red), var(--float); }
.net p { display: flex; align-items: center; gap: 10px; margin: 0 0 14px; color: var(--red-ink); font-weight: 800; font-size: calc(18px * var(--k)); line-height: 1.35; }
.net p .art { flex: none; }
/* chưa tải được câu nào thì báo giữa màn, không để trời trống */
.net.mid { bottom: auto; top: 50%; translate: -50% -50%; padding: 0 22px 22px; box-shadow: var(--float); }
.net.mid p { justify-content: center; margin: 14px 0 20px; color: var(--heading); font-size: calc(20px * var(--k)); text-align: center; text-wrap: balance; }
.net-art { position: relative; display: block; width: 180px; height: 190px; margin: -86px auto 0; }
.net-art > img:first-child { position: absolute; left: 0; bottom: 0; width: 100%; }
.net-art .vet { position: absolute; left: 50%; bottom: 46px; translate: -50% 0; }
@media (max-height: 500px) { .net.mid { top: calc(50% + 52px); } .net-art { zoom: 0.72; } .net.mid p { margin: 6px 0 12px; } }
.net-art .art { position: absolute; z-index: 1; right: -58px; top: 4px; }
.net div { display: flex; gap: 8px; }
.net .btn { flex: 1; }
.save-err { width: 100%; display: grid; grid-template-columns: auto 1fr; align-items: start; gap: 12px 10px; padding: 16px; border-radius: 24px; text-align: left; background: var(--red-soft); color: var(--red-ink); font-weight: 600; font-size: calc(17px * var(--k)); line-height: 1.4; }
.save-err p { margin: 0; } .save-err b { display: block; font-size: calc(19px * var(--k)); font-weight: 900; }
.save-err .btn { grid-column: 1 / -1; min-height: 52px; }
.redeem { width: 100%; display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 10px 14px; padding: 14px; text-align: left; border-radius: 26px; background: var(--card); box-shadow: inset 0 0 0 2.5px var(--gold), var(--float); }
.rd-art { animation: beat 1.6s ease-in-out 1.6s infinite; }
.rd-text { display: flex; flex-direction: column; gap: 2px; }
.rd-text b { color: var(--gold-ink); font-size: calc(18px * var(--k)); }
.rd-text span { color: var(--muted); font-size: calc(17px * var(--k)); font-weight: 700; line-height: 1.4; }
.rd-go { grid-column: 1 / -1; }
.mistakes { width: 100%; text-align: left; border-radius: 24px; background: var(--card); box-shadow: var(--float); overflow: hidden; }
.mk-head { width: 100%; display: flex; align-items: center; gap: 10px; padding: 12px 14px; border: 0; background: none; color: var(--text); font: inherit; font-weight: 900; font-size: calc(18px * var(--k)); min-height: 56px; cursor: pointer; text-align: left; }
.mk-head > span:nth-child(2) { flex: 1; }
.mk-n { min-width: 28px; height: 28px; padding: 0 6px; border-radius: 99px; display: grid; place-items: center; background: color-mix(in srgb, var(--red) 14%, var(--card)); color: var(--red-ink); font-size: calc(16px * var(--k)); }
.mk-chev { color: var(--muted); transform: rotate(90deg); transition: transform 240ms var(--ease); }
.mistakes.open .mk-chev { transform: rotate(-90deg); }
.mk-body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 320ms var(--ease); }
.mistakes.open .mk-body { grid-template-rows: 1fr; }
.mk-body ul { min-height: 0; overflow: hidden; list-style: none; margin: 0; padding: 0 12px; display: flex; flex-direction: column; gap: 8px; }
.mistakes.open .mk-body ul { padding-bottom: 12px; }
.mk-body li { display: flex; gap: 10px; padding: 10px 12px; border-radius: 14px; background: var(--red-soft); }
.mistakes.open li { animation: e-up 320ms var(--ease) both; animation-delay: calc(var(--i) * 50ms); }
.mk-x { flex: none; width: 22px; height: 22px; margin-top: 1px; border-radius: 50%; display: grid; place-items: center; background: var(--red); color: #fff; }
.mk-body b { display: block; color: var(--red-ink); font-size: calc(17px * var(--k)); }
.mk-body p { margin: 2px 0 0; font-weight: 600; font-size: calc(17px * var(--k)); line-height: 1.45; }
.end-actions { width: 100%; display: flex; flex-direction: column; gap: 12px; margin-top: auto; animation: e-up 380ms var(--ease) 1400ms both; }

.quit { --ink: var(--red-ink); }
.shatter-out-leave-active { transition: opacity 480ms var(--ease); }
.shatter-out-leave-to { opacity: 0; }
.body > .advice { flex: none; }
.advice { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 12px 0 0; padding: 10px 12px; border-radius: 14px; background: var(--brand-soft); color: var(--brand-ink); font-size: calc(17px * var(--k)); }
.helpbtn { flex: none; display: inline-flex; align-items: center; gap: 8px; min-height: 50px; padding: 0 14px; border: 0; border-radius: 18px; background: var(--card); color: var(--brand-ink); font-weight: 800; font-size: calc(18px * var(--k)); cursor: pointer; box-shadow: inset 0 1.5px 0 var(--lit), 0 5px 0 var(--edge), 0 12px 16px -10px var(--sh); margin-bottom: 5px; transition: transform 90ms var(--ease), box-shadow 90ms var(--ease); }
.helpbtn:active { transform: translateY(5px); box-shadow: 0 0 0 var(--edge); }
.helpbtn b { min-width: 26px; height: 26px; border-radius: 9px; display: grid; place-items: center; background: var(--brand); color: #fff; font-size: 17px; }
@media (max-width: 599px) { .helpbtn span { display: none; } .helpbtn { padding: 0 8px; } }
.under { display: contents; }
.buddy { display: none; }
@media (min-width: 1100px) {
  .body.solo { position: relative; }
  .buddy { display: grid; justify-items: center; position: absolute; left: max(0px, calc(50% - 640px)); top: 50%; translate: 0 -60%; pointer-events: none; animation: buddy-in 520ms var(--spring) both; }
  .buddy > * { grid-area: 1 / 1; align-self: end; position: relative; }
  .buddy img { width: 256px; margin-bottom: -88px; }
  .body.solo > :deep(.qa) { padding-left: 120px; }
}
@keyframes buddy-in { from { opacity: 0; transform: translateX(-20px) scale(0.95); } }
</style>
