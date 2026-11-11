// Đăng nhập tài khoản local. Sai 5 lần thì khóa theo IP + tên đăng nhập trong 5 phút.
import { getUser, publicUser, userSession, verifyPassword } from '../../utils/users'
const fails = new Map<string, { n: number; until: number }>()
export default defineEventHandler(async event => {
  rateLimit(event, 'login', 30, 10 * 60_000) // thêm chặn theo IP, ngoài khóa theo tên đăng nhập
  const ip = clientIp(event)
  const { username, password } = await readBody(event) ?? {}
  const u = String(username ?? '').trim().toLowerCase()
  const key = `${ip}|${u}`, f = fails.get(key)
  if (f && f.n >= 5 && Date.now() < f.until) throw createError({ statusCode: 429, statusMessage: 'Sai quá nhiều lần, thử lại sau 5 phút' })
  const pw = String(password ?? '')
  // tên/mật khẩu sai định dạng thì từ chối ngay, không tốn công băm scrypt
  const user = u.length <= 24 && pw.length <= 128 ? await getUser(`u_${u}`) : null
  if (!user || user.provider !== 'local' || !(await verifyPassword(pw, user.pass ?? ''))) {
    fails.set(key, { n: (f && Date.now() < f.until ? f.n : 0) + 1, until: Date.now() + 5 * 60_000 })
    throw createError({ statusCode: 401, statusMessage: 'Sai tên đăng nhập hoặc mật khẩu' })
  }
  fails.delete(key)
  await (await userSession(event)).update({ uid: user.uid })
  return { user: publicUser(user) }
})
