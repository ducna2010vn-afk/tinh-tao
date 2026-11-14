// Tiến độ và cài đặt lưu trên máy (localStorage). Nhật ký quyết định chỉ gửi lên máy chủ khi người chơi đồng ý.
// Tiến độ (KN, level, chuỗi, vật phẩm…) có cấu trúc trong utils/reward.ts; với tài khoản, máy chủ là bản gốc.
import { freshProgress, streakNow as streakOf, type Progress } from '~/utils/reward'
type Settings = { sound: boolean; speak: boolean; size: 'md' | 'lg' | 'xl'; theme?: string; mode?: 'auto' | 'light' | 'dark'; shortName?: boolean; noteSeen?: number }
export type Age = '<13' | '13-17' | '18-59' | '60+'
type Profile = { age: Age; consent: boolean; slow: boolean } // slow = chế độ Thong thả (gấp đôi thời gian)
type State = Progress & {
  settings: Settings
  profile?: Profile // chưa có = chưa qua màn chào
  events: any[]
  sent: number // số sự kiện đầu danh sách đã gửi lên máy chủ
  player: string
  // Thực nghiệm (đề cương pha 2): mã tham gia, nhóm được chia, thời điểm xong từng lần đo, thời gian đọc tài liệu (nhóm đối chứng).
  exp?: { code: string; group: 'game' | 'doc'; joined: string; pre?: string; post1?: string; post2?: string; readMs?: number; interMs?: number }
  account?: string // uid tài khoản đang giữ tiến độ trên máy này (trống = khách)
}

const KEY = 'tinhtao:v2' // v2: hệ thống level; tiến độ bản v1 bỏ đi, giữ cài đặt, hồ sơ, mã người chơi, thực nghiệm
const EKEY = 'tinhtao:ev' // nhật ký quyết định, lưu riêng

function load(): State {
  const fresh: State = {
    ...freshProgress(), events: [], sent: 0,
    settings: { sound: true, speak: false, size: 'md' },
    player: 'p_' + Math.random().toString(36).slice(2, 10),
  }
  let saved: any = {}, ev: any[] | null = null
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null') ?? (({ settings, profile, player, exp, sent }) => ({ settings, profile, player, exp, sent }))(JSON.parse(localStorage.getItem('tinhtao:v1') || '{}')) } catch { /* hỏng thì bắt đầu lại */ }
  for (const k of Object.keys(saved)) if (saved[k] === undefined) delete saved[k]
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

// Đang trong thực nghiệm (chưa xong bài đo cuối): không có level, nhiệm vụ, xếp hạng, vật phẩm.
export const expActive = (e?: { post2?: string }) => !!e && !e.post2

export function useStore() {
  function log(e: Record<string, any>) {
    const s = state.value
    s.events.push({ t: new Date().toISOString(), ...e })
    if (s.events.length > 5000) { const cut = s.events.length - 5000; s.events.splice(0, cut); s.sent = Math.max(0, s.sent - cut) }
    clearTimeout(evTimer); evTimer = setTimeout(() => { writeEvents(); if (s.events.length - s.sent >= 10) flush() }, 800)
  }
  // Chuỗi chỉ còn hiệu lực nếu chơi hôm nay hoặc hôm qua (giờ Việt Nam).
  const streakNow = computed(() => streakOf(state.value, now.value))
  // Tăng KN đang chạy: còn bao nhiêu ms, ×2 hay ×3.
  const boostLeft = computed(() => Math.max(0, (state.value.boost?.until ?? 0) - now.value))
  const boostX = computed(() => (boostLeft.value > 0 ? state.value.boost!.x ?? 2 : 1))
  return { state, log, flush, streakNow, boostLeft, boostX, now }
}
