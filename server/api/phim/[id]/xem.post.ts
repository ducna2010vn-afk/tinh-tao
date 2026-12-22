import { FILMS } from '../../../../app/data/phim/index.ts'
import { featuresFor } from '../../../utils/features.ts'
import { inResearch } from '../../../utils/pretest.ts'
import { progressOf } from '../../../utils/runs.ts'
import { getUser, saveUser } from '../../../utils/users.ts'
import { kv as redis } from '../../../utils/guard.ts'

const day = (t = Date.now()) => new Date(t + 7 * 3600e3).toISOString().slice(0, 10)
export default defineEventHandler(async event => {
  localLimit(event, 'phim-xem', 30, 60_000)
  const id = getRouterParam(event, 'id') ?? ''
  const film = Object.hasOwn(FILMS, id) ? FILMS[id] : undefined
  if (!film) throw createError({ statusCode: 404, statusMessage: 'Không có phim này' })
  const b = (await readBody(event).catch(() => null)) ?? {}
  const pct = Math.max(0, Math.min(100, Math.round(Number(b.pct) || 0)))
  const bo = b.bo == null ? null : Math.max(0, Math.min(600, Math.round(Number(b.bo) || 0)))
  const acc = await sessionAccount(event)
  const f = featuresFor(acc?.ts ?? null)
  if (!f.phim || (film.chapter >= 7 && !f.nhi) || !redis) return { ok: true }
  const part = bo != null ? 'bo' : pct >= 100 ? 'xong' : 'mo'
  await redis.hincrby('stat:phim', `${id}:${part}`, 1)
  const seen = bo != null ? Math.max(1, pct) : pct
  if (acc && (progressOf(acc.u).seen?.[id] ?? -1) < seen) {
    const u = (await getUser(acc.u.uid)) ?? acc.u
    const p = progressOf(u)
    p.seen = { ...p.seen, [id]: Math.max(p.seen?.[id] ?? 0, seen) }
    u.progress = p
    await saveUser(u)
  }
  const g = b.guest && typeof b.guest === 'object' ? b.guest : null
  const profile = acc ? acc.prefs.profile : g ? { age: String(g.age ?? ''), consent: g.consent === true } : undefined
  if (inResearch(profile)) {
    const who = acc ? acc.u.uid : typeof g?.player === 'string' && /^p_[\w-]{4,40}$/.test(g.player) ? g.player : null
    if (who) { const k = `evphim:${day()}`; await redis.rpush(k, JSON.stringify({ t: Date.now(), who, id, pct, bo })); await redis.expire(k, 400 * 86400) }
  }
  return { ok: true }
})
