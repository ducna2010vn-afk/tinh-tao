import { allItems } from '../../../app/utils/lessons'
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const all = await readEvents()
  const p = await refitBkt(all)
  return { ...overview(all, p), people: players(all, p).sort((a, b) => b.n - a.n).slice(0, 300), bank: allItems() }
})
