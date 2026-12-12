export default defineEventHandler(async event => {
  await rateLimit(event, 'otp-verify', 150, 10 * 60_000)
  const body = await readBody(event).catch(() => null)
  const email = normalizeEmail(body?.ident)
  if (!email) throw createError({ statusCode: 400, message: 'Email chưa đúng' })
  await rateLimit(event, 'otp-verify-email', 10, 10 * 60_000, 'Nhập sai nhiều quá, đợi 10 phút rồi gửi lại mã nhé', email)
  await rateLimit(event, 'otp-verify-day', 30, 864e5, 'Nhập sai quá nhiều lần trong ngày, mai thử lại nhé', email)
  const r = await checkCode(email, String(body?.code ?? ''))
  if ('left' in r) throw createError({ statusCode: r.left ? 400 : 410, message: r.left ? 'Mã chưa đúng' : 'Mã hết hạn, gửi lại mã mới', data: { left: r.left } })
  return { ticket: r.ticket, exists: !!(await getUser(emailUid(email))) }
})
