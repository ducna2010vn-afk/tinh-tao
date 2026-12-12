import { Redis } from '@upstash/redis'
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
const redis = url && token ? new Redis({ url, token }) : null
export { redis as kv }
const buckets = new Map<string, [number, number][]>()

export const clientIp = (event: any) => getRequestIP(event, { xForwardedFor: !!useRuntimeConfig().trustProxy }) ?? 'local'

export function localLimit(event: any, name: string, max: number, windowMs: number, msg = 'Bạn thao tác nhanh quá, đợi một chút nhé', by = clientIp(event), cost = 1) {
  const key = `${name}|${by}`, now = Date.now()
  const list = (buckets.get(key) ?? []).filter(([t]) => now - t < windowMs)
  if (list.reduce((a, [, c]) => a + c, 0) + cost > max) throw createError({ statusCode: 429, message: msg })
  list.push([now, cost]); buckets.set(key, list)
  if (buckets.size > 20_000) for (const [k, v] of buckets) if (!v.length || now - v.at(-1)![0] > 864e5) buckets.delete(k)
}

export async function rateLimit(event: any, name: string, max: number, windowMs: number, msg = 'Bạn thao tác nhanh quá, đợi một chút nhé', by = clientIp(event), cost = 1) {
  localLimit(event, name, max, windowMs, msg, by, cost)
  if (!redis) return
  const k = `rl:${name}|${by}:${Math.floor(Date.now() / windowMs)}`
  const n = await redis.incrby(k, cost)
  if (n === cost) await redis.pexpire(k, windowMs)
  if (n > max) throw createError({ statusCode: 429, message: msg })
}
