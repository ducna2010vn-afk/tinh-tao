// Đăng nhập bằng email + mật khẩu. Mỗi IP: 150 lần/10 phút (cả lớp chung một Wi-Fi); mỗi cặp IP + email: 5 lần/5 phút.
import { emailUid, normalizeEmail } from '../../utils/otp'
import { getUser, publicUser, userSession, verifyPassword } from '../../utils/users'
export default defineEventHandler(async event => {
  await rateLimit(event, 'login', 150, 10 * 60_000)
  const { ident, password } = await readBody(event).catch(() => null) ?? {}
  const email = normalizeEmail(ident) ?? ''
  // Khóa theo IP + email (không chỉ email) để người khác không khóa được tài khoản của bạn bằng cách cố tình nhập sai.
  await rateLimit(event, 'login|' + email, 5, 5 * 60_000, 'Sai quá nhiều lần, thử lại sau 5 phút')
  const pw = String(password ?? '')
  // sai định dạng thì từ chối ngay, không tốn công băm scrypt
  const user = email && pw.length <= 128 ? await getUser(emailUid(email)) : null
  if (!user || !(await verifyPassword(pw, user.pass ?? ''))) throw createError({ statusCode: 401, message: 'Sai email hoặc mật khẩu' })
  await (await userSession(event)).update({ uid: user.uid })
  return { user: publicUser(user) }
})
