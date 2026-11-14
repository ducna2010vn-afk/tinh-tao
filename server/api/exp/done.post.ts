// Đánh dấu một lần đo đã xong. Câu trả lời của bài đo đi theo đường nhật ký (/api/events), ở đây chỉ ghi thời điểm.
export default defineEventHandler(async event => {
  await rateLimit(event, 'exp-done', 600, 10 * 60_000)
  const b = await readBody(event).catch(() => null)
  const code = normCode(b?.code), phase = b?.phase
  if (!code || !EXP_PHASES.includes(phase)) throw createError({ statusCode: 400, message: 'Dữ liệu không hợp lệ' })
  const r = await getExp(code)
  if (!r) throw createError({ statusCode: 404, message: 'Chưa có mã này' })
  if (!r[phase as 'pre'] && !phaseReady(r, phase)) throw createError({ statusCode: 409, message: 'Chưa tới lượt làm bài đo này' })
  if (!r[phase as 'pre']) { r[phase as 'pre'] = new Date().toISOString(); await setExp(code, r) }
  return { code, ...r }
})
