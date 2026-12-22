import { createHash, randomBytes, scrypt as nodeScrypt, timingSafeEqual } from 'node:crypto'
import { ensureCourse, getMany, progressOf, USER_BATCH, type Prefs } from './runs.ts'
import { statusOf, testKeys } from './pretest.ts'
import { inExperiment } from './pirate-guard.ts'
import { featuresFor } from './features.ts'
import { fnv } from '../../app/utils/hash.ts'
import { kv } from './guard.ts'
export type User = { uid: string; email?: string; login?: string; name: string; pass?: string; created: number; progress?: Record<string, unknown>; progressAt?: number; sv?: number }
const scrypt = (salt: Buffer, pw: string) => new Promise<Buffer>((ok, fail) => nodeScrypt(pw, salt, 64, (e, h) => e ? fail(e) : ok(h)))
export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16)
  return `scrypt$${salt.toString('hex')}$${(await scrypt(salt, pw)).toString('hex')}`
}
export const DUMMY_HASH = `scrypt$${'0'.repeat(32)}$${'0'.repeat(128)}`
export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [scheme, saltHex, hashHex] = stored.split('$')
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false
  const salt = Buffer.from(saltHex, 'hex'), want = Buffer.from(hashHex, 'hex')
  if (want.length !== 64) return false
  const got = await scrypt(salt, pw).catch(() => null)
  return !!got && timingSafeEqual(got, want)
}
export const userSession = (event: any) => useSession<{ uid?: string; v?: number }>(event, { password: useRuntimeConfig().sessionPassword, name: 'tt-user', maxAge: 60 * 60 * 24 * 90, cookie: { httpOnly: true, sameSite: 'lax', secure: !import.meta.dev, path: '/' } })
export async function getUser(uid: string): Promise<User | null> {
  return useStorage('data').getItem<User>(`users:${uid}`)
}
export async function saveUser(u: User) {
  await useStorage('data').setItem(`users:${u.uid}`, u)
}
export const publicUser = (u: User) => ({ uid: u.uid, email: u.email ?? '', name: u.name })
export async function sessionUser(event: any): Promise<User | null> {
  const s = await userSession(event)
  const u = s.data.uid ? await getUser(s.data.uid) : null
  return u && (s.data.v ?? 0) === (u.sv ?? 0) ? u : null
}
export async function requireUser(event: any): Promise<User> {
  const u = await sessionUser(event)
  if (!u) throw createError({ statusCode: 401, message: 'Chưa đăng nhập' })
  return u
}

export async function sessionUid(event: any): Promise<string | undefined> {
  return (await userSession(event)).data.uid
}

export type Account = { u: User; prefs: Prefs; ts: ReturnType<typeof statusOf>; extra: unknown[] }
export async function loadAccount(uid: string, extra: string[] = []): Promise<Account | null> {
  const [u, prefs, pre, mid, post, ...rest] = (await useStorage('data').getItems([`users:${uid}`, `prefs:${uid}`, ...testKeys(uid), ...extra])).map(r => r.value as any)
  if (!u?.uid) return null
  return { u, prefs: prefs ?? {}, ts: statusOf(prefs ?? {}, pre, mid, post), extra: rest }
}
export async function sessionAccount(event: any, extra: string[] = []): Promise<Account | null> {
  const s = await userSession(event)
  const a = s.data.uid ? await loadAccount(s.data.uid, extra) : null
  return a && (s.data.v ?? 0) === (a.u.sv ?? 0) ? a : null
}
export async function accountPayload(a: Account) {
  const p = progressOf(a.u)
  if (ensureCourse(p, inExperiment(a.ts) ? 1 : 2)) { a.u.progress = p; await saveUser(a.u) }
  return { user: publicUser(a.u), progress: { ...p, ...a.prefs }, pretest: a.ts, features: featuresFor(a.ts) }
}

export const loginKey = (name: string) => name.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()
export const validName = (name: string) => /^[a-z0-9._]{3,20}$/.test(loginKey(name))
export const nameUid = (key: string) => 'n_' + createHash('sha256').update('n:' + key).digest('hex').slice(0, 20)
export const uidByName = (key: string) => useStorage('data').getItem<string>(`uname:${key}`)
export async function claimName(key: string, uid: string): Promise<boolean> {
  if (kv) return (await kv.set(`uname:${key}`, uid, { nx: true })) === 'OK'
  const st = useStorage('data')
  if (await st.hasItem(`uname:${key}`)) return false
  await st.setItem(`uname:${key}`, uid)
  return true
}

let nameIndexReady = false
export async function ensureNameIndex(): Promise<boolean> {
  if (nameIndexReady) return true
  const st = useStorage('data')
  if (await st.hasItem('uname:init')) return (nameIndexReady = true)
  if (kv && (await kv.set('uname:lock', 1, { nx: true, ex: 60 })) !== 'OK') return false
  const users = (await getMany<User>(await st.getKeys('users'), USER_BATCH)).filter(u => u?.uid && !u.login) as User[]
  const owners = new Map<string, string[]>()
  for (const u of users) { const k = loginKey(u.name ?? ''); if (k) owners.set(k, [...(owners.get(k) ?? []), u.uid]) }
  for (const [k, ids] of owners) await st.setItem(`uname:${k}`, ids.length === 1 ? ids[0]! : '!')
  await st.setItem('uname:init', Date.now())
  return (nameIndexReady = true)
}

export async function progressDigest(limit = 200) {
  const users = (await getMany<User>(await useStorage('data').getKeys('users'), USER_BATCH)).filter(u => u?.uid) as User[]
  return users.map(u => {
    const p = progressOf(u)
    return { uid: u.uid, h: fnv(JSON.stringify(p)), done: Object.keys(p.done).length, xp: p.xp, badges: p.badges.length, streak: p.streak, lastDay: p.lastDay ?? '' }
  }).sort((a, b) => b.lastDay.localeCompare(a.lastDay)).slice(0, limit)
}
