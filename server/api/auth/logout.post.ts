export default defineEventHandler(async event => {
  await (await userSession(event)).clear()
  return { ok: true }
})
