import { addDay, ITEM_NAME, randItem, today, weekStart, type Period } from '../../app/utils/reward.ts'
import type { User } from './users.ts'
import { board, getMany, progressOf, shownName, USER_BATCH, type Prefs, type Row } from './runs.ts'
import { kv } from './guard.ts'

const DAY_TTL = 70 * 86400
const dayKey = (d: string) => `lb:${d}`

async function allUsers(): Promise<User[]> {
  const users = (await getMany<User>(await useStorage('data').getKeys('users'), USER_BATCH)).filter(u => u?.uid) as User[]
  const prefs = await getMany<Prefs>(users.map(u => `prefs:${u.uid}`), 50)
  users.forEach((u, k) => { (u as any).short = prefs[k]?.settings?.shortName })
  return users
}

export function periodDays(per: Period, d: string): string[] {
  if (per === 'day') return [d]
  if (per === 'week') return Array.from({ length: 7 }, (_, i) => addDay(weekStart(d), i))
  const out: string[] = []
  for (let x = d.slice(0, 7) + '-01'; x.slice(0, 7) === d.slice(0, 7); x = addDay(x, 1)) out.push(x)
  return out
}

export async function addXp(uid: string, name: string, p: { xpDay: Record<string, number> }, now = Date.now()) {
  if (!kv) return
  const d = today(now), xp = p.xpDay[d] ?? 0
  if (xp <= 0) return
  if ((await kv.zadd(dayKey(d), { gt: true }, { score: xp, member: uid })) === 1) {
    await kv.expire(dayKey(d), DAY_TTL)
    await kv.hset('lb:names', { [uid]: name })
  }
}
export const setRankName = async (uid: string, name: string) => { if (kv && (await kv.hexists('lb:names', uid))) await kv.hset('lb:names', { [uid]: name }) }

let ready = false
async function ensureBoard(): Promise<boolean> {
  if (ready || !kv) return ready
  if (await kv.exists('lb:init')) return (ready = true)
  if ((await kv.set('lb:lock', 1, { nx: true, ex: 60 })) !== 'OK') return false
  const users = await allUsers(), first = addDay(today(Date.now()), -70)
  const names: Record<string, string> = {}
  let pipe = kv.pipeline(), n = 0
  const days = new Set<string>()
  for (const u of users) {
    const p = progressOf(u)
    for (const [day, xp] of Object.entries(p.xpDay)) {
      if (day < first || !(xp > 0)) continue
      pipe.zadd(dayKey(day), { gt: true }, { score: xp, member: u.uid }); days.add(day); names[u.uid] = shownName(u.name, (u as any).short)
      if (++n % 500 === 0) { await pipe.exec(); pipe = kv.pipeline() }
    }
  }
  for (const day of days) pipe.expire(dayKey(day), DAY_TTL)
  if (Object.keys(names).length) pipe.hset('lb:names', names)
  pipe.set('lb:init', Date.now())
  await pipe.exec()
  return (ready = true)
}

async function scores(per: Period, d: string): Promise<Map<string, number>> {
  const keys = periodDays(per, d).map(dayKey)
  const raw = (keys.length === 1 ? await kv!.zrange(keys[0]!, 0, -1, { withScores: true }) : await kv!.zunion(keys.length, keys, { withScores: true })) as unknown[]
  const m = new Map<string, number>()
  for (let i = 0; i < raw.length; i += 2) m.set(String(raw[i]), Number(raw[i + 1]))
  return m
}
export async function rankRows(per: Period, d: string): Promise<Row[]> {
  if (!(await ensureBoard())) return board(await allUsers(), per, d)
  const m = await scores(per, d), ids = [...m.keys()]
  const names = ids.length ? ((await kv!.hmget<Record<string, string>>('lb:names', ...ids)) ?? {}) : {}
  return ids.map(uid => ({ uid, name: String(names[uid] ?? ''), xp: m.get(uid)! })).filter(r => r.xp > 0)
    .sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name, 'vi'))
}

const cache = new Map<string, { t: number; rows: Row[] }>()
async function cachedRows(per: Period, d: string) {
  const k = per + d, c = cache.get(k)
  if (c && Date.now() - c.t < 30_000) return c.rows
  const r = await rankRows(per, d)
  cache.set(k, { t: Date.now(), rows: r })
  return r
}

export async function rankOf(per: Period, me?: (User & { short?: unknown }) | null) {
  const d = today(Date.now()), uid = me?.uid
  const all = (await cachedRows(per, d)).filter(r => r.uid !== uid)
  const mine = me ? board([me], per, d)[0] : undefined
  const list = mine ? [...all, mine].sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name, 'vi')) : all
  const i = uid ? list.findIndex(r => r.uid === uid) : -1
  return { top: list.slice(0, 50).map(({ name, xp, uid: id }) => ({ name, xp, me: id === uid })), me: i >= 0 ? { rank: i + 1, xp: list[i]!.xp, name: list[i]!.name } : null, players: (await siteStats()).players }
}

let checkedDay = ''
export async function payRanks(now: number) {
  const d = today(now), st = useStorage('data')
  if (checkedDay === d) return
  const ddmm = (x: string) => `${x.slice(8, 10)}/${x.slice(5, 7)}`
  const periods: [Period, string, string, string][] = []
  for (let k = 0; k < 4; k++) { const ref = addDay(weekStart(d), -1 - 7 * k); periods.push(['week', ref, `w${weekStart(ref)}`, `tuần ${ddmm(weekStart(ref))}`]) }
  for (let k = 0, m = d; k < 2; k++) { const ref = addDay(m.slice(0, 7) + '-01', -1); m = ref; periods.push(['month', ref, `m${ref.slice(0, 7)}`, `tháng ${ref.slice(5, 7)}/${ref.slice(0, 4)}`]) }
  const paid = await getMany<number>(periods.map(([, , key]) => `rankpaid:${key}`))
  for (const [j, [per, ref, key, label]] of periods.entries()) {
    if (paid[j]) continue
    const top = (await rankRows(per, ref)).slice(0, 3)
    for (const [i, r] of top.entries()) {
      const u = await getUser(r.uid)
      if (!u) continue
      const p = progressOf(u)
      if (p.paid.includes(key)) continue
      const it = randItem(Math.random())
      p.inv[it]++
      p.paid.push(key)
      p.notes = [...p.notes, { t: now, text: `Hạng ${i + 1} bảng ${label}: tặng 1 ${ITEM_NAME[it]}` }].slice(-20)
      u.progress = p
      await saveUser(u)
    }
    await st.setItem(`rankpaid:${key}`, now)
  }
  checkedDay = d
}
