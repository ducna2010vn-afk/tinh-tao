// Gửi mã xác minh tới email. Luôn trả như nhau dù email đã có tài khoản hay chưa.
import { emailUid, issueCode, normalizeEmail, sendCode } from '../../utils/otp'
import { getUser } from '../../utils/users'
export default defineEventHandler(async event => {
  await rateLimit(event, 'otp-send', 100, 3600_000, 'Bạn gửi nhiều quá, thử lại sau ít phút')
  // Trần chung cả trang: không ai dùng trang để gửi thư hàng loạt tới email người khác hay đốt hết hạn mức Resend.
  await rateLimit(event, 'otp-send-day', 150, 864e5, 'Hôm nay máy này đã gửi nhiều mã rồi, mai thử lại nhé') // một IP không ăn hết trần chung
  await rateLimit(event, 'otp-send-all', 500, 864e5, 'Hôm nay đã gửi quá nhiều mã, thử lại vào ngày mai', 'all')
  const email = normalizeEmail((await readBody(event).catch(() => null))?.ident)
  if (!email) throw createError({ statusCode: 400, message: 'Email chưa đúng' })
  const r = await issueCode(email)
  if ('wait' in r) return { resendIn: r.wait }
  // màn hình trả như nhau; chỉ nội dung thư (tới đúng chủ email) mới khác giữa tạo tài khoản và đặt lại mật khẩu
  if (!(await sendCode(email, r.code, !!(await getUser(emailUid(email)))))) throw createError({ statusCode: 502, message: 'Chưa gửi được mã, thử lại sau' })
  return { resendIn: 60 }
})
