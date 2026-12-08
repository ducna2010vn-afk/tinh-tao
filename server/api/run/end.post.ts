// Kết thúc lượt: lấy-và-xoá lượt (chỉ một lần), tính KN, level, vật phẩm, nhiệm vụ, huy hiệu từ các câu máy chủ đã chấm.
// Tài khoản: ghi vào tiến độ trên máy chủ. Khách: tính trên tiến độ trình duyệt gửi kèm và trả lại (khách không lên bảng xếp hạng).
import { rewardCtx } from '../../../app/utils/lessons'
import { ADAPT_SIZE, endRun } from '../../../app/utils/reward'
import type { RedeemRec } from '../../utils/runs'

export default defineEventHandler(async event => {
  await rateLimit(event, 'run-end', 240, 60_000)
  const b = await readBody(event).catch(() => null)
  // Kiểm trước khi lấy-và-xoá: bị từ chối thì lượt vẫn còn, gửi lại được.
  const peek = await getRun(b?.id), now = Date.now()
  if (peek?.uid && (await sessionUser(event))?.uid !== peek.uid) throw createError({ statusCode: 403, message: 'Không phải lượt của bạn' })
  if (peek?.mode === 'ruong' && now - peek.t0 < 10_000) throw createError({ statusCode: 429, message: 'Mở rương nhanh bất thường' })
  const run = await takeRun(b?.id)
  if (!run) {
    // Khách: lần gửi trước đã tính xong nhưng mất phản hồi. Khách không có bản tiến độ nào khác nên trả lại kết quả đã tính.
    // (Tài khoản thì trình duyệt tự lấy tiến độ mới ở /api/me/progress.)
    const k = runKey(b?.id), done = !peek && k ? await useStorage('data').getItem(`done:${k}`) : null
    if (done) return done
    throw createError({ statusCode: 409, message: 'Lượt chơi không còn hiệu lực' })
  }
  // Luyện theo năng lực phải đủ 10 câu mới tính là xong.
  const spec = run.mode === 'ruong' ? null : run.mode === 'thich-ung' && run.items.length < ADAPT_SIZE ? [] : run.items.map(i => i.id)
  const input = { mode: run.mode, lesson: run.lesson, spec, answers: run.answers, win: run.mode === 'ruong' && !!b?.win, pirate: !!run.pirate?.won, from: run.redeem }
  // Cất câu để sửa sai (một lần). Lượt sửa sai và rương thì không.
  const keep = async (result: { win: boolean; redeem?: number }) => {
    if (run.mode === 'ruong' || run.mode === 'sua-sai') return
    const items = redeemItems(run, result.win)
    if (!items.length) return
    await useStorage('data').setItem(`redeem:${run.id}`, { uid: run.uid, mode: run.mode, lesson: run.lesson, won: result.win, items } satisfies RedeemRec, { ttl: 3600 })
    result.redeem = items.length
  }
  if (!run.uid) {
    const p = guestProgress(b?.progress), who = typeof b?.player === 'string' ? b.player.slice(0, 20) : 'khach'
    const result = endRun(p, input, { ...rewardCtx(run.age, who, now), badges: () => [] })
    await keep(result)
    await useStorage('data').setItem(`done:runs:${run.id}`, { progress: p, result }, { ttl: 600 })
    return { progress: p, result }
  }
  const u = await getUser(run.uid)
  if (!u) throw createError({ statusCode: 409, message: 'Không tìm thấy tài khoản' })
  const p = progressOf(u)
  const result = endRun(p, input, rewardCtx(run.age, u.uid, now))
  u.progress = p
  await saveUser(u)
  await keep(result)
  return { progress: p, result }
})
