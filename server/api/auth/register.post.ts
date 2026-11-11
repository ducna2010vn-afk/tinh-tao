// Đăng ký tài khoản local: tên đăng nhập 3–24 ký tự, mật khẩu tối thiểu 6 ký tự.
import { getUser, hashPassword, publicUser, saveUser, userSession } from '../../utils/users'
export default defineEventHandler(async event => {
  rateLimit(event, 'register', 10, 60 * 60_000, 'Tạo quá nhiều tài khoản, thử lại sau nhé') // chặn tạo tài khoản hàng loạt
  const { username, password, name } = await readBody(event) ?? {}
  const u = String(username ?? '').trim().toLowerCase()
  if (!/^[a-z0-9_.]{3,24}$/.test(u)) throw createError({ statusCode: 400, statusMessage: 'Tên đăng nhập 3–24 ký tự: chữ thường, số, dấu chấm, gạch dưới' })
  const pw = String(password ?? '')
  if (pw.length < 6 || pw.length > 128) throw createError({ statusCode: 400, statusMessage: 'Mật khẩu từ 6 ký tự' })
  const n = String(name ?? '').trim().slice(0, 40) || u
  const uid = `u_${u}`
  if (await getUser(uid)) throw createError({ statusCode: 409, statusMessage: 'Tên đăng nhập đã có người dùng' })
  const user = { uid, provider: 'local' as const, username: u, name: n, pass: await hashPassword(pw), created: Date.now() }
  await saveUser(user)
  await (await userSession(event)).update({ uid })
  return { user: publicUser(user) }
})
