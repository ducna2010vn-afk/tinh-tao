// Kiểm mã. Đúng thì trả vé để tạo tài khoản (exists = false) hoặc đặt mật khẩu mới (exists = true).
import { checkCode, emailUid, normalizeEmail } from '../../utils/otp'
import { getUser } from '../../utils/users'
export default defineEventHandler(async event => {
  await rateLimit(event, 'otp-verify', 150, 10 * 60_000)
  const body = await readBody(event).catch(() => null)
  const email = normalizeEmail(body?.ident)
  if (!email) throw createError({ statusCode: 400, message: 'Email chưa đúng' })
  // Đếm theo email, không theo IP: số lần sai trong checkCode là đọc rồi ghi, gửi song song từ nhiều IP sẽ lách được.
  await rateLimit(event, 'otp-verify-email', 10, 10 * 60_000, 'Nhập sai nhiều quá, đợi 10 phút rồi gửi lại mã nhé', email)
  await rateLimit(event, 'otp-verify-day', 30, 864e5, 'Nhập sai quá nhiều lần trong ngày, mai thử lại nhé', email) // đoán dần nhiều ngày cũng không đủ lượt
  const r = await checkCode(email, String(body?.code ?? ''))
  if ('left' in r) throw createError({ statusCode: r.left ? 400 : 410, message: r.left ? 'Mã chưa đúng' : 'Mã hết hạn, gửi lại mã mới', data: { left: r.left } })
  return { ticket: r.ticket, exists: !!(await getUser(emailUid(email))) }
})
