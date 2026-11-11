// Gửi mã xác minh tới email. Luôn trả như nhau dù email đã có tài khoản hay chưa.
import { issueCode, normalizeEmail, sendCode } from '../../utils/otp'
export default defineEventHandler(async event => {
  rateLimit(event, 'otp-send', 20, 3600_000, 'Bạn gửi nhiều quá, thử lại sau ít phút')
  const email = normalizeEmail((await readBody(event).catch(() => null))?.ident)
  if (!email) throw createError({ statusCode: 400, statusMessage: 'Email chưa đúng' })
  const r = await issueCode(email)
  if ('wait' in r) return { resendIn: r.wait }
  if (!(await sendCode(email, r.code))) throw createError({ statusCode: 502, statusMessage: 'Chưa gửi được mã, thử lại sau' })
  return { resendIn: 60 }
})
