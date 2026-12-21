export default defineEventHandler(async event => {
  await rateLimit(event, 'sus', 10, 60_000)
  const body = await readBody(event).catch(() => null)
  const player = typeof body?.player === 'string' && /^[\w-]{3,40}$/.test(body.player) ? body.player : null
  if (!player) throw createError({ statusCode: 400, message: 'Thiếu mã người chơi' })
  let rec
  try { rec = await saveSus(player, body.answers, body.lang === 'en' ? 'en' : 'vi') } catch (e: any) { throw createError({ statusCode: 400, message: e.message }) }
  if (!rec) throw createError({ statusCode: 409, message: 'Bạn đã làm khảo sát này rồi' })
  return { ok: true }
})
