// Phiếu Pre-test / Post-test (nguyên văn file "Pre-test (Phuc Duc Anh commented).docx", tách bằng script thành pretest.json).
// Không có đáp án: đáp án chỉ nằm ở server/utils/pretest.ts.
import RAW from './pretest.json' with { type: 'json' }
export type Opt = { v: number | string; t: string }
export type Q = { code: string; text: string; multi?: boolean; options?: Opt[]; reverse?: boolean }
export type Section = { id: string; title: string; likert?: boolean; note?: string; items: Q[] }
export type Phase = 'pre' | 'post'
export const GAP_DAYS = 14 // Post-test mở sau hai tuần kể từ lúc nộp Pre-test
export const LIKERT = ['Hoàn toàn không đồng ý', 'Không đồng ý', 'Phân vân', 'Đồng ý', 'Hoàn toàn đồng ý']
export const CAP_GROUPS = ['AWA', 'DET', 'RES', 'PRE'] // bốn nhóm năng lực: tính điểm trung bình riêng từng nhóm
export const SURVEY = RAW.sections as Section[]
const KT_PRE = RAW.kt as (Q & { note: string | null })[]
// shortcut: Post-test dùng câu giữ chỗ (cùng số câu, cùng dạng, cùng số phương án); thay bằng bộ câu tình huống mới khi soạn xong.
const KT_POST: Q[] = KT_PRE.map(q => ({ code: q.code, multi: q.multi, text: 'Câu tình huống Post-test (đang soạn).', options: q.options!.map(o => ({ v: o.v, t: `Phương án ${o.v}` })) }))
const ktSections = (kt: Q[]): Section[] => [
  { id: 'KT-A', title: 'Kiến thức (KT1–KT4)', note: 'Chọn một đáp án đúng.', items: kt.slice(0, 4) },
  { id: 'KT-B', title: 'Đúng/Sai (KT5–KT8)', note: KT_PRE[4]!.note!, items: kt.slice(4, 8) },
  { id: 'KT-C', title: 'Tình huống (KT9–KT15)', note: KT_PRE[8]!.note!, items: kt.slice(8) },
]
export const sectionsOf = (phase: Phase): Section[] => [...SURVEY, ...ktSections(phase === 'pre' ? KT_PRE : KT_POST)]
export const isKt = (code: string) => code.startsWith('KT')
