import { buildPractice } from '../../../app/utils/lessons'
export default defineEventHandler(async event => {
  await requireAdmin(event)
  return buildPractice([String(getQuery(event).id ?? '').slice(0, 80)], 1)[0] ?? null
})
