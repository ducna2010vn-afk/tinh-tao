export default defineEventHandler(async event => {
  await rateLimit(event, 'otp-send', 100, 3600_000, 'Bạn gửi nhiều quá, thử lại sau ít phút')
  await rateLimit(event, 'otp-send-day', 150, 864e5, 'Hôm nay máy này đã gửi nhiều mã rồi, mai thử lại nhé')
  await rateLimit(event, 'otp-send-all', 90, 864e5, 'Hôm nay đã gửi quá nhiều mã, thử lại vào ngày mai', 'all')
  const email = normalizeEmail((await readBody(event).catch(() => null))?.ident)
  if (!email) throw createError({ statusCode: 400, message: 'Email chưa đúng' })
  if (!(await getUser(emailUid(email)))) return { resendIn: 60 }
  const r = await issueCode(email)
  if ('wait' in r) return { resendIn: r.wait }
  if (!(await sendCode(email, r.code, true))) throw createError({ statusCode: 502, message: 'Chưa gửi được mã, thử lại sau' })
  return { resendIn: 60 }
})
