// Nhận nhật ký quyết định từ game. Dữ liệu từ trình duyệt không đáng tin: chỉ giữ các trường đã biết, giới hạn kích thước.
const AGES = ['<13', '13-17', '18-59', '60+']
const str = (v: unknown, max: number) => typeof v === 'string' ? v.slice(0, max) : undefined
export default defineEventHandler(async event => {
  await rateLimit(event, 'events', 120, 60_000) // mức theo IP: cả lớp chung một Wi-Fi vẫn gửi được; bị chặn thì game giữ lại gửi sau
  const body = await readBody(event)
  if (!body || typeof body.player !== 'string' || !/^p_[a-z0-9]{4,12}$/.test(body.player) || !AGES.includes(body.age) || !Array.isArray(body.events) || body.events.length > 200)
    throw createError({ statusCode: 400, message: 'Dữ liệu không hợp lệ' })
  // Đối tượng nghiên cứu theo đề cương: từ 12 tuổi (12–17 có giấy đồng ý của phụ huynh). Dưới 12 không thu.
  if (body.age === '<13') throw createError({ statusCode: 403, message: 'Không thu dữ liệu của người dưới 12 tuổi' })
  const recv = new Date().toISOString()
  // Gắn tài khoản (nếu đăng nhập) để trang Pre-test tính số liệu chơi của từng tài khoản trong hai tuần.
  const uid = (await sessionUser(event))?.uid
  const int = (v: unknown, max = 1e9) => Number.isFinite(v) ? Math.max(-max, Math.min(Math.round(v as number), max)) : undefined
  const bool = (v: unknown) => typeof v === 'boolean' ? v : undefined
  const ctx = body.ctx && typeof body.ctx === 'object' ? body.ctx : {}
  const size = ['md', 'lg', 'xl'].includes(ctx.size) ? ctx.size : undefined
  const rows = body.events.filter((e: any) => e && typeof e === 'object').map((e: any) => {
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
  // Nhật ký không có hạn xóa: chặn một lô quá to và giới hạn tổng số byte ghi mỗi ngày của cả trang,
  // để không ai làm đầy kho Redis (đầy kho thì đăng nhập, lưu tiến độ cũng hỏng theo).
  const bytes = JSON.stringify(rows).length
  if (bytes > 200_000) throw createError({ statusCode: 413, message: 'Lô nhật ký quá lớn' })
  // Mỗi IP tối đa 5 MB/ngày (cả lớp chung Wi-Fi vẫn đủ) để một máy không ăn hết 30 MB của cả trang. Bị chặn thì game giữ lại gửi sau.
  await rateLimit(event, 'events-bytes-ip', 5_000_000, 864e5, 'Hôm nay máy này đã gửi đủ nhật ký, mai gửi tiếp', undefined, bytes)
  await rateLimit(event, 'events-bytes', 30_000_000, 864e5, 'Hôm nay máy chủ đã nhận đủ nhật ký, mai gửi tiếp', 'all', bytes)
  await appendEvents(rows)
  return { ok: true, n: rows.length }
})
