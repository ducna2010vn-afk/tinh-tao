// Ngân hàng câu hỏi và cách ghép một bài / một lượt thử thách. Tách khỏi course.ts vì kéo theo kho câu hỏi khoảng 1 MB,
// chỉ trang chơi và trang quản trị cần.
import questions from '../data/questions.json' with { type: 'json' }
import scenarios from '../data/scenarios.json' with { type: 'json' }
// Kho tình huống dựng từ bản án thật (Kich-ban-theo-loai-game.md): rẽ nhánh, soi tin nhắn, trắc nghiệm, sắp xếp.
import cases from '../data/cases.json' with { type: 'json' }
import { MSG, CALL } from './templates.js'
import { BOSSES } from './bosses.js'
import { rng, LESSON_SIZE, LESSON_KINDS, type Item, type Rng } from './course.ts'
import { tacticOf, TACTICS } from './bkt.js'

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


// Câu dùng trong bài đo thực nghiệm (mọi nhóm tuổi, ba lần đo) không xuất hiện khi luyện tập, để nhóm trò chơi không gặp trước đúng câu sẽ đo.
// Khuôn tin nhắn sinh nội dung khác nhau mỗi lần nên vẫn dùng chung; chỉ loại các câu cố định (kho bản án kb-).
let TRAIN: typeof BANK | undefined
export const testKbIds = () => new Set(([undefined, '<13', '13-17', '18-59', '60+'] as const).flatMap(a => TEST_PHASES.flatMap(ph => buildTest(ph, a).map(i => i.id))).filter(id => id.startsWith('kb-')))
const train = () => (TRAIN ??= (ids => BANK.filter(q => !ids.has(q.id)))(testKbIds()))

