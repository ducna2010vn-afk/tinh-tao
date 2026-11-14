// Tiến độ và cài đặt lưu trên máy (localStorage). Nhật ký quyết định chỉ gửi lên máy chủ khi người chơi đồng ý.
type Settings = { sound: boolean; speak: boolean; size: 'md' | 'lg' | 'xl'; theme?: string; mode?: 'auto' | 'light' | 'dark' }
export type Age = '<13' | '13-17' | '18-59' | '60+'
type Profile = { age: Age; consent: boolean; slow: boolean } // slow = chế độ Thong thả (gấp đôi thời gian)
type State = {
  xp: number
  streak: number
  lastDay: string
  done: Record<string, number> // mã bài -> số lần hoàn thành
  best: Record<string, number> // chế độ thử thách -> điểm cao nhất
  settings: Settings
  profile?: Profile // chưa có = chưa qua màn chào
  wrong: string[] // mã các câu từng sai, để ôn lại
  events: any[]
  sent: number // số sự kiện đầu danh sách đã gửi lên máy chủ
  player: string
  boost?: { until: number } // nhân đôi điểm tới thời điểm này (ms)
  boostDay?: string
  // Thực nghiệm (đề cương pha 2): mã tham gia, nhóm được chia, thời điểm xong từng lần đo, thời gian đọc tài liệu (nhóm đối chứng).
  exp?: { code: string; group: 'game' | 'doc'; joined: string; pre?: string; post1?: string; post2?: string; readMs?: number; interMs?: number }
  seen?: Record<string, string[]> // mã câu đã gặp theo nhóm thủ đoạn (chỉ thêm), cho huy hiệu thành thạo
  badges?: string[] // huy hiệu đã đạt (đạt rồi thì giữ, kể cả khi chỉ số sau đó giảm)
  account?: string // uid tài khoản đang giữ tiến độ trên máy này (trống = khách) // ngày đã nhận lượt thưởng chắc chắn (bài tốt đầu tiên trong ngày)
}

const KEY = 'tinhtao:v1'
const EKEY = 'tinhtao:ev' // nhật ký quyết định, lưu riêng
const today = () => new Date().toLocaleDateString('sv') // YYYY-MM-DD theo giờ máy

function load(): State {
  const fresh: State = {
    xp: 0, streak: 0, lastDay: '', done: {}, best: {}, events: [], wrong: [], sent: 0,
    settings: { sound: true, speak: false, size: 'md' },
    player: 'p_' + Math.random().toString(36).slice(2, 10),
  }
  let saved: any = {}, ev: any[] | null = null
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') } catch { /* hỏng thì bắt đầu lại */ }
  try { ev = JSON.parse(localStorage.getItem(EKEY) || 'null') } catch { /* như trên */ }
  // Nhật ký (tới 5000 dòng) để ngoài phần phản ứng: watch sâu không phải duyệt, đổi điểm/cài đặt không phải ghi lại cả nhật ký.
  return { ...fresh, ...saved, events: markRaw(ev ?? saved.events ?? []) }
}

const state = ref<State>(load())
watch(state, ({ events, ...rest }) => localStorage.setItem(KEY, JSON.stringify(rest)), { deep: true })
// Ghi nhật ký gộp sau 800 ms (mỗi câu trả lời thêm một dòng), và ngay khi rời trang.
let evTimer: ReturnType<typeof setTimeout> | undefined
const writeEvents = () => { clearTimeout(evTimer); localStorage.setItem(EKEY, JSON.stringify(state.value.events)) }
addEventListener('pagehide', writeEvents)
watchEffect(() => {
  document.documentElement.dataset.size = state.value.settings.size
  document.documentElement.dataset.theme = state.value.settings.theme ?? 'bien' // bản lưu cũ chưa có theme
  document.documentElement.dataset.mode = state.value.settings.mode ?? 'light'
})

let flushing = false
async function flush() {
  const s = state.value
  if (flushing) return
  flushing = true
  try {
    await sendEvents(s, batch => $fetch('/api/events', { method: 'POST', body: { player: s.player, age: s.profile!.age, events: batch, ctx: { size: s.settings.size, speak: !!s.settings.speak, touch: matchMedia('(pointer: coarse)').matches } } }), () => !!s.profile?.consent)
  } finally { flushing = false }
}
// Gửi cả nhật ký của lượt bỏ dở: mỗi lần mở trang, và trong lúc chơi cứ đủ 10 quyết định chưa gửi.
if (import.meta.client) setTimeout(flush, 3000)

// Đồng hồ chung (1 giây) cho bộ đếm ngược nhân đôi điểm.
const now = ref(Date.now())
if (import.meta.client) setInterval(() => (now.value = Date.now()), 1000)
// Đang trong thực nghiệm mà chưa được chơi: chưa làm bài đo trước (cả hai nhóm), hoặc thuộc nhóm đọc tài liệu và chưa xong bài đo sau hai tuần.
// Giữ đúng thiết kế đối chứng: nhóm đối chứng chỉ đọc tài liệu, không chơi game hay hỏi chatbot cho tới khi đo xong.
export const expLocked = (e?: { group: string; pre?: string; post2?: string }) => !!e && !e.post2 && (e.group === 'doc' || !e.pre)

export const BOOST_MS = 10 * 60_000

export function useStore() {
  const s = state.value
  // Chuỗi ngày: tính khi kết thúc một bài/lượt (thắng hay thua); bỏ một ngày thì về 1.
  // Trả về true nếu đây là lượt đầu tiên trong ngày (để hiện màn lửa streak).
  function finish(xp: number) {
    const d = today()
    const first = s.lastDay !== d
    if (first) {
      const y = new Date(Date.now() - 864e5).toLocaleDateString('sv')
      s.streak = s.lastDay === y ? s.streak + 1 : 1
      s.lastDay = d
    }
    s.xp += xp
    flush()
    return first
  }
  function log(e: Record<string, any>) {
    s.events.push({ t: new Date().toISOString(), ...e })
    if (s.events.length > 5000) { const cut = s.events.length - 5000; s.events.splice(0, cut); s.sent = Math.max(0, s.sent - cut) }
    clearTimeout(evTimer); evTimer = setTimeout(() => { writeEvents(); if (s.events.length - s.sent >= 10) flush() }, 800)
  }
  // Chuỗi chỉ còn hiệu lực nếu chơi hôm nay hoặc hôm qua.
  const streakNow = computed(() => {
    const y = new Date(Date.now() - 864e5).toLocaleDateString('sv')
    return state.value.lastDay === today() || state.value.lastDay === y ? state.value.streak : 0
  })
  // Nhân đôi điểm: còn bao nhiêu ms; đang chạy thì mọi KN/điểm nhận được ×2.
  const boostLeft = computed(() => Math.max(0, (state.value.boost?.until ?? 0) - now.value))
  // Thưởng sau một bài tốt: chắc chắn với bài tốt đầu tiên trong ngày, sau đó thỉnh thoảng (20%). Đang có thưởng thì không cộng dồn.
  function maybeBoost(good: boolean): boolean {
    if (!good || boostLeft.value > 0) return false
    const d = today(), first = s.boostDay !== d
    if (!first && Math.random() >= 0.2) return false
    s.boost = { until: Date.now() + BOOST_MS }
    s.boostDay = d
    return true
  }
  return { state, finish, log, flush, streakNow, boostLeft, maybeBoost }
}
