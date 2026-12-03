// Phiếu Pre-test / Mid-test / Post-test. Phần khảo sát chung cho cả ba (nguyên văn "Pre-test (Phuc Duc Anh commented).docx", pretest.json);
// câu KT Mid/Post nguyên văn "Midtest/Post-test (Phuc Duc Anh commented).docx", tách thành kt-mid-post.json.
// Không có đáp án: đáp án chỉ nằm ở server/utils/pretest.ts.
import RAW from './pretest.json' with { type: 'json' }
import KT_MP from './kt-mid-post.json' with { type: 'json' }
export type Opt = { v: number | string; t: string }
export type Q = { code: string; text: string; multi?: boolean; options?: Opt[]; reverse?: boolean }
export type Section = { id: string; title: string; likert?: boolean; note?: string; items: Q[] }
export type Phase = 'pre' | 'mid' | 'post'
export const PHASES: Phase[] = ['pre', 'mid', 'post']
export const PHASE_NAME: Record<Phase, string> = { pre: 'Pre-test', mid: 'Mid-test', post: 'Post-test' }
export const MID_DAYS = 7 // Mid-test mở sau một tuần kể từ lúc nộp Pre-test
export const GAP_DAYS = 14 // Post-test mở sau hai tuần kể từ lúc nộp Pre-test
export const LIKERT = ['Hoàn toàn không đồng ý', 'Không đồng ý', 'Phân vân', 'Đồng ý', 'Hoàn toàn đồng ý']
export const CAP_GROUPS = ['AWA', 'DET', 'RES', 'PRE'] // bốn nhóm năng lực: tính điểm trung bình riêng từng nhóm
export const SURVEY = RAW.sections as Section[]
const KT_PRE = RAW.kt as (Q & { note: string | null })[]
const KT: Record<Phase, Q[]> = { pre: KT_PRE, mid: KT_MP.mid as Q[], post: KT_MP.post as Q[] }
const ktSections = (kt: Q[]): Section[] => [
  { id: 'KT-A', title: 'Kiến thức (KT1–KT4)', note: 'Chọn một đáp án đúng.', items: kt.slice(0, 4) },
  { id: 'KT-B', title: 'Đúng/Sai (KT5–KT8)', note: KT_PRE[4]!.note!, items: kt.slice(4, 8) },
  { id: 'KT-C', title: 'Tình huống (KT9–KT15)', note: KT_PRE[8]!.note!, items: kt.slice(8) },
]
export const sectionsOf = (phase: Phase): Section[] => [...SURVEY, ...ktSections(KT[phase])]
export const isKt = (code: string) => code.startsWith('KT')
