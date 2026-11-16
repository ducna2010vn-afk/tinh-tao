// Nộp bài: máy chủ kiểm đủ câu, chấm, lưu một lần duy nhất. Không trả điểm hay đáp án về cho người làm.
export default defineEventHandler(async event => {
  await rateLimit(event, 'pretest-submit', 20, 60_000)
  const u = await requireUser(event)
  const body = await readBody(event).catch(() => null)
  const { need } = await testStatus(u.uid)
  if (!need || body?.phase !== need) throw createError({ statusCode: 409, message: 'Bài này đã nộp hoặc chưa tới lượt' })
  let rec
  try { rec = await saveTest(need, u.uid, body.answers) } catch (e: any) { throw createError({ statusCode: 400, message: e.message }) }
  if (!rec) throw createError({ statusCode: 409, message: 'Bài này đã nộp' })
  return { ok: true, submittedAt: rec.submittedAt }
})
