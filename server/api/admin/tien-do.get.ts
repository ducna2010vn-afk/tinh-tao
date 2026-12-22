export default defineEventHandler(async event => {
  await requireAdmin(event)
  return progressDigest(Math.min(Number(getQuery(event).n) || 200, 5000))
})
