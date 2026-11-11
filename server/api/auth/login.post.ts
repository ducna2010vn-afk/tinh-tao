// Đăng nhập bằng email + mật khẩu. Sai 5 lần thì khóa theo IP + email trong 5 phút.
import { emailUid, normalizeEmail } from '../../utils/otp'
import { getUser, publicUser, userSession, verifyPassword } from '../../utils/users'
const fails = new Map<string, { n: number; until: number }>()
export default defineEventHandler(async event => {
  rateLimit(event, 'login', 30, 10 * 60_000) // thêm chặn theo IP, ngoài khóa theo email
  const { ident, password } = await readBody(event).catch(() => null) ?? {}
  const email = normalizeEmail(ident) ?? ''
  const key = `${clientIp(event)}|${email}`, f = fails.get(key)
  if (f && f.n >= 5 && Date.now() < f.until) throw createError({ statusCode: 429, statusMessage: 'Sai quá nhiều lần, thử lại sau 5 phút' })
  const pw = String(password ?? '')
  // sai định dạng thì từ chối ngay, không tốn công băm scrypt
  const user = email && pw.length <= 128 ? await getUser(emailUid(email)) : null
  if (!user || !(await verifyPassword(pw, user.pass ?? ''))) {
    fails.set(key, { n: (f && Date.now() < f.until ? f.n : 0) + 1, until: Date.now() + 5 * 60_000 })
    if (fails.size > 20_000) fails.clear()
    throw createError({ statusCode: 401, statusMessage: 'Sai email hoặc mật khẩu' })
  }
  fails.delete(key)
  await (await userSession(event)).update({ uid: user.uid })
  return { user: publicUser(user) }
})
