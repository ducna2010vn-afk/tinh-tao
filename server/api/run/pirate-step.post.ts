// Hải tặc: chấm từng lựa chọn, như step.post.ts nhưng không ghi vào answers (không tính vào bài, không mất tim).
import { callStep } from '../../../app/utils/grade'

export default defineEventHandler(async event => {
  localLimit(event, 'pirate-step', 600, 60_000)
  const b = await readBody(event).catch(() => null)
  const run = await getRun(b?.id)
  const pr = run?.pirate
  if (!run || !pr?.sc) throw createError({ statusCode: 409, message: 'Không có hải tặc' })
  if (run.uid && (await sessionUser(event))?.uid !== run.uid) throw createError({ statusCode: 403, message: 'Không phải lượt của bạn' })
  const it = toItem(pr.sc), i = Number(b?.choice), k = Number(b?.k), now = Date.now()
  const fin = () => ({ won: !!pr.won, sign: pr.sc!.sign, safe: pr.sc!.safe })
  // gửi lại vì mất phản hồi: lựa chọn thứ k đã ghi thì trả lại kết quả cũ
  if (Number.isInteger(k) && k < pr.route.length && pr.route[k] === i) {
    const c = it.steps![callStep(it, pr.route.slice(0, k))]!.choices[i]
    return { choice: c, final: k === pr.route.length - 1 && pr.won !== undefined ? fin() : undefined }
  }
  // hết giờ: tính là thua, trả lời giải để hiện cho người chơi
  if (b?.timeout) { if (pr.won === undefined) { pr.won = false; await saveRun(run) } return { choice: null, final: fin() } }
  if (pr.won !== undefined) throw createError({ statusCode: 409, message: 'Đã xong' })
  if (now - pr.at2 < 800) throw createError({ statusCode: 429, message: 'Chọn nhanh bất thường' })
  const s = callStep(it, pr.route)
  const c = s === Number(b?.step) ? it.steps![s]?.choices?.[i] : undefined
  if (!c) throw createError({ statusCode: 409, message: 'Bước không khớp' })
  pr.route.push(i); pr.at2 = now
  if (c.good !== null) pr.won = !!c.good
  await saveRun(run)
  return { choice: c, final: pr.won !== undefined ? fin() : undefined }
})
