// Hải tặc tấn công: sinh tình huống cho lượt đã được xếp hải tặc (specs/001-hai-tac-tan-cong/contracts/api.md).
// Mọi lỗi phía sinh trả 204: trình duyệt đi tiếp bài như không có gì.
import { redact } from '../../../app/utils/grade'

export default defineEventHandler(async event => {
  localLimit(event, 'pirate', 60, 60_000) // chặn gọi dồn trước khi đọc kho
  const b = await readBody(event).catch(() => null)
  const run = await getRun(b?.id)
  if (!run?.pirate) throw createError({ statusCode: 409, message: 'Lượt này không có hải tặc' })
  const u = await sessionUser(event)
  if (run.uid && u?.uid !== run.uid) throw createError({ statusCode: 403, message: 'Không phải lượt của bạn' })
  if (run.uid && inExperiment(await testStatus(run.uid))) throw createError({ statusCode: 403, message: 'Không áp dụng' })
  const pr = run.pirate
  if (pr.sc) return { item: redact(toItem(pr.sc), -1) } // gửi lại: trả bản cũ, không sinh lại
  if (pr.failed || !(pr.at in run.last)) throw createError({ statusCode: 409, message: 'Chưa tới lúc' })
  if (!pirateForced()) {
    await rateLimit(event, 'pirate-day', 5, 86_400_000, 'Hết lượt', pr.who ?? run.uid ?? clientIp(event))
    await rateLimit(event, 'pirate-all', 500, 86_400_000, 'Hết lượt', 'all')
  }
  const tactic = pickTactic(b?.tactic, u ? progressOf(u).tac : undefined, run.lesson)
  const t0 = Date.now(), { sc, why } = await generatePirate(tactic, run.age)
  // Chờ Gemini tới ~10 giây, người chơi có thể đã trả lời thêm câu: đọc lại lượt mới nhất rồi chỉ ghi phần hải tặc.
  const fresh = await getRun(run.id)
  if (!fresh?.pirate) { setResponseStatus(event, 204); return null } // lượt đã kết thúc trong lúc chờ
  if (!sc) {
    fresh.pirate.failed = true; await saveRun(fresh)
    console.warn('[hải tặc] bỏ lượt:', why, Date.now() - t0, 'ms')
    setResponseStatus(event, 204); return null
  }
  fresh.pirate.sc = sc; fresh.pirate.at2 = Date.now(); await saveRun(fresh)
  return { item: redact(toItem(sc), -1), genMs: Date.now() - t0 }
})
