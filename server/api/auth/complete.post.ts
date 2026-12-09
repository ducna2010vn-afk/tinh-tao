// Dùng vé đã xác minh: tạo tài khoản mới, hoặc đặt lại mật khẩu nếu email đã có tài khoản. Xong thì mở phiên.
import { emailUid, takeTicket } from '../../utils/otp'
import { addPlayer } from '../../utils/stats'
import { getUser, hashPassword, publicUser, saveUser, userSession, type User } from '../../utils/users'
export default defineEventHandler(async event => {
  await rateLimit(event, 'otp-complete', 100, 10 * 60_000)
  const body = await readBody(event).catch(() => null)
  const pw = String(body?.password ?? '')
  if (pw.length < 8 || pw.length > 128) throw createError({ statusCode: 400, message: 'Mật khẩu cần ít nhất 8 ký tự' })
  const email = await takeTicket(body?.ticket)
  if (!email) throw createError({ statusCode: 410, message: 'Phiên xác minh đã hết hạn' })
  const uid = emailUid(email), old = await getUser(uid)
  const name = String(body?.name ?? '').trim().slice(0, 40) || old?.name || email.split('@')[0]!
  // Đặt lại mật khẩu thì tăng sv: mọi phiên cũ (kể cả của kẻ đã chiếm tài khoản) bị đăng xuất.
  const user: User = old ? { ...old, pass: await hashPassword(pw), sv: (old.sv ?? 0) + 1 } : { uid, email, name, pass: await hashPassword(pw), created: Date.now() }
  await saveUser(user)
  if (!old) await addPlayer(uid)
  await (await userSession(event)).update({ uid, v: user.sv ?? 0 })
  return { user: publicUser(user) }
})
