import { mean, sd } from '../../utils/research.js'
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const rows = await loadSus()
  const s = rows.map(r => r.score)
  return { rows, n: rows.length, mean: mean(s), sd: sd(s), items: Array.from({ length: 10 }, (_, i) => mean(rows.map(r => r.answers[i]!))) }
})
