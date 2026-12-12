import RAW from './pretest.json' with { type: 'json' }
import KT_MP from './kt-mid-post.json' with { type: 'json' }
export type Opt = { v: number | string; t: string }
export type Q = { code: string; text: string; multi?: boolean; options?: Opt[]; reverse?: boolean }
export type Section = { id: string; title: string; likert?: boolean; note?: string; items: Q[] }
export type Phase = 'pre' | 'mid' | 'post'
export const PHASES: Phase[] = ['pre', 'mid', 'post']
export const PHASE_NAME: Record<Phase, string> = { pre: 'Pre-test', mid: 'Mid-test', post: 'Post-test' }
export const MID_DAYS = 7
export const GAP_DAYS = 14
export const LIKERT = ['Hoàn toàn không đồng ý', 'Không đồng ý', 'Phân vân', 'Đồng ý', 'Hoàn toàn đồng ý']
export const CAP_GROUPS = ['AWA', 'DET', 'RES', 'PRE']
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
