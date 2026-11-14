// Chấm câu trên máy chủ và bản câu hỏi "đã giấu đáp án" gửi xuống trình duyệt. Không đụng tới kho câu hỏi,
// nên trình duyệt dùng được phần chia vùng chạm (PhoneScene) mà không kéo theo đáp án.
import type { Item, Rng, Span } from './course.ts'

export type Region = { id: string; text: string; type: 'cue' | 'decoy' | 'plain' | 'mark'; why?: string }
export type Mark = { start: number; end: number; type?: 'cue' | 'decoy' | 'mark'; why?: string }

// Tách nội dung tin nhắn thành vùng chạm: cụm được đánh dấu (dấu hiệu / chi tiết nhiễu; bản giấu đáp án chỉ biết là "mark"),
// còn lại cắt theo dấu câu. Mã vùng (b0, b1…) chỉ phụ thuộc vị trí, nên bản giấu và bản đầy đủ khớp nhau.
export function bodyRegions(msg: string, marks: Mark[]): Region[] {
  const sorted = [...marks].sort((a, b) => a.start - b.start)
  const out: Region[] = []
  // Dấu câu đứng riêng gắn vào cụm trước để không thành ô chạm và không thừa dấu cách.
  const plain = (t: string) => t.split(/(?<=[,.:;!?])\s+/).forEach(p => {
    if (!p) return
    if (/^[\s\p{P}]+$/u.test(p) && out.length) out[out.length - 1]!.text += p.trim()
    else out.push({ id: `b${out.length}`, text: p.trim(), type: 'plain' })
  })
  let at = 0
  for (const m of sorted) {
    if (m.start < at) continue
    plain(msg.slice(at, m.start))
    out.push({ id: `b${out.length}`, text: msg.slice(m.start, m.end), type: m.type ?? 'mark', why: m.why })
    at = m.end
  }
  plain(msg.slice(at))
  return out
}
const typedMarks = (it: Item): Mark[] => [...(it.cues ?? []).map(s => ({ ...s, type: 'cue' as const })), ...(it.decoys ?? []).map(s => ({ ...s, type: 'decoy' as const }))]
// Mọi vùng chạm của câu "soi màn hình" (người gửi, địa chỉ, nội dung, nút), đủ loại để chấm.
export function regionsOf(it: Item): Pick<Region, 'id' | 'type'>[] {
  return [
    { id: 'sender', type: it.senderWhy ? 'cue' : it.senderDecoy ? 'decoy' : 'plain' },
    ...(it.from ? [{ id: 'from', type: it.fromWhy ? 'cue' as const : 'plain' as const }] : []),
    ...bodyRegions(it.message ?? '', typedMarks(it)),
    ...(it.cta ? [{ id: 'cta', type: it.ctaWhy ? 'cue' as const : 'plain' as const }] : []),
  ]
}

// Chấm một câu (trừ cuộc gọi: chấm theo từng lựa chọn, xem judgeStep).
export function gradeItem(it: Item, d: any): { correct: boolean; note?: string } {
  if (d?.timeout) return { correct: false }
  if (it.kind === 'choice') return { correct: d?.picked === it.answer }
  if (it.kind === 'order') { const a = it.answer as number[]; return { correct: Array.isArray(d?.order) && d.order.length === a.length && a.every((v, k) => d.order[k] === v) } }
  if (it.kind === 'inbox') return { correct: typeof d?.saidScam === 'boolean' && d.saidScam === it.scam }
  if (it.kind === 'hotspot') {
    const sel = new Set(Array.isArray(d?.picked) ? d.picked : []), regions = regionsOf(it)
    const picked = regions.filter(r => sel.has(r.id))
    const total = regions.filter(r => r.type === 'cue').length, found = picked.filter(r => r.type === 'cue').length
    const decoys = picked.filter(r => r.type === 'decoy').length, stray = picked.filter(r => r.type === 'plain').length
    // Đạt khi tìm được phần lớn dấu hiệu, không chạm chi tiết gây nhiễu, chạm thừa tối đa 1 chỗ.
    return { correct: found >= Math.ceil(total * 0.6) && decoys === 0 && stray <= 1, note: `Tìm được ${found}/${total} dấu hiệu.` }
  }
  return { correct: false }
}

// Cuộc gọi / rẽ nhánh: đi lại các lựa chọn đã chọn để biết đang ở bước nào. Lựa chọn trung tính (good: null) dẫn sang bước sau.
export function callStep(it: Item, route: number[]) {
  let s = 0
  for (const i of route) { const c = it.steps![s]?.choices?.[i]; if (!c || c.good !== null) return -1; s = c.to ?? Math.min(s + 1, it.steps!.length - 1) }
  return s
}

// Trước khi gửi: xáo thứ tự các bước "sắp xếp" và lựa chọn cuộc gọi (dữ liệu gốc thường xếp sẵn đúng thứ tự).
export function prep(R: Rng, it: Item): Item {
  if (it.kind === 'order' && it.steps) {
    const p = R.shuffle(it.steps.map((_, i) => i))
    return { ...it, steps: p.map(i => it.steps![i]), answer: (it.answer as number[]).map(a => p.indexOf(a)) }
  }
  if ((it.kind === 'call' || it.kind === 'branch') && it.steps) return { ...it, steps: it.steps.map(st => st.choices ? { ...st, choices: R.shuffle(st.choices) } : st) }
  return it
}

// Bản gửi trình duyệt trước khi trả lời: bỏ đáp án, lời giải, nhóm lừa, mã câu (mã khuôn có thể lộ thật/lừa).
// Vùng chạm giữ vị trí (mark) nhưng không biết là dấu hiệu hay chi tiết nhiễu. Lựa chọn cuộc gọi chỉ còn chữ.
export function redact(it: Item, ri: number): Item {
  const { answer, scam, feedback, loss, facts, cues, decoys, senderWhy, senderDecoy, fromWhy, ctaWhy, source, cat, id, key, ...rest } = it as any
  const out: any = { ...rest, id: `r${ri}`, key: `r${ri}`, ri }
  // chỉ dạng "soi màn hình" cần vùng chạm; dạng khác mà gửi vị trí đánh dấu thì nhìn có hay không là đoán được thật/lừa
  if (it.kind === 'hotspot' && (cues || decoys)) out.marks = [...(cues ?? []), ...(decoys ?? [])].map((s: Span) => ({ start: s.start, end: s.end })).sort((a: Mark, b: Mark) => a.start - b.start)
  if (it.kind === 'hotspot') out.cueN = regionsOf(it).filter(r => r.type === 'cue').length // số dấu hiệu cần tìm (gợi ý có sẵn của trò chơi)
  if ((it.kind === 'call' || it.kind === 'branch') && it.steps) out.steps = it.steps.map(st => ({ ...st, choices: st.choices?.map((c: any) => ({ t: c.t })) }))
  return out
}
