// Lộ trình, ngân hàng câu hỏi và cách ghép một bài / một lượt thử thách.
import questions from '../data/questions.json' with { type: 'json' }
import scenarios from '../data/scenarios.json' with { type: 'json' }
// Kho tình huống dựng từ bản án thật (Kich-ban-theo-loai-game.md): rẽ nhánh, soi tin nhắn, trắc nghiệm, sắp xếp.
import cases from '../data/cases.json' with { type: 'json' }
import { MSG, CALL } from './templates.js'
import { BOSSES } from './bosses.js'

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
const CASES = cases as unknown as (Item & { aud?: string[] })[]
const BANK: (Item & { aud?: string[] })[] = [...(questions as unknown as Item[]).map(q => (q.kind === 'hotspot' && q.scam === undefined ? { ...q, scam: true } : q)), ...CASES.filter(c => c.kind !== 'branch')]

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

// Tình huống rẽ nhánh: xáo lựa chọn từng bước (to trỏ theo chỉ số bước nên không bị ảnh hưởng).
const SCENARIOS = [...(scenarios as unknown as Item[]), ...CASES.filter(c => c.kind === 'branch')]
const branchItem = (R: Rng, s: Item): Item => ({ ...s, steps: s.steps!.map(st => ({ ...st, choices: R.shuffle(st.choices) })) })

// Ải trùm: mỗi bước của kịch bản thành một câu, giữ đúng thứ tự; phương án được xáo.
const bossStep = (R: Rng, chapter: number, i: number): Item => {
  const b = (BOSSES as any)[chapter], st = b.steps[i]
  return { id: `boss${chapter}-${i}`, key: `boss${chapter}-${i}`, kind: 'call', chapter, cat: `Trùm: ${b.title}`, diff: 3, scam: true, feedback: b.lesson,
    caller: { name: st.sender, num: '' }, steps: [{ ...st, choices: R.shuffle(st.choices) }] }
}

// Mỗi bài trong chương luyện một dạng riêng (nút 2 là rương, nút 5 là ải trùm).
export const LESSON_KINDS: Record<number, { kinds: Item['kind'][]; name: string }> = {
  0: { kinds: ['inbox'], name: 'Lướt hộp thư: thật hay lừa' },
  1: { kinds: ['hotspot'], name: 'Soi màn hình: chạm vào dấu hiệu' },
  3: { kinds: ['branch', 'choice', 'order'], name: 'Xử lý tình huống' },
  4: { kinds: ['call'], name: 'Cuộc gọi nóng' },
}
export function buildLesson(chapter: number, index: number, boss: boolean, seed: number, age?: string): Item[] {
  const R = rng(seed)
  const B = (BOSSES as any)[chapter]
  if (boss && B && allowed(B.min, age)) return B.steps.map((_: any, i: number) => bossStep(R, chapter, i))
  const size = boss ? LESSON_SIZE + 2 : LESSON_SIZE
  const kinds = LESSON_KINDS[index]?.kinds ?? ['inbox', 'hotspot', 'choice', 'call']
  // Câu từ bộ đề của đề tài trước (cùng chương, rồi chương khác cho dạng trắc nghiệm vốn ít câu), phần còn lại sinh từ khuôn.
  const bankOf = (ch?: number) => R.shuffle(BANK.filter(q => kinds.includes(q.kind) && (ch == null || q.chapter === ch) && allowed(q.aud, age)))
  const tplOnly = kinds.every(k => k === 'inbox' || k === 'call')
  const picked: Item[] = tplOnly ? [] : bankOf(chapter).slice(0, kinds.includes('choice') ? size : Math.ceil(size / 2))
  if (kinds.includes('choice')) for (const q of bankOf()) { if (picked.length >= size) break; if (!picked.includes(q)) picked.push(q) }
  const pool = templatePool(R, chapter, age), any = templatePool(R, undefined, age)
  const msgs = (scam?: boolean) => { const f = (ts: any[]) => ts.filter(t => scam == null || t.scam === scam); return f(pool.msgs).length ? f(pool.msgs) : f(any.msgs) }
  const make = (): Item => {
    if (kinds.includes('call')) return fromTemplate(R, R.pick(pool.calls.length ? pool.calls : any.calls), 'call')
    if (kinds.includes('hotspot')) return fromTemplate(R, R.pick(msgs(true)), 'hotspot')
    return fromTemplate(R, R.pick(msgs()), 'inbox')
  }
  // Bài có tình huống rẽ nhánh: một kịch bản của chương, đặt đầu bài.
  const sc = kinds.includes('branch') && SCENARIOS.filter(s => s.chapter === chapter && allowed((s as any).aud, age))
  if (sc && sc.length) { picked.length = Math.min(picked.length, size - 1); picked.unshift(branchItem(R, R.pick(sc))) }
  if (kinds.includes('inbox')) picked.push(...R.shuffle(BANK.filter(q => q.id.startsWith('kb-') && q.kind === 'hotspot' && q.chapter === chapter && allowed(q.aud, age))).slice(0, 2).map(q => ({ ...q, kind: 'inbox' as const })))
  while (picked.length < size) picked.push(make())
  if (sc && sc.length) return [picked[0]!, ...R.shuffle(picked.slice(1))].map((it, i) => ({ ...it, key: `${it.id}-${index}-${i}` }) as Item)
  return R.shuffle(picked).map((it, i) => ({ ...it, key: `${it.id}-${index}-${i}` }) as Item)
}

