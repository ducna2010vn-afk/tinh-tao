// Tiến độ đã lưu trong đám mây của người chơi.
import { requireUser } from '../../utils/users'
export default defineEventHandler(async event => {
  const u = await requireUser(event)
  return { progress: u.progress ?? null, at: u.progressAt ?? 0 }
})
