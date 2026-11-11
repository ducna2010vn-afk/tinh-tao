import { createHash, timingSafeEqual } from 'node:crypto'
// Đăng nhập admin bằng mật khẩu trong biến môi trường NUXT_ADMIN_PASSWORD. Sai 5 lần thì khóa IP đó 5 phút.
const fails = new Map<string, { n: number; until: number }>()
export default defineEventHandler(async event => {
  const { adminPassword } = useRuntimeConfig()
  if (!adminPassword) throw createError({ statusCode: 503, statusMessage: 'Chưa đặt NUXT_ADMIN_PASSWORD trên máy chủ' })
  // mật khẩu ngắn (như "admin") chỉ dùng khi chạy thử trên máy; môi trường thật bắt buộc từ 12 ký tự
  if (!import.meta.dev && adminPassword.length < 12) throw createError({ statusCode: 503, statusMessage: 'Mật khẩu quản trị quá yếu: đặt NUXT_ADMIN_PASSWORD từ 12 ký tự' })
  const ip = clientIp(event), f = fails.get(ip)
  if (f && f.n >= 5 && Date.now() < f.until) throw createError({ statusCode: 429, statusMessage: 'Sai quá nhiều lần, thử lại sau 5 phút' })
  const { password } = await readBody(event) ?? {}
  // so sánh băm SHA-256 (cùng độ dài) để thời gian so sánh không lộ độ dài mật khẩu
  const sha = (v: string) => createHash('sha256').update(v).digest()
  if (!timingSafeEqual(sha(String(password ?? '').slice(0, 256)), sha(adminPassword))) {
    fails.set(ip, { n: (f && Date.now() < f.until ? f.n : 0) + 1, until: Date.now() + 5 * 60_000 })
    throw createError({ statusCode: 401, statusMessage: 'Sai mật khẩu' })
  }
  fails.delete(ip)
  await (await adminSession(event)).update({ admin: true })
  return { ok: true }
})
