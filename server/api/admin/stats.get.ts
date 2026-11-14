import { overview, players } from '../../utils/analysis.js'
import { experiment } from '../../utils/research.js'
import { allItems } from '../../../app/utils/lessons'
// Thống kê cho trang admin (tính lại từ nhật ký mỗi lần mở): chơi game, thực nghiệm pha 2.
// Mỗi lần mở cũng ước lượng lại tham số BKT từ dữ liệu mới nhất và lưu cho game dùng.
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const [all, exp] = await Promise.all([readEvents(), allExp()])
  const p = await refitBkt(all)
  return { ...overview(all, p), people: players(all, p).sort((a, b) => b.n - a.n).slice(0, 300), experiment: experiment(all, exp), bank: allItems() }
})
