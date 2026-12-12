export default defineEventHandler(async event => {
  await rateLimit(event, 'pretest-start', 30, 60_000)
  const u = await requireUser(event)
  const { need } = await testStatus(u.uid)
  if (!need) throw createError({ statusCode: 409, message: 'Chưa tới lượt làm bài' })
  return { phase: need, startedAt: await startTest(need, u.uid) }
})
