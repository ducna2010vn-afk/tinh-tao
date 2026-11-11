// Đăng nhập Google bằng ID token: đối chiếu với Google, tự tạo tài khoản nếu mới.
import { getUser, publicUser, saveUser, userSession } from '../../utils/users'
export default defineEventHandler(async event => {
  const clientId = useRuntimeConfig().public.googleClientId
  rateLimit(event, 'google', 30, 10 * 60_000)
  if (!clientId) throw createError({ statusCode: 503, statusMessage: 'Chưa cấu hình đăng nhập Google' })
  const { credential } = await readBody(event) ?? {}
  const token = String(credential ?? '')
  if (!token || token.length > 4096) throw createError({ statusCode: 400, statusMessage: 'Thiếu thông tin đăng nhập Google' })
  const info: any = await $fetch('https://oauth2.googleapis.com/tokeninfo', { query: { id_token: token } }).catch(() => null)
  const ok = info && info.aud === clientId
    && ['accounts.google.com', 'https://accounts.google.com'].includes(info.iss)
    && Number(info.exp) * 1000 > Date.now()
    && (info.email_verified === true || info.email_verified === 'true')
    && typeof info.sub === 'string'
  if (!ok) throw createError({ statusCode: 401, statusMessage: 'Không xác minh được tài khoản Google' })
  const uid = `g_${info.sub}`
  let user = await getUser(uid)
  if (!user) {
    user = { uid, provider: 'google', email: info.email, name: String(info.name || info.email).slice(0, 40), created: Date.now() }
    await saveUser(user)
  }
  await (await userSession(event)).update({ uid })
  return { user: publicUser(user) }
})
