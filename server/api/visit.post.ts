export default defineEventHandler(async event => {
  localLimit(event, 'visit', 2000, 86_400_000)
  await addVisitor()
  return { ok: true }
})
