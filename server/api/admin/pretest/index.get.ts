import { paired } from '../../../utils/research.js'
import { CAP_GROUPS } from '../../../../app/data/pretest'
// Danh sách mọi tài khoản kèm trạng thái và kết quả Pre-test / Post-test (không kèm từng câu trả lời),
// và so sánh trước–sau hai tuần (t cặp) trên điểm kiến thức và bốn nhóm năng lực, tính riêng từng chỉ số.
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const { users, pre, post, prefs } = await loadTests()
  const brief = (r?: TestRec) => r && { startedAt: r.startedAt, submittedAt: r.submittedAt, correct: r.correct, total: r.total, pct: r.pct, means: r.means }
  const both = users.filter(u => pre.has(u.uid) && post.has(u.uid)).map(u => [pre.get(u.uid)!, post.get(u.uid)!] as const)
  const metric = (f: (r: TestRec) => number) => paired(both.map(([a]) => f(a)), both.map(([, b]) => f(b)))
  return {
    rows: users.map(u => ({
      uid: u.uid, name: u.name, email: u.email, created: u.created, research: inResearch(prefs.get(u.uid)?.profile),
      pre: brief(pre.get(u.uid)) ?? null, post: brief(post.get(u.uid)) ?? null,
    })),
    compare: [{ k: 'KT', t: 'Điểm kiến thức', r: metric(r => r.correct) }, ...CAP_GROUPS.map(g => ({ k: g, t: `Trung bình ${g}`, r: metric(r => r.means[g]!) }))],
  }
})
