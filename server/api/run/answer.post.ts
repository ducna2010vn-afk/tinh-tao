// Chấm một câu (trừ cuộc gọi: xem step.post.ts). Ghi kết quả vào lượt chơi rồi mới trả câu đầy đủ (đáp án, lời giải) để hiện phản hồi.
import { CHALLENGES } from '../../../app/utils/reward'
import { gradeItem, redact } from '../../../app/utils/grade'

export default defineEventHandler(async event => {
  localLimit(event, 'run-answer', 1500, 60_000) // cả lớp chung IP; mỗi lượt đã tự giới hạn tốc độ trả lời
  const b = await readBody(event).catch(() => null)
  const run = await getRun(b?.id)
  if (!run) throw createError({ statusCode: 409, message: 'Lượt chơi không còn hiệu lực' })
  if (run.uid && (await sessionUser(event))?.uid !== run.uid) throw createError({ statusCode: 403, message: 'Không phải lượt của bạn' })
  const ri = Number(b?.ri), it = run.items[ri], now = Date.now()
  // Gửi lại vì mất phản hồi: câu thứ n đã chấm rồi thì trả lại đúng kết quả cũ.
  const old = Number.isInteger(b?.n) ? run.answers[b.n] : undefined
  if (old && it && old.id === it.id) return { correct: old.ok, item: { ...it, ri }, next: run.items.slice(b.have ?? run.items.length).map((x, k) => redact(x, (b.have ?? 0) + k)) }
  const err = canAnswer(run, ri, now)
  if (err) throw createError({ statusCode: err === TOO_FAST ? 429 : 409, message: err })
  if ((it!.kind === 'call' || it!.kind === 'branch') && !b?.detail?.timeout) throw createError({ statusCode: 400, message: 'Cuộc gọi chấm theo từng lựa chọn' })
  const g = gradeItem(it!, b?.detail)
  record(run, ri, g.correct, !!b?.h, now)
  if (run.call?.ri === ri) delete run.call
  const from = run.items.length, add = CHALLENGES.includes(run.mode) ? fillChallenge(run) : []
  await saveRun(run)
  return { correct: g.correct, note: g.note, item: { ...it, ri }, next: add.map((x, k) => redact(x, from + k)) }
})
