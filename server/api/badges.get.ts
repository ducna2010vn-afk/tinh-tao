// Huy hiệu và tiến độ từng huy hiệu (tính trên máy chủ vì cần kho câu hỏi). Khách: danh sách chưa đạt.
import { CHAPTERS, NODES } from '../../app/utils/course'
import { allItems } from '../../app/utils/lessons'
import { computeBadges } from '../../app/utils/badges'
import { freshProgress } from '../../app/utils/reward'
export default defineEventHandler(async event => {
  localLimit(event, 'badges', 120, 60_000)
  const u = await sessionUser(event)
  const p = u ? progressOf(u) : freshProgress(), age = u ? (await getPrefs(u.uid)).profile?.age : undefined
  return computeBadges({ ...p, age, bank: allItems(), totalLessons: CHAPTERS.length * NODES.length })
})
