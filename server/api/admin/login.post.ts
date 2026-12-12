import { createHash, timingSafeEqual } from 'node:crypto'
export default defineEventHandler(async event => {
  const { adminPassword } = useRuntimeConfig()
  if (!adminPassword) throw createError({ statusCode: 503, message: 'Chưa đặt NUXT_ADMIN_PASSWORD trên máy chủ' })
  if (!import.meta.dev && adminPassword.length < 10) throw createError({ statusCode: 503, message: 'Mật khẩu quản trị quá yếu: đặt NUXT_ADMIN_PASSWORD từ 10 ký tự' })
  await rateLimit(event, 'admin-login', 5, 5 * 60_000, 'Sai quá nhiều lần, thử lại sau 5 phút')
  const { password } = await readBody(event) ?? {}
  const sha = (v: string) => createHash('sha256').update(v).digest()
  if (!timingSafeEqual(sha(String(password ?? '').slice(0, 256)), sha(adminPassword))) throw createError({ statusCode: 401, message: 'Sai mật khẩu' })
  await (await adminSession(event)).update({ admin: true })
  return { ok: true }
})
