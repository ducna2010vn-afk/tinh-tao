// Nhận nhật ký quyết định từ game. Dữ liệu từ trình duyệt không đáng tin: chỉ giữ các trường đã biết, giới hạn kích thước.
const AGES = ['<13', '13-17', '18-59', '60+']
const str = (v: unknown, max: number) => typeof v === 'string' ? v.slice(0, max) : undefined
export default defineEventHandler(async event => {
  const body = await readBody(event)
  if (!body || typeof body.player !== 'string' || !/^p_[a-z0-9]{4,12}$/.test(body.player) || !AGES.includes(body.age) || !Array.isArray(body.events) || body.events.length > 200)
    throw createError({ statusCode: 400, statusMessage: 'Dữ liệu không hợp lệ' })
  // Chỉ thu dữ liệu nghiên cứu của người từ 18 tuổi (tài liệu thiết kế, mục 13).
  if (body.age === '<13' || body.age === '13-17') throw createError({ statusCode: 403, statusMessage: 'Không thu dữ liệu của người dưới 18 tuổi' })
  const recv = new Date().toISOString()
  const rows = body.events.filter((e: any) => e && typeof e === 'object').map((e: any) => {
    const detail = JSON.stringify(e.detail ?? null)
    return {
      recv, player: body.player, age: body.age, t: str(e.t, 30), type: str(e.type, 20), mode: str(e.mode, 20), lesson: str(e.lesson, 10), item: str(e.item, 40), kind: str(e.kind, 12),
      scam: typeof e.scam === 'boolean' ? e.scam : undefined, chapter: Number.isInteger(e.chapter) ? e.chapter : undefined, diff: Number.isInteger(e.diff) ? e.diff : undefined,
      correct: typeof e.correct === 'boolean' ? e.correct : undefined, rtMs: Number.isFinite(e.rtMs) ? Math.min(Math.round(e.rtMs), 3_600_000) : undefined,
      seed: Number.isFinite(e.seed) ? e.seed : undefined, advice: str(e.advice, 30), detail: detail.length <= 1000 ? JSON.parse(detail) : undefined,
    }
  })
  await appendEvents(rows)
  return { ok: true, n: rows.length }
})
