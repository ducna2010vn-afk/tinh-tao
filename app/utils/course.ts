// Lộ trình: chương, nút bài, khóa bài, kiểu dữ liệu câu hỏi. Dựng bài (kèm kho câu lớn) nằm ở lessons.ts để trang lộ trình tải nhẹ.

export type Span = { start: number; end: number; why: string }
export type Item = {
  id: string
  kind: 'choice' | 'order' | 'hotspot' | 'inbox' | 'call' | 'branch'
  chapter: number
  cat?: string
  diff: number
  scam?: boolean
  prompt?: string
  options?: string[]
  answer?: number | number[]
  steps?: any[]
  message?: string
  channel?: string
  sender?: string
  senderDecoy?: string
  senderWhy?: string
  from?: string
  fromWhy?: string
  subject?: string
  cta?: string
  ctaWhy?: string
  ctx?: string
  cues?: Span[]
  decoys?: Span[]
  caller?: { name: string; num: string }
  feedback?: string
  loss?: number
  source?: string
  facts?: { tool: string; q: string; a: string; bad: boolean }[]
  key?: string
  // Tình huống rẽ nhánh (chạy bằng QCall): lời dẫn ngắn và ảnh nhân vật.
  intro?: string
  avatar?: string
  // Câu trong bộ đề có lời thoại: hiện thành cuộc gọi hoặc tin nhắn thay cho đoạn chữ dài.
  scene?: { type: 'call' | 'msg'; channel?: string; sender: string; say: string; ctx?: string; ask: string; video?: boolean }
  // Bản giấu đáp án gửi trình duyệt (utils/grade.ts): vị trí câu trong lượt chơi, vị trí các cụm đánh dấu.
  ri?: number
  marks?: { start: number; end: number }[]
  cueN?: number
}

// Bộ sinh số có seed để tái hiện đúng một lượt khi phân tích.
export function rng(seed: number) {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const R = {
    next,
    int: (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: <T>(arr: T[]) => arr[Math.floor(next() * arr.length)]!,
    chance: (p: number) => next() < p,
    shuffle: <T>(arr: T[]) => {
      const b = arr.slice()
      for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [b[i], b[j]] = [b[j]!, b[i]!] }
      return b
    },
  }
  return R
}
export type Rng = ReturnType<typeof rng>

export const CHAPTERS = [
  { n: 1, title: 'Ở nhà', sub: 'Giả công an, VNeID giả, tin giả', color: 'var(--c1)', lip: 'color-mix(in srgb, var(--c1) 70%, #000)',
    tips: ['Công an không làm việc qua điện thoại hay video, không có "tài khoản tạm giữ".', 'VNeID chỉ tải từ CH Play hoặc App Store.', 'Lời dặn "không được nói với ai" là để cô lập bạn: hãy kể với người nhà.'] },
  { n: 2, title: 'Ngân hàng', sub: 'Tin nhắn giả, OTP, ứng dụng lạ', color: 'var(--c2)', lip: 'color-mix(in srgb, var(--c2) 70%, #000)',
    tips: ['Không đọc mã OTP cho bất kỳ ai, kể cả "nhân viên ngân hàng".', 'Tự gọi số tổng đài in sau thẻ để hỏi.', 'Không cấp quyền Trợ năng cho ứng dụng lạ.'] },
  { n: 3, title: 'Mua sắm', sub: 'Shipper giả, đặt phòng, trúng thưởng', color: 'var(--c3)', lip: 'color-mix(in srgb, var(--c3) 70%, #000)',
    tips: ['Đối chiếu đơn hàng trong ứng dụng mua sắm trước khi trả tiền.', 'Quét mã QR là CHUYỂN tiền đi, không phải nhận tiền.', 'Không ai trúng thưởng khi chưa từng tham gia.'] },
  { n: 4, title: 'Gia đình', sub: 'Giả người thân, deepfake, nhà trường', color: 'var(--c4)', lip: 'color-mix(in srgb, var(--c4) 70%, #000)',
    tips: ['Gọi lại số đã lưu của người thân trước khi chuyển tiền.', 'Video mờ, ngắn rồi báo "mạng yếu" là dấu hiệu deepfake.', 'Tiền trường thu vào tài khoản đứng tên trường.'] },
  { n: 5, title: 'Mạng xã hội', sub: 'Chiếm tài khoản, lừa tình', color: 'var(--c5)', lip: 'color-mix(in srgb, var(--c5) 70%, #000)',
    tips: ['Mã đăng nhập gửi về máy bạn là của bạn: không "đọc giúp" ai.', 'Không đăng nhập qua link người khác gửi.', 'Quen qua mạng mà nhắc tới tiền là dấu hiệu lớn nhất.'] },
  { n: 6, title: 'Kiếm tiền', sub: 'Việc nhẹ lương cao, đầu tư', color: 'var(--c6)', lip: 'color-mix(in srgb, var(--c6) 70%, #000)',
    tips: ['Việc thật không bắt nộp tiền trước.', 'Được trả thưởng nhỏ lúc đầu không chứng minh gì.', 'Hứa lãi rất cao, rất nhanh là lừa đảo.'] },
] as const

