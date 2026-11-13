// Ngân hàng câu hỏi và cách ghép một bài / một lượt thử thách. Tách khỏi course.ts vì kéo theo kho câu hỏi khoảng 1 MB,
// chỉ trang chơi và trang quản trị cần.
import questions from '../data/questions.json' with { type: 'json' }
import scenarios from '../data/scenarios.json' with { type: 'json' }
// Kho tình huống dựng từ bản án thật (Kich-ban-theo-loai-game.md): rẽ nhánh, soi tin nhắn, trắc nghiệm, sắp xếp.
import cases from '../data/cases.json' with { type: 'json' }
import { MSG, CALL } from './templates.js'
import { BOSSES } from './bosses.js'
import { rng, LESSON_SIZE, LESSON_KINDS, type Item, type Rng } from './course.ts'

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


// Toàn bộ ngân hàng câu (để trang quản trị liệt kê cả câu chưa ai chơi): bộ đề, kho bản án, rẽ nhánh, khuôn, ải trùm.
export function allItems(): { item: string; kind: string; cat?: string }[] {
  const out = new Map<string, { item: string; kind: string; cat?: string }>()
  for (const q of [...BANK, ...SCENARIOS]) out.set(q.id, { item: q.id, kind: q.kind, cat: q.cat })
  for (const t of MSG as any[]) out.set(t.id, { item: t.id, kind: 'inbox', cat: t.cat })
  for (const t of CALL as any[]) out.set(t.id, { item: t.id, kind: 'call', cat: t.cat })
  for (const [ch, b] of Object.entries(BOSSES as any)) (b as any).steps.forEach((_: any, i: number) => out.set(`boss${ch}-${i}`, { item: `boss${ch}-${i}`, kind: 'call', cat: `Trùm: ${(b as any).title}` }))
  return [...out.values()]
}
