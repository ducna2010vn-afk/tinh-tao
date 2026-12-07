// Cuộc gọi / tình huống rẽ nhánh: chấm từng lựa chọn. Mỗi bước chỉ chọn được một lần (không thử hết các lựa chọn để dò đáp án).
// Lựa chọn trung tính dẫn sang bước sau; lựa chọn đúng/sai kết thúc câu và được ghi như một câu trả lời.
import { CHALLENGES } from '../../../app/utils/reward'
import { callStep, redact } from '../../../app/utils/grade'

export default defineEventHandler(async event => {
  localLimit(event, 'run-step', 1500, 60_000)
  const b = await readBody(event).catch(() => null)
  const run = await getRun(b?.id)
  if (!run) throw createError({ statusCode: 409, message: 'Lượt chơi không còn hiệu lực' })
  if (run.uid && (await sessionUser(event))?.uid !== run.uid) throw createError({ statusCode: 403, message: 'Không phải lượt của bạn' })
  const ri = Number(b?.ri), it = run.items[ri], i = Number(b?.choice), now = Date.now()
  if (!it || (it.kind !== 'call' && it.kind !== 'branch')) throw createError({ statusCode: 400, message: 'Không phải cuộc gọi' })
  const full = { ...it, ri }
  // Gửi lại vì mất phản hồi: lựa chọn thứ k đã ghi thì trả lại kết quả cũ.
  const k = Number(b?.k)
  if (run.call?.ri === ri && k < run.call.route.length && run.call.route[k] === i) return { choice: it.steps![callStep(it, run.call.route.slice(0, k))]!.choices[i] }
  const old = Number.isInteger(b?.n) ? run.answers[b.n] : undefined
  // kèm các câu thử thách đã dựng sau lần trước (have: số câu trình duyệt đang có), như answer.post.ts
  if (old && old.id === it.id && run.call?.ri !== ri) return { choice: null, final: { correct: old.ok, item: full }, next: run.items.slice(b?.have ?? run.items.length).map((x, k) => redact(x, (b?.have ?? 0) + k)) }
  if (run.call?.ri !== ri) {
    const err = canAnswer(run, ri, now)
    if (err) throw createError({ statusCode: err === TOO_FAST ? 429 : 409, message: err })
    run.call = { ri, route: [], at: 0 }
  }
  if (now - run.call.at < 800) throw createError({ statusCode: 429, message: 'Chọn nhanh bất thường' })
  const s = callStep(it, run.call.route)
  const c = s === Number(b?.step) ? it.steps![s]?.choices?.[i] : undefined
  if (!c) throw createError({ statusCode: 409, message: 'Bước không khớp lượt chơi' })
  run.call.route.push(i); run.call.at = now
  let final, next: any[] = []
  if (c.good !== null) {
    record(run, ri, !!c.good, !!b?.h, now)
    delete run.call
    final = { correct: !!c.good, item: full }
    const from = run.items.length
    if (CHALLENGES.includes(run.mode)) next = fillChallenge(run).map((x, j) => redact(x, from + j))
  }
  await saveRun(run)
  return { choice: c, final, next }
})