// Khóa bài: đã đăng nhập thì chỉ mở bài đầu tiên chưa xong (mở dần như Duolingo);
// khách thì mọi bài mở sẵn, riêng rương phải xong các bài trước nó trong chương.
export function lessonStatus(id: string, done: Record<string, number>, loggedIn: boolean): 'done' | 'current' | 'open' | 'locked' {
  if (done[id]) return 'done'
  const flat = CHAPTERS.flatMap(c => NODES.map((type, i) => ({ id: lessonId(c.n, i), chapter: c.n, i, type })))
  if (id === flat.find(n => !done[n.id])?.id) return 'current'
  if (loggedIn) return 'locked'
  const n = flat.find(f => f.id === id)
  if (!n || n.type !== 'ruong') return 'open'
  return flat.filter(f => f.chapter === n.chapter && f.i < n.i).every(f => done[f.id]) ? 'open' : 'locked'
}

// Thử thách: hàng đợi vô tận, độ khó tăng dần, giữ ~40% tình huống thật để không thắng bằng cách nghi ngờ mọi thứ.
// Ôn câu sai: dựng lại đúng những câu từng sai; khuôn ngẫu nhiên thì sinh biến thể mới.
export function buildPractice(ids: string[], seed: number): Item[] {
  const R = rng(seed)
  return ids.slice(0, 10).flatMap((id, i) => {
    const boss = id.match(/^boss(\d)-(\d+)$/)
    if (boss) return [bossStep(R, +boss[1]!, +boss[2]!)]
    const q = BANK.find(x => x.id === id)
    const sc = SCENARIOS.find(x => x.id === id)
    if (sc) return [{ ...branchItem(R, sc), key: `p${i}` }]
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
      if (R.chance(0.3)) { const sc = SCENARIOS.filter(s => s.diff <= maxDiff && allowed((s as any).aud, age)); if (sc.length) return { ...branchItem(R, R.pick(sc)), key: `c${n}` } }
      const qs = BANK.filter(q => q.diff <= maxDiff && allowed(q.aud, age))
      return { ...R.pick(qs), key: `c${n}` } as Item
    }
    let it = pool.make()
    for (let k = 0; k < 6 && it.diff > maxDiff; k++) it = pool.make()
    return { ...it, key: `c${n}` } as Item
  }
}

export const lessonId = (chapter: number, node: number) => `${chapter}-${node}`
export const formatMoney = (n: number) => n.toLocaleString('vi-VN') + 'đ'