// Lộ trình có phiên bản (specs/002-lo-trinh-12-nut). v1: 6 nút cũ, giữ cho tài khoản đang thực nghiệm.
// v2: 12 nút như Duolingo: bài×3, rương, bài×4, rương, bài×2, trùm. kinds: dạng câu của từng nút bài.
type Node = 'bai' | 'ruong' | 'trum'
type Kind = { kinds: Item['kind'][]; name: string }
const K = {
  inbox: { kinds: ['inbox'], name: 'Lướt hộp thư: thật hay lừa' },
  hotspot: { kinds: ['hotspot'], name: 'Soi màn hình: chạm vào dấu hiệu' },
  mixed: { kinds: ['branch', 'choice', 'order'], name: 'Xử lý tình huống' },
  call: { kinds: ['call'], name: 'Cuộc gọi nóng' },
} satisfies Record<string, Kind>
export type CourseV = 1 | 2
export const COURSES: Record<CourseV, { nodes: readonly Node[]; kinds: Record<number, Kind> }> = {
  1: { nodes: ['bai', 'bai', 'ruong', 'bai', 'bai', 'trum'], kinds: { 0: K.inbox, 1: K.hotspot, 3: K.mixed, 4: K.call } },
  2: {
    nodes: ['bai', 'bai', 'bai', 'ruong', 'bai', 'bai', 'bai', 'bai', 'ruong', 'bai', 'bai', 'trum'],
    kinds: { 0: K.inbox, 1: K.hotspot, 2: K.mixed, 4: K.call, 5: K.inbox, 6: K.hotspot, 7: K.mixed, 9: K.call, 10: K.mixed },
  },
}
export const courseOf = (cv?: number) => COURSES[cv === 1 ? 1 : 2]
export const totalLessons = (cv?: number) => CHAPTERS.length * courseOf(cv).nodes.length
// Mặc định (người chơi mới, khách): v2.
export const NODES = COURSES[2].nodes
export const LESSON_KINDS = COURSES[2].kinds
export const LESSON_SIZE = 6

// Khóa bài: đã đăng nhập thì chỉ mở bài đầu tiên chưa xong (mở dần như Duolingo);
// khách thì mọi bài mở sẵn, riêng rương phải xong các bài trước nó trong chương.
export function lessonStatus(id: string, done: Record<string, number>, loggedIn: boolean, cv?: number): 'done' | 'current' | 'open' | 'locked' {
  if (done[id]) return 'done'
  const flat = CHAPTERS.flatMap(c => courseOf(cv).nodes.map((type, i) => ({ id: lessonId(c.n, i), chapter: c.n, i, type })))
  if (id === flat.find(n => !done[n.id])?.id) return 'current'
  if (loggedIn) return 'locked'
  const n = flat.find(f => f.id === id)
  if (!n || n.type !== 'ruong') return 'open'
  return flat.filter(f => f.chapter === n.chapter && f.i < n.i).every(f => done[f.id]) ? 'open' : 'locked'
}

// Chuyển tiến độ v1 → v2, giữ thành quả: bài đã xong ở v1 tính xong ở nút tương ứng; qua trùm thì cả chương xong.
// Khoá khác dạng "chương-nút" (nếu có) giữ nguyên.
const V1_TO_V2: Record<number, number> = { 0: 0, 1: 1, 2: 3, 3: 4, 4: 5, 5: 11 }
export function migrateCourse(done: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {}
  for (const [k, v] of Object.entries(done)) {
    const m = k.match(/^(\d+)-(\d+)$/)
    if (!m) { out[k] = v; continue }
    const c = +m[1]!, n = V1_TO_V2[+m[2]!]
    if (n === undefined || !v) continue
    if (n === 11) for (let i = 0; i < 12; i++) out[lessonId(c, i)] = Math.max(out[lessonId(c, i)] ?? 0, v)
    else out[lessonId(c, n)] = Math.max(out[lessonId(c, n)] ?? 0, v)
  }
  return out
}

export const lessonId = (chapter: number, node: number) => `${chapter}-${node}`
export const formatMoney = (n: number) => n.toLocaleString('vi-VN') + 'đ'
export const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
