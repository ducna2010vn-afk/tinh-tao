import { timingSafeEqual } from 'node:crypto'
// Đăng nhập admin bằng mật khẩu trong biến môi trường NUXT_ADMIN_PASSWORD. Sai 5 lần thì khóa IP đó 5 phút.
const fails = new Map<string, { n: number; until: number }>()
export default defineEventHandler(async event => {
  const { adminPassword } = useRuntimeConfig()
  if (!adminPassword) throw createError({ statusCode: 503, statusMessage: 'Chưa đặt NUXT_ADMIN_PASSWORD trên máy chủ' })
  const ip = getRequestIP(event) ?? 'local', f = fails.get(ip)
  if (f && f.n >= 5 && Date.now() < f.until) throw createError({ statusCode: 429, statusMessage: 'Sai quá nhiều lần, thử lại sau 5 phút' })
  const { password } = await readBody(event) ?? {}
  const a = Buffer.from(String(password ?? '')), b = Buffer.from(adminPassword)
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    fails.set(ip, { n: (f && Date.now() < f.until ? f.n : 0) + 1, until: Date.now() + 5 * 60_000 })
    throw createError({ statusCode: 401, statusMessage: 'Sai mật khẩu' })
  }
  fails.delete(ip)
  await (await adminSession(event)).update({ admin: true })
  return { ok: true }
})
