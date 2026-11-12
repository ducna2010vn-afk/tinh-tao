import { createHash, timingSafeEqual } from 'node:crypto'
// Đăng nhập admin bằng mật khẩu trong biến môi trường NUXT_ADMIN_PASSWORD. Mỗi IP thử tối đa 5 lần/5 phút.
export default defineEventHandler(async event => {
  const { adminPassword } = useRuntimeConfig()
  if (!adminPassword) throw createError({ statusCode: 503, statusMessage: 'Chưa đặt NUXT_ADMIN_PASSWORD trên máy chủ' })
  // mật khẩu ngắn (như "admin") chỉ dùng khi chạy thử trên máy; môi trường thật bắt buộc từ 12 ký tự
  if (!import.meta.dev && adminPassword.length < 12) throw createError({ statusCode: 503, statusMessage: 'Mật khẩu quản trị quá yếu: đặt NUXT_ADMIN_PASSWORD từ 12 ký tự' })
  await rateLimit(event, 'admin-login', 5, 5 * 60_000, 'Sai quá nhiều lần, thử lại sau 5 phút')
  const { password } = await readBody(event) ?? {}
  // so sánh băm SHA-256 (cùng độ dài) để thời gian so sánh không lộ độ dài mật khẩu
  const sha = (v: string) => createHash('sha256').update(v).digest()
  if (!timingSafeEqual(sha(String(password ?? '').slice(0, 256)), sha(adminPassword))) throw createError({ statusCode: 401, statusMessage: 'Sai mật khẩu' })
  await (await adminSession(event)).update({ admin: true })
  return { ok: true }
})
