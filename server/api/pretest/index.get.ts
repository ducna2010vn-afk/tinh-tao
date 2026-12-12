export default defineEventHandler(async event => {
  localLimit(event, 'pretest', 120, 60_000)
  const u = await requireUser(event)
  return testStatus(u.uid)
})
