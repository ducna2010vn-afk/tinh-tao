// Dùng vé đã xác minh: tạo tài khoản mới, hoặc đặt lại mật khẩu nếu email đã có tài khoản. Xong thì mở phiên.
import { emailUid, takeTicket } from '../../utils/otp'
import { getUser, hashPassword, publicUser, saveUser, userSession } from '../../utils/users'
export default defineEventHandler(async event => {
  rateLimit(event, 'otp-complete', 20, 10 * 60_000)
  const body = await readBody(event).catch(() => null)
  const pw = String(body?.password ?? '')
  if (pw.length < 8 || pw.length > 128) throw createError({ statusCode: 400, statusMessage: 'Mật khẩu cần ít nhất 8 ký tự' })
  const email = await takeTicket(body?.ticket)
  if (!email) throw createError({ statusCode: 410, statusMessage: 'Phiên xác minh đã hết hạn' })
  const uid = emailUid(email), old = await getUser(uid)
  const name = String(body?.name ?? '').trim().slice(0, 40) || old?.name || email.split('@')[0]!
  const user = old ? { ...old, pass: await hashPassword(pw) } : { uid, provider: 'email' as const, email, name, pass: await hashPassword(pw), created: Date.now() }
  await saveUser(user)
  await (await userSession(event)).update({ uid })
  return { user: publicUser(user) }
})
