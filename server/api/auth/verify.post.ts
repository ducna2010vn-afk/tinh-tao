// Kiểm mã. Đúng thì trả vé để tạo tài khoản (exists = false) hoặc đặt mật khẩu mới (exists = true).
import { checkCode, emailUid, normalizeEmail } from '../../utils/otp'
import { getUser } from '../../utils/users'
export default defineEventHandler(async event => {
  rateLimit(event, 'otp-verify', 30, 10 * 60_000)
  const body = await readBody(event).catch(() => null)
  const email = normalizeEmail(body?.ident)
  if (!email) throw createError({ statusCode: 400, statusMessage: 'Email chưa đúng' })
  const r = await checkCode(email, String(body?.code ?? ''))
  if ('left' in r) throw createError({ statusCode: r.left ? 400 : 410, statusMessage: r.left ? 'Mã chưa đúng' : 'Mã hết hạn, gửi lại mã mới', data: { left: r.left } })
  return { ticket: r.ticket, exists: !!(await getUser(emailUid(email))) }
})
