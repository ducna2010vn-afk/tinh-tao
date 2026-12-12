export default defineEventHandler(async event => {
  localLimit(event, 'me', 120, 60_000)
  const a = await sessionAccount(event)
  if (!a) throw createError({ statusCode: 401, message: 'Chưa đăng nhập' })
  return { progress: (await accountPayload(a)).progress }
})
