// Xem một câu trong ngân hàng (trang admin): dựng câu từ mã, đủ đáp án và lời giải.
import { buildPractice } from '../../../app/utils/lessons'
export default defineEventHandler(async event => {
  await requireAdmin(event)
  return buildPractice([String(getQuery(event).id ?? '').slice(0, 80)], 1)[0] ?? null
})