export function buildLesson(chapter: number, index: number, boss: boolean, seed: number, age?: string): Item[] {
  const R = rng(seed)
  const B = (BOSSES as any)[chapter]
  if (boss && B && allowed(B.min, age)) return B.steps.map((_: any, i: number) => bossStep(R, chapter, i))
  const size = boss ? LESSON_SIZE + 2 : LESSON_SIZE
  const kinds = LESSON_KINDS[index]?.kinds ?? ['inbox', 'hotspot', 'choice', 'call']
  // Câu từ bộ đề của đề tài trước (cùng chương, rồi chương khác cho dạng trắc nghiệm vốn ít câu), phần còn lại sinh từ khuôn.
  const bankOf = (ch?: number) => R.shuffle(train().filter(q => kinds.includes(q.kind) && (ch == null || q.chapter === ch) && allowed(q.aud, age)))
  const tplOnly = kinds.every(k => k === 'inbox' || k === 'call')
  const picked: Item[] = tplOnly ? [] : bankOf(chapter).slice(0, kinds.includes('choice') ? size : Math.ceil(size / 2))
  if (kinds.includes('choice')) for (const q of bankOf()) { if (picked.length >= size) break; if (!picked.includes(q)) picked.push(q) }
  const pool = templatePool(R, chapter, age), any = templatePool(R, undefined, age)
  const msgs = (scam?: boolean) => { const f = (ts: any[]) => ts.filter(t => scam == null || t.scam === scam); return f(pool.msgs).length ? f(pool.msgs) : f(any.msgs) }
  // Đề cương: tình huống "lừa hay thật" chia đều 50% lừa, 50% hợp pháp, để đo được cả nghi nhầm (F, c).
  // Câu tiếp theo là tin thật khi trong bài tin thật đang ít hơn tin lừa. Soi màn hình vốn là tìm dấu hiệu trong tin lừa nên giữ nguyên.
  const needLegit = () => picked.filter(p => p.scam === false).length < picked.filter(p => p.scam === true).length
  const make = (): Item => {
    if (kinds.includes('call')) {
      const cs = pool.calls.length ? pool.calls : any.calls, real = cs.filter(t => !t.scam)
      return fromTemplate(R, R.pick(needLegit() && real.length ? real : cs.filter(t => t.scam).length ? cs.filter(t => t.scam) : cs), 'call')
    }
    if (kinds.includes('hotspot')) return fromTemplate(R, R.pick(msgs(true)), 'hotspot')
    return fromTemplate(R, R.pick(msgs(needLegit() ? false : true)), 'inbox')
  }
  // Bài có tình huống rẽ nhánh: một kịch bản của chương, đặt đầu bài.
  const sc = kinds.includes('branch') && SCENARIOS.filter(s => s.chapter === chapter && allowed((s as any).aud, age))
  if (sc && sc.length) { picked.length = Math.min(picked.length, size - 1); picked.unshift(branchItem(R, R.pick(sc))) }
  if (kinds.includes('inbox')) picked.push(...R.shuffle(train().filter(q => q.id.startsWith('kb-') && q.kind === 'hotspot' && q.chapter === chapter && allowed(q.aud, age))).slice(0, 2).map(q => ({ ...q, kind: 'inbox' as const })))
  while (picked.length < size) picked.push(make())
  if (sc && sc.length) return [picked[0]!, ...R.shuffle(picked.slice(1))].map((it, i) => ({ ...it, key: `${it.id}-${index}-${i}` }) as Item)
  return R.shuffle(picked).map((it, i) => ({ ...it, key: `${it.id}-${index}-${i}` }) as Item)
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

// Luyện theo năng lực: mỗi câu lấy từ nhóm thủ đoạn mà cách chọn (POLICIES trong bkt.js) chỉ ra.
// Các câu đều là dạng "lừa hay thật" (lướt hộp thư, cuộc gọi, soi màn hình) để BKT và d′ cùng dùng được; xen kẽ tin thật và tin lừa (~50/50).
export function tacticPicker(seed: number, age?: string) {
  const R = rng(seed)
  const used = new Set<string>()
  const msgs = (MSG as any[]).filter(t => allowed(t.aud, age)), calls = (CALL as any[]).filter(t => allowed(t.aud, age))
  const kb = train().filter(q => q.id.startsWith('kb-') && q.kind === 'hotspot' && allowed(q.aud, age))
  let legitNext = R.chance(0.5)
  // Nhóm có tin lừa để luyện (nhóm "hối thúc" hiện chưa có loại lừa nào xếp riêng nên không chọn tới).
  const tactics = TACTICS.filter(t => [...msgs, ...calls, ...kb].some(x => x.scam && tacticOf(x.cat) === t))
  const pick = (tactic: number): Item => {
    const of = (xs: any[], scam: boolean) => xs.filter(t => !!t.scam === scam && tacticOf(t.cat) === tactic)
    const fresh = (xs: any[]) => { const f = xs.filter(x => !used.has(x.id)); return f.length ? f : xs }
    const want = legitNext; legitNext = !legitNext
    // Tin thật: khuôn hợp pháp cùng nhóm, nhóm không có thì khuôn hợp pháp bất kỳ. Tin lừa: khuôn, cuộc gọi hoặc tin nhắn từ bản án.
    const legit = [...of(msgs, false), ...of(calls, false)]
    const pool = want ? (legit.length ? legit : [...msgs, ...calls].filter(t => !t.scam)) : [...of(msgs, true), ...of(calls, true), ...of(kb, true)]
    const src = R.pick(fresh(pool.length ? pool : msgs))
    used.add(src.id)
    const it: Item = src.gen ? fromTemplate(R, src, calls.includes(src) ? 'call' : src.scam && R.chance(0.3) ? 'hotspot' : 'inbox') : { ...src, kind: 'inbox' }
    return { ...it, key: `${it.id}-a${used.size}-${R.int(0, 1e6)}` } as Item
  }
  return Object.assign(pick, { tactics })
}

// Bài đo thực nghiệm (đề cương pha 2): ba đề cho ba lần đo, mỗi đề 20 tin "lừa hay thật", đúng 10 lừa và 10 thật, xen kẽ ngẫu nhiên.
// Tin lừa của ba đề không trùng nhau (nửa từ khuôn, nửa từ bản án). Tin thật chỉ có 17 khuôn nên các đề có dùng chung khuôn,
// nhưng mỗi đề sinh biến thể khác (tên, số tiền, giờ…). Mỗi đề cố định theo seed để mọi người cùng làm một đề.
export const TEST_PHASES = ['pre', 'post1', 'post2'] as const
export type TestPhase = (typeof TEST_PHASES)[number]
export const TEST_SIZE = 20
export function buildTest(phase: TestPhase, age?: string): Item[] {
  const f = TEST_PHASES.indexOf(phase), base = rng(20261026)
  const legit = base.shuffle((MSG as any[]).filter(t => !t.scam && allowed(t.aud, age)))
  const tplScam = base.shuffle((MSG as any[]).filter(t => t.scam && allowed(t.aud, age)))
  const kbScam = base.shuffle(BANK.filter(q => q.id.startsWith('kb-') && q.kind === 'hotspot' && allowed(q.aud, age)))
  const half = TEST_SIZE / 2, R = rng(1000 + f)
  const rot = <T>(xs: T[], from: number, n: number) => Array.from({ length: Math.min(n, xs.length) }, (_, i) => xs[(from + i) % xs.length]!)
  const items: Item[] = [
    ...rot(legit, f * 6, half).map(t => fromTemplate(R, t, 'inbox')),
    ...rot(tplScam, f * 5, half / 2).map(t => fromTemplate(R, t, 'inbox')),
    ...rot(kbScam, f * 5, half / 2).map(q => ({ ...q, kind: 'inbox' as const })),
  ]
  return R.shuffle(items).map((it, i) => ({ ...it, key: `${phase}-${i}` }) as Item)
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
      const qs = train().filter(q => q.diff <= maxDiff && allowed(q.aud, age))
      return { ...R.pick(qs), key: `c${n}` } as Item
    }
    let it = pool.make()
    for (let k = 0; k < 6 && it.diff > maxDiff; k++) it = pool.make()
    return { ...it, key: `c${n}` } as Item
  }
}


// Toàn bộ ngân hàng câu (để trang quản trị liệt kê cả câu chưa ai chơi): bộ đề, kho bản án, rẽ nhánh, khuôn, ải trùm.
export function allItems(): { item: string; kind: string; cat?: string; channel?: string; aud?: string[] }[] {
  const out = new Map<string, { item: string; kind: string; cat?: string; channel?: string; aud?: string[] }>()
  for (const q of [...BANK, ...SCENARIOS] as any[]) out.set(q.id, { item: q.id, kind: q.kind, cat: q.cat, channel: q.channel ?? q.scene?.channel, aud: q.aud })
  for (const t of MSG as any[]) out.set(t.id, { item: t.id, kind: 'inbox', cat: t.cat, channel: t.gen(rng(1)).ch, aud: t.aud }) // kênh nằm trong bản sinh, mỗi khuôn một kênh cố định
  for (const t of CALL as any[]) out.set(t.id, { item: t.id, kind: 'call', cat: t.cat, aud: t.aud })
  for (const [ch, b] of Object.entries(BOSSES as any)) (b as any).steps.forEach((_: any, i: number) => out.set(`boss${ch}-${i}`, { item: `boss${ch}-${i}`, kind: 'call', cat: `Trùm: ${(b as any).title}`, aud: (b as any).min }))
  return [...out.values()]
}
