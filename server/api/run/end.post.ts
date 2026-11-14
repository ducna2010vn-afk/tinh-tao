// Kết thúc lượt: lấy-và-xoá lượt (chỉ một lần), tính KN, level, vật phẩm, nhiệm vụ, huy hiệu từ các câu máy chủ đã chấm.
// Tài khoản: ghi vào tiến độ trên máy chủ. Khách: tính trên tiến độ trình duyệt gửi kèm và trả lại (khách không lên bảng xếp hạng).
import { rewardCtx } from '../../../app/utils/lessons'
import { ADAPT_SIZE, endRun } from '../../../app/utils/reward'

export default defineEventHandler(async event => {
  await rateLimit(event, 'run-end', 240, 60_000)
  const b = await readBody(event).catch(() => null)
  const run = await takeRun(b?.id)
  if (!run) throw createError({ statusCode: 409, message: 'Lượt chơi không còn hiệu lực' })
  const now = Date.now()
  if (run.uid && (await sessionUser(event))?.uid !== run.uid) throw createError({ statusCode: 403, message: 'Không phải lượt của bạn' })
  if (run.mode === 'ruong' && now - run.t0 < 10_000) throw createError({ statusCode: 422, message: 'Mở rương nhanh bất thường' })
  // Luyện theo năng lực phải đủ 10 câu mới tính là xong.
  const spec = run.mode === 'ruong' ? null : run.mode === 'thich-ung' && run.items.length < ADAPT_SIZE ? [] : run.items.map(i => i.id)
  const input = { mode: run.mode, lesson: run.lesson, spec, answers: run.answers, win: run.mode === 'ruong' && !!b?.win }
  if (!run.uid) {
    const p = guestProgress(b?.progress), who = typeof b?.player === 'string' ? b.player.slice(0, 20) : 'khach'
    const result = endRun(p, input, { ...rewardCtx(run.age, who, now), badges: () => [] })
    return { progress: p, result }
  }
  const u = await getUser(run.uid)
  if (!u) throw createError({ statusCode: 409, message: 'Không tìm thấy tài khoản' })
  const p = progressOf(u)
  const result = endRun(p, input, rewardCtx(run.age, u.uid, now))
  u.progress = p
  await saveUser(u)
  return { progress: p, result }
})
