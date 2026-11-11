import { overview, players } from '../../utils/analysis.js'
// Thống kê cho trang admin (tính lại từ nhật ký mỗi lần mở).
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const all = await readEvents()
  return { ...overview(all), people: players(all).sort((a, b) => b.n - a.n).slice(0, 300) }
})
