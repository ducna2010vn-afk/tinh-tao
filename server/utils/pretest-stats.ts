// Thống kê nghiên cứu cho ba lần đo Pre / Mid / Post trên một nhóm (mọi người tham gia nghiên cứu đều chơi game).
// Chỉ tính tài khoản đang đồng ý nghiên cứu; rút lại đồng ý thì không đưa vào phân tích.
import { SURVEY, CAP_GROUPS, MID_DAYS, GAP_DAYS, PHASES, type Phase } from '../../app/data/pretest.ts'
import { describe, paired, wilcoxon, rmAnova, alpha, corr, mean } from './research.js'
import type { TestRec } from './pretest.ts'

type Maps = Record<Phase, Map<string, TestRec>>
export const METRICS: { k: string; t: string; f: (r: TestRec) => number }[] = [
  { k: 'KT', t: 'Điểm kiến thức (0–15)', f: r => r.correct },
  ...CAP_GROUPS.map(g => ({ k: g, t: `Trung bình ${g} (1–5)`, f: (r: TestRec) => r.means[g]! })),
]
const PAIRS: [Phase, Phase][] = [['pre', 'mid'], ['mid', 'post'], ['pre', 'post']]
const KT_CODES = Array.from({ length: 15 }, (_, i) => `KT${i + 1}`)
const capCodes = (g: string) => SURVEY.flatMap(s => s.items).map(q => q.code).filter(c => c.startsWith(g) && /\d$/.test(c))
const DAY = 864e5

export function testStats(uids: string[], research: (uid: string) => boolean, m: Maps, now = Date.now()) {
  const R = uids.filter(research)
  const recs = (ph: Phase) => R.map(u => m[ph].get(u)).filter((r): r is TestRec => !!r)
  const preAt = (u: string) => Date.parse(m.pre.get(u)!.submittedAt)
  const withPre = R.filter(u => m.pre.has(u))
  const midDue = withPre.filter(u => now >= preAt(u) + MID_DAYS * DAY), postDue = withPre.filter(u => now >= preAt(u) + GAP_DAYS * DAY)
  const all3 = withPre.filter(u => m.mid.has(u) && m.post.has(u))
  const n = {
    accounts: uids.length, research: R.length, pre: withPre.length, mid: recs('mid').length, post: recs('post').length, all3: all3.length,
    midDue: midDue.length, midLate: midDue.filter(u => !m.mid.has(u)).length, postDue: postDue.length, postLate: postDue.filter(u => !m.post.has(u)).length,
  }
  // Số ngày từ lúc nộp Pre-test tới lúc nộp Mid/Post: kiểm người tham gia có làm đúng hạn không.
  const gaps = Object.fromEntries((['mid', 'post'] as const).map(ph => [ph, describe(withPre.filter(u => m[ph].has(u)).map(u => (Date.parse(m[ph].get(u)!.submittedAt) - preAt(u)) / DAY))]))
  const desc = METRICS.map(x => ({ k: x.k, t: x.t, ...Object.fromEntries(PHASES.map(ph => [ph, describe(recs(ph).map(x.f))])) }))
  // So sánh từng cặp lần đo trên người có đủ hai lần; p Bonferroni nhân 3 (ba cặp so sánh mỗi chỉ số).
  const pairs = METRICS.flatMap(x => PAIRS.map(([a, b]) => {
    const both = withPre.filter(u => m[a].has(u) && m[b].has(u))
    const A = both.map(u => x.f(m[a].get(u)!)), B = both.map(u => x.f(m[b].get(u)!))
    const t = paired(A, B), w = wilcoxon(A, B)
    return { k: x.k, t: x.t, a, b, n: both.length, meanA: mean(A), meanB: mean(B), tt: t, w, pAdj: t ? Math.min(1, t.p * 3) : null, wAdj: w ? Math.min(1, w.p * 3) : null }
  }))
  // ANOVA đo lặp ba thời điểm trên người làm đủ cả ba bài.
  const anova = METRICS.map(x => ({ k: x.k, t: x.t, r: rmAnova(all3.map(u => PHASES.map(ph => x.f(m[ph].get(u)!)))) }))
  // Độ tin cậy: Cronbach α cho từng nhóm năng lực (Likert), KR-20 cho 15 câu kiến thức.
  const itemRows = (ph: Phase, codes: string[], kt: boolean) => recs(ph).map(r => codes.map(c => (kt ? +!!r.kt[c]?.ok : (r.answers[c] as number))))
  const rel = [
    ...CAP_GROUPS.map(g => ({ k: g, t: `Cronbach α – ${g} (${capCodes(g).length} câu)`, ...Object.fromEntries(PHASES.map(ph => [ph, alpha(itemRows(ph, capCodes(g), false))])) })),
    { k: 'KT', t: 'KR-20 – kiến thức (15 câu)', ...Object.fromEntries(PHASES.map(ph => [ph, alpha(itemRows(ph, KT_CODES, true))])) },
  ]
  // Phân tích câu KT: độ khó p (tỉ lệ đúng) và độ phân biệt (tương quan câu với tổng các câu còn lại).
  const items = KT_CODES.map(c => ({ code: c, ...Object.fromEntries(PHASES.map(ph => {
    const rs = recs(ph), x = rs.map(r => +!!r.kt[c]?.ok), rest = rs.map((r, i) => r.correct - x[i]!)
    return [ph, rs.length ? { p: mean(x), disc: rs.length >= 3 ? corr(x, rest) : null } : null]
  })) }))
  return { n, gaps, desc, pairs, anova, rel, items }
}
