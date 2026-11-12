// Lưu tiến độ lên đám mây: tối đa 300 KB JSON.
import { requireUser, saveUser } from '../../utils/users'
import { mergeProgress } from '../../utils/progress'
export default defineEventHandler(async event => {
  await rateLimit(event, 'progress', 60, 60_000)
  const u = await requireUser(event)
  const { progress, at } = await readBody(event) ?? {}
  if (typeof progress !== 'object' || progress === null || Array.isArray(progress)) throw createError({ statusCode: 400, statusMessage: 'Dữ liệu tiến độ không hợp lệ' })
  if (JSON.stringify(progress).length > 300_000) throw createError({ statusCode: 413, statusMessage: 'Dữ liệu quá lớn' })
  const t = typeof at === 'number' && Number.isFinite(at) ? at : Date.now()
  u.progress = mergeProgress(u.progress, progress)
  u.progressAt = t
  await saveUser(u)
  return { ok: true, at: t }
})
