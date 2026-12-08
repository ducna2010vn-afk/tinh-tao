// Huy hiệu và tiến độ từng huy hiệu (tính trên máy chủ vì cần kho câu hỏi). Khách: danh sách chưa đạt.
import { totalLessons } from '../../app/utils/course'
import { allItems } from '../../app/utils/lessons'
import { computeBadges } from '../../app/utils/badges'
import { freshProgress } from '../../app/utils/reward'
export default defineEventHandler(async event => {
  localLimit(event, 'badges', 120, 60_000)
  const u = await sessionUser(event)
  const p = u ? progressOf(u) : freshProgress(), age = u ? (await getPrefs(u.uid)).profile?.age : undefined
  if (u) ensureCourse(p, await courseFor(u.uid)) // chỉ để đếm đúng, không lưu
  return computeBadges({ ...p, age, bank: allItems(), totalLessons: totalLessons(p.cv) })
})
