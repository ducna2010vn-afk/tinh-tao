// Đề bài đo thực nghiệm (20 tin, cố định theo lần đo và nhóm tuổi). Lấy từ máy chủ để kho câu không nằm trong mã trình duyệt.
import { buildTest, TEST_PHASES } from '../../../app/utils/lessons'
const AGES = ['<13', '13-17', '18-59', '60+']
export default defineEventHandler(event => {
  localLimit(event, 'exp-test', 300, 60_000)
  const q = getQuery(event)
  if (!TEST_PHASES.includes(q.phase as any)) throw createError({ statusCode: 400, message: 'Lần đo không hợp lệ' })
  return buildTest(q.phase as any, AGES.includes(q.age as string) ? q.age as string : undefined)
})
