// Lưu tiến độ lên đám mây: chỉ giữ các trường của tiến độ (khớp PROGRESS trong app/composables/useAccount.ts), tối đa 50 KB.
const KEYS = ['xp', 'streak', 'lastDay', 'done', 'best', 'wrong', 'boost', 'boostDay', 'badges', 'seen']
import { requireUser, saveUser } from '../../utils/users'
import { mergeProgress } from '../../utils/progress'
export default defineEventHandler(async event => {
  await rateLimit(event, 'progress', 300, 60_000)
  const u = await requireUser(event)
  const { progress, at } = await readBody(event) ?? {}
  if (typeof progress !== 'object' || progress === null || Array.isArray(progress)) throw createError({ statusCode: 400, message: 'Dữ liệu tiến độ không hợp lệ' })
  const clean = Object.fromEntries(KEYS.filter(k => k in progress).map(k => [k, (progress as any)[k]]))
  if (JSON.stringify(clean).length > 50_000) throw createError({ statusCode: 413, message: 'Dữ liệu quá lớn' })
  const t = typeof at === 'number' && Number.isFinite(at) ? at : Date.now()
  u.progress = mergeProgress(u.progress, clean)
  u.progressAt = t
  await saveUser(u)
  return { ok: true, at: t }
})
