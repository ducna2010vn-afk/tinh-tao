// Lưu tiến độ lên đám mây: tối đa 300 KB JSON.
import { requireUser, saveUser } from '../../utils/users'
export default defineEventHandler(async event => {
  rateLimit(event, 'progress', 60, 60_000)
  const u = await requireUser(event)
  const { progress, at } = await readBody(event) ?? {}
  if (typeof progress !== 'object' || progress === null || Array.isArray(progress)) throw createError({ statusCode: 400, statusMessage: 'Dữ liệu tiến độ không hợp lệ' })
  if (JSON.stringify(progress).length > 300_000) throw createError({ statusCode: 413, statusMessage: 'Dữ liệu quá lớn' })
  const t = typeof at === 'number' && Number.isFinite(at) ? at : Date.now()
  // Hai máy cùng tài khoản: máy mở từ trước có thể gửi bản cũ thiếu bài vừa xong ở máy kia.
  // Các trường chỉ tăng (bài đã xong, điểm cao nhất, KN) lấy giá trị lớn hơn; trường khác lấy bản mới gửi lên.
  const old = (u.progress ?? {}) as any, p = progress as any
  for (const k of ['done', 'best']) {
    const m: Record<string, number> = { ...(old[k] ?? {}) }
    for (const [id, v] of Object.entries(p[k] ?? {})) m[id] = Math.max(Number(v) || 0, Number(m[id]) || 0)
    p[k] = m
  }
  p.xp = Math.max(Number(p.xp) || 0, Number(old.xp) || 0)
  u.progress = p
  u.progressAt = t
  await saveUser(u)
  return { ok: true, at: t }
})
