const str = (v: unknown, max: number) => typeof v === 'string' ? v.slice(0, max) : undefined
const int = (v: unknown, max = 1e9) => Number.isFinite(v) ? Math.max(-max, Math.min(Math.round(v as number), max)) : undefined
const bool = (v: unknown) => typeof v === 'boolean' ? v : undefined

export function cleanEvents(body: any, uid?: string) {
  if (!body || typeof body.player !== 'string' || !/^p_[a-z0-9]{4,12}$/.test(body.player) || !AGES.includes(body.age) || !Array.isArray(body.events) || body.events.length > 200)
    throw createError({ statusCode: 400, message: 'Dữ liệu không hợp lệ' })
  if (body.age === '<13') throw createError({ statusCode: 403, message: 'Không thu dữ liệu của người dưới 12 tuổi' })
  const recv = new Date().toISOString()
  const ctx = body.ctx && typeof body.ctx === 'object' ? body.ctx : {}
  const size = ['md', 'lg', 'xl'].includes(ctx.size) ? ctx.size : undefined
  return body.events.filter((e: any) => e && typeof e === 'object').map((e: any) => {
    const detail = JSON.stringify(e.detail ?? null)
    return {
      recv, uid, player: body.player, age: body.age, t: str(e.t, 30), type: str(e.type, 20), mode: str(e.mode, 20), lesson: str(e.lesson, 10), item: str(e.item, 40), kind: str(e.kind, 12),
      scam: bool(e.scam), cat: str(e.cat, 60), channel: str(e.channel, 20),
      chapter: Number.isInteger(e.chapter) ? e.chapter : undefined, diff: Number.isInteger(e.diff) ? e.diff : undefined,
      correct: bool(e.correct), rtMs: int(e.rtMs, 3_600_000),
      attempt: int(e.attempt, 99), trial: int(e.trial, 9999), hearts: int(e.hearts, 99), combo: int(e.combo, 9999),
      timeout: bool(e.timeout), fatal: bool(e.fatal), slow: bool(e.slow),
      outcome: ['win', 'lose', 'quit'].includes(e.outcome) ? e.outcome : undefined, durMs: int(e.durMs, 86_400_000), n: int(e.n, 9999), right: int(e.right, 9999), score: int(e.score), helps: int(e.helps, 9),
      seed: Number.isFinite(e.seed) ? e.seed : undefined, advice: str(e.advice, 30),
      size, speak: bool(ctx.speak), touch: bool(ctx.touch),
      detail: detail.length <= 1000 ? JSON.parse(detail) : undefined,
    }
  })
}

export async function saveEvents(event: any, body: any, uid?: string) {
  const rows = cleanEvents(body, uid)
  if (!rows.length) return 0
  const bytes = JSON.stringify(rows).length
  if (bytes > 200_000) throw createError({ statusCode: 413, message: 'Lô nhật ký quá lớn' })
  localLimit(event, 'events-bytes-ip', 2_000_000, 864e5, 'Hôm nay máy này đã gửi đủ nhật ký, mai gửi tiếp', undefined, bytes)
  await rateLimit(event, 'events-bytes', 8_000_000, 864e5, 'Hôm nay máy chủ đã nhận đủ nhật ký, mai gửi tiếp', 'all', bytes)
  await appendEvents(rows)
  return rows.length
}
