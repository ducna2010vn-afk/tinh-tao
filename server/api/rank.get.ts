export default defineEventHandler(async event => {
  const sid = await sessionUid(event)
  localLimit(event, 'rank', 60, 60_000, undefined, sid ?? clientIp(event))
  const per = getQuery(event).p
  if (per !== 'day' && per !== 'week' && per !== 'month') throw createError({ statusCode: 400, message: 'Kỳ không hợp lệ' })
  await payRanks(Date.now()).catch(e => console.error('[rank] trao thưởng lỗi', e))
  const a = sid ? await sessionAccount(event) : null
  return rankOf(per, a && { ...a.u, short: a.prefs.settings?.shortName })
})
