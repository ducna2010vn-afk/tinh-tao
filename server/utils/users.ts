// Tài khoản người chơi: lưu trong kho "data", mật khẩu băm scrypt, phiên 90 ngày.
import { randomBytes, scrypt as nodeScrypt, timingSafeEqual } from 'node:crypto'
export type User = { uid: string; provider: 'local' | 'google'; username?: string; email?: string; name: string; pass?: string; created: number; progress?: Record<string, unknown>; progressAt?: number }
const scrypt = (salt: Buffer, pw: string) => new Promise<Buffer>((ok, fail) => nodeScrypt(pw, salt, 64, (e, h) => e ? fail(e) : ok(h)))
export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16)
  return `scrypt$${salt.toString('hex')}$${(await scrypt(salt, pw)).toString('hex')}`
}
export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [scheme, saltHex, hashHex] = stored.split('$')
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false
  const salt = Buffer.from(saltHex, 'hex'), want = Buffer.from(hashHex, 'hex')
  if (want.length !== 64) return false
  const got = await scrypt(salt, pw).catch(() => null)
  return !!got && timingSafeEqual(got, want)
}
export const userSession = (event: any) => useSession<{ uid?: string }>(event, { password: useRuntimeConfig().sessionPassword, name: 'tt-user', maxAge: 60 * 60 * 24 * 90, cookie: { httpOnly: true, sameSite: 'lax', secure: !import.meta.dev, path: '/' } })
export async function getUser(uid: string): Promise<User | null> {
  return useStorage('data').getItem<User>(`users:${uid}`)
}
export async function saveUser(u: User) {
  await useStorage('data').setItem(`users:${u.uid}`, u)
}
export const publicUser = (u: User) => ({ uid: u.uid, provider: u.provider, username: u.username, email: u.email, name: u.name })
export async function requireUser(event: any): Promise<User> {
  const s = await userSession(event)
  const u = s.data.uid ? await getUser(s.data.uid) : null
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Chưa đăng nhập' })
  return u
}
