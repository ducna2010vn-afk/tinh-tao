import { overview, players } from '../../utils/analysis.js'
import { allItems } from '../../../app/utils/lessons'
// Thống kê cho trang admin (tính lại từ nhật ký mỗi lần mở): chơi game.
// Mỗi lần mở cũng ước lượng lại tham số BKT từ dữ liệu mới nhất và lưu cho game dùng.
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const all = await readEvents()
  const p = await refitBkt(all)
  return { ...overview(all, p), people: players(all, p).sort((a, b) => b.n - a.n).slice(0, 300), bank: allItems() }
})
