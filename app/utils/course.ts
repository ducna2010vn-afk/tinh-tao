// Lộ trình, ngân hàng câu hỏi và cách ghép một bài / một lượt thử thách.
import questions from '~/data/questions.json'
import { MSG, CALL } from './templates.js'
import { BOSSES } from './bosses.js'

export type Span = { start: number; end: number; why: string }
export type Item = {
  id: string
  kind: 'choice' | 'order' | 'hotspot' | 'inbox' | 'call'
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
  // Câu trong bộ đề có lời thoại: hiện thành cuộc gọi hoặc tin nhắn thay cho đoạn chữ dài.
  scene?: { type: 'call' | 'msg'; channel?: string; sender: string; say: string; ctx?: string; ask: string; video?: boolean }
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

// Mỗi chương: 4 bài + rương + bài trùm (khó hơn).
export const NODES = ['bai', 'bai', 'ruong', 'bai', 'bai', 'trum'] as const
export const LESSON_SIZE = 6

const TPL_CHAPTER: Record<string, number> = {
  'Giả danh cơ quan nhà nước': 1, 'Giả mạo ngân hàng': 2, 'Mua bán trực tuyến': 3, 'Lừa đảo lần hai': 3,
  'Giả danh người thân': 4, 'Giả danh nhà trường': 4, 'Trúng thưởng, quà tặng': 6, 'Tuyển dụng, việc làm': 6, 'Đầu tư, làm giàu nhanh': 6,
}

// Câu soi màn hình trong bộ đề luôn là tin lừa (tìm chi tiết đáng ngờ): ghi rõ scam để tính vào H, F, d′. Trắc nghiệm/sắp xếp đo cách xử lý nên để trống.
const BANK = (questions as unknown as Item[]).map(q => (q.kind === 'hotspot' && q.scam === undefined ? { ...q, scam: true } : q))

// Ghép parts {cue|decoy} của khuôn thành chuỗi + vị trí các vùng chạm.
function joinParts(parts: any[]) {
  let text = ''
  const cues: Span[] = [], decoys: Span[] = []
  for (const p of parts) {
    const s = typeof p === 'string' ? p : (p.cue ?? p.decoy)
    if (typeof p !== 'string') (p.cue ? cues : decoys).push({ start: text.length, end: text.length + s.length, why: p.why })
    text += s
  }
  return { text, cues, decoys }
}

const chapterOf = (t: any) => t.chap ?? TPL_CHAPTER[t.cat] ?? 1
// Nội dung nhạy cảm chỉ hiện cho nhóm tuổi phù hợp (aud/min bỏ trống = mọi tuổi; chưa chọn tuổi = hiện hết).
const allowed = (aud?: string[], age?: string) => !aud || !age || aud.includes(age)

// Sinh một tình huống từ khuôn: tin nhắn (lướt hộp thư / soi màn hình) hoặc cuộc gọi.
function fromTemplate(R: Rng, t: any, kind: 'inbox' | 'hotspot' | 'call'): Item {
  const g = t.gen(R)
  const base = { id: t.id, chapter: chapterOf(t), cat: t.cat, diff: t.diff, scam: t.scam, feedback: g.explain, loss: g.loss, facts: g.facts }
  if (kind === 'call') return { ...base, kind, caller: g.caller, steps: g.steps }
  const { text, cues, decoys } = joinParts(g.parts)
  return { ...base, kind, channel: g.ch, sender: g.sender, senderDecoy: g.senderDecoy, from: g.from, fromWhy: g.fromWhy, subject: g.subject, cta: g.cta, ctaWhy: g.ctaWhy, ctx: g.ctx, message: text, cues, decoys }
}

function templatePool(R: Rng, chapter?: number, age?: string) {
  const ok = (t: any) => (chapter == null || chapterOf(t) === chapter) && allowed(t.aud, age)
  const msgs = (MSG as any[]).filter(ok)
  const calls = (CALL as any[]).filter(ok)
  return { msgs, calls, make: () => {
    // Tin lừa có dấu hiệu dùng cho "soi màn hình", còn lại cho "lướt hộp thư"; thỉnh thoảng là cuộc gọi.
    if (calls.length && R.chance(0.25)) return fromTemplate(R, R.pick(calls), 'call')
    const t = R.pick(msgs)
    return fromTemplate(R, t, t.scam && R.chance(0.4) ? 'hotspot' : 'inbox')
  } }
}

// Ải trùm: mỗi bước của kịch bản thành một câu, giữ đúng thứ tự; phương án được xáo.
const bossStep = (R: Rng, chapter: number, i: number): Item => {
  const b = (BOSSES as any)[chapter], st = b.steps[i]
  return { id: `boss${chapter}-${i}`, key: `boss${chapter}-${i}`, kind: 'call', chapter, cat: `Trùm: ${b.title}`, diff: 3, scam: true, feedback: b.lesson,
    caller: { name: st.sender, num: '' }, steps: [{ ...st, choices: R.shuffle(st.choices) }] }
}

export function buildLesson(chapter: number, index: number, boss: boolean, seed: number, age?: string): Item[] {
  const R = rng(seed)
  const B = (BOSSES as any)[chapter]
  if (boss && B && allowed(B.min, age)) return B.steps.map((_: any, i: number) => bossStep(R, chapter, i))
  const bank = R.shuffle(BANK.filter(q => q.chapter === chapter))
  const size = boss ? LESSON_SIZE + 2 : LESSON_SIZE
  // Câu từ bộ đề của đề tài xen kẽ tình huống sinh ngẫu nhiên; bài sau ưu tiên câu khó hơn.
  const fromBank = bank.sort((a, b) => (boss ? b.diff - a.diff : 0)).slice(0, Math.ceil(size / 2))
  const pool = templatePool(R, chapter, age)
  const gen: Item[] = []
  while (gen.length + fromBank.length < size) gen.push(pool.msgs.length ? pool.make() : templatePool(R, undefined, age).make())
  return R.shuffle([...fromBank, ...gen]).map((it, i) => ({ ...it, key: `${it.id}-${index}-${i}` }) as Item)
}

// Thử thách: hàng đợi vô tận, độ khó tăng dần, giữ ~40% tình huống thật để không thắng bằng cách nghi ngờ mọi thứ.
// Ôn câu sai: dựng lại đúng những câu từng sai; khuôn ngẫu nhiên thì sinh biến thể mới.
export function buildPractice(ids: string[], seed: number): Item[] {
  const R = rng(seed)
  return ids.slice(0, 10).flatMap((id, i) => {
    const boss = id.match(/^boss(\d)-(\d+)$/)
    if (boss) return [bossStep(R, +boss[1]!, +boss[2]!)]
    const q = BANK.find(x => x.id === id)
    if (q) return [{ ...q, key: `p${i}` }]
    const m = (MSG as any[]).find(t => t.id === id), c = (CALL as any[]).find(t => t.id === id)
    return m ? [{ ...fromTemplate(R, m, m.scam ? 'hotspot' : 'inbox'), key: `p${i}` }] : c ? [{ ...fromTemplate(R, c, 'call'), key: `p${i}` }] : []
  })
}

export function challengeStream(seed: number, age?: string) {
  const R = rng(seed)
  const pool = templatePool(R, undefined, age)
  let n = 0
  return () => {
    n++
    const maxDiff = n < 6 ? 1 : n < 14 ? 2 : 3
    if (R.chance(0.35)) {
      const qs = BANK.filter(q => q.diff <= maxDiff)
      return { ...R.pick(qs), key: `c${n}` } as Item
    }
    let it = pool.make()
    for (let k = 0; k < 6 && it.diff > maxDiff; k++) it = pool.make()
    return { ...it, key: `c${n}` } as Item
  }
}

export const lessonId = (chapter: number, node: number) => `${chapter}-${node}`
export const formatMoney = (n: number) => n.toLocaleString('vi-VN') + 'đ'
