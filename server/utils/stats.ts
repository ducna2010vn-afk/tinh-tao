import { kv as redis } from './guard'

const KEY = 'stat:visitors'
export async function addVisitor() {
  if (redis) return void (await redis.incr(KEY))
  const st = useStorage('data')
  await st.setItem(KEY, Number(await st.getItem(KEY) ?? 0) + 1)
  cache = undefined
}

const PLAYERS = 'stat:players', INIT = 'stat:players:init'
let seeded = false
let cache: { t: number; v: { players: number; visitors: number } } | undefined

export async function addPlayer(uid: string) {
  if (redis) await redis.sadd(PLAYERS, uid)
  cache = undefined
}

async function countPlayers() {
  const st = useStorage('data')
  if (!redis) return (await st.getKeys('users')).length
  if (!seeded && !(await redis.exists(INIT))) {
    const uids = (await st.getKeys('users')).map(k => k.slice('users:'.length))
    if (uids.length) await redis.sadd(PLAYERS, uids[0]!, ...uids.slice(1))
    await redis.set(INIT, 1)
  }
  seeded = true
  return redis.scard(PLAYERS)
}

export async function siteStats() {
  if (cache && Date.now() - cache.t < 20_000) return cache.v
  const [players, seen] = await Promise.all([countPlayers(), useStorage('data').getItem(KEY)])
  const v = { players, visitors: Math.max(players, Number(seen) || 0) }
  cache = { t: Date.now(), v }
  return v
}
