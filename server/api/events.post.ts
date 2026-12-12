export default defineEventHandler(async event => {
  localLimit(event, 'events', 120, 60_000)
  const n = await saveEvents(event, await readBody(event), await sessionUid(event))
  return { ok: true, n }
})
