export default defineEventHandler(async event => {
  await rateLimit(event, 'otp-complete', 100, 10 * 60_000)
  const body = await readBody(event).catch(() => null)
  const pw = String(body?.password ?? '')
  if (pw.length < 8 || pw.length > 128) throw createError({ statusCode: 400, message: 'Mật khẩu cần ít nhất 8 ký tự' })
  const email = await takeTicket(body?.ticket)
  if (!email) throw createError({ statusCode: 410, message: 'Phiên xác minh đã hết hạn' })
  const uid = emailUid(email), a = await loadAccount(uid), old = a?.u
  if (!a || !old) throw createError({ statusCode: 410, message: 'Email này chưa có tài khoản' })
  const user: User = { ...old, pass: await hashPassword(pw), sv: (old.sv ?? 0) + 1 }
  await saveUser(user)
  await (await userSession(event)).update({ uid, v: user.sv ?? 0 })
  return accountPayload({ ...a, u: user })
})
