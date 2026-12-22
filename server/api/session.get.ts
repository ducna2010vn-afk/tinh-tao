export default defineEventHandler(async event => {
  localLimit(event, 'session', 120, 60_000)
  if (getQuery(event).v === '1') { localLimit(event, 'visit', 2000, 86_400_000); await addVisitor() }
  const a = await sessionAccount(event)
  if (!a) return { user: null, features: featuresFor(null) }
  await payRanks(Date.now()).catch(e => console.error('[rank] trao thưởng lỗi', e))
  return accountPayload(a)
})
