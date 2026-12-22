import { gtx } from '../utils/gtx.ts'
import { featuresFor } from '../utils/features.ts'

const cache = new Map<string, string>()
const flying = new Map<string, Promise<string | null>>()
const MAX = 8000
// Giới hạn chung với app/composables/useT.ts (LINE, LOT): câu quá dài trả null, không bị lọc bỏ làm lệch chỉ số
const LINE = 1000, LOT = 6000
const SLOW = 'Dịch máy đang quá tải, thử lại sau'

export default defineEventHandler(async event => {
  localLimit(event, 'dich', 30, 60_000)
  const acc = await sessionAccount(event)
  if (!featuresFor(acc?.ts ?? null).en) throw createError({ statusCode: 403, statusMessage: 'Chưa mở' })
  const b = await readBody(event).catch(() => null)
  let room = LOT
  const q: (string | null)[] = (Array.isArray(b?.q) ? b.q : []).slice(0, 40).map((s: unknown) => {
    if (typeof s !== 'string' || !s.trim() || s.length > LINE || s.length > room) return null
    room -= s.length
    return s
  })
  const miss = [...new Set(q.filter((s): s is string => !!s && !cache.has(s) && !flying.has(s)))]
  if (miss.length) {
    const cost = miss.reduce((n, s) => n + s.length, 0)
    // trần ký tự gửi sang Google: theo IP mỗi ngày và chung cả máy chủ, để một người không làm Google chặn IP
    await rateLimit(event, 'dich-ip', 150_000, 864e5, SLOW, clientIp(event), cost)
    await rateLimit(event, 'dich-all', 3_000_000, 864e5, SLOW, 'all', cost)
    const lot = gtx(miss).catch(() => [] as (string | null)[])
    miss.forEach((s, i) => flying.set(s, lot.then(got => {
      flying.delete(s)
      const v = got[i] ?? null
      if (v) cache.set(s, v)
      return v
    })))
  }
  const t = await Promise.all(q.map(s => (s == null ? null : cache.get(s) ?? flying.get(s) ?? null)))
  while (cache.size > MAX) cache.delete(cache.keys().next().value!)
  return { t }
})
