import { testStats } from '../../../utils/pretest-stats'
// Danh sách mọi tài khoản kèm trạng thái và kết quả Pre / Mid / Post (không kèm từng câu trả lời),
// và thống kê nghiên cứu ba lần đo (xem server/utils/pretest-stats.ts).
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const { users, pre, mid, post, prefs } = await loadTests()
  const brief = (r?: TestRec) => r && { startedAt: r.startedAt, submittedAt: r.submittedAt, correct: r.correct, total: r.total, pct: r.pct, means: r.means }
  const research = (uid: string) => inResearch(prefs.get(uid)?.profile)
  return {
    rows: users.map(u => ({
      uid: u.uid, name: u.name, email: u.email, created: u.created, research: research(u.uid),
      pre: brief(pre.get(u.uid)) ?? null, mid: brief(mid.get(u.uid)) ?? null, post: brief(post.get(u.uid)) ?? null,
    })),
    stats: testStats(users.map(u => u.uid), research, { pre, mid, post }),
  }
})
