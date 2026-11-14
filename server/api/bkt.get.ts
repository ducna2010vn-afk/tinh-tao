// Tham số BKT hiện dùng (công khai, không chứa dữ liệu cá nhân): game tải về để tính mức thành thạo và chọn câu thích ứng.
export default defineEventHandler(async event => {
  await rateLimit(event, 'bkt', 60, 60_000)
  const p = await getBktParams()
  return { L0: p.L0, T: p.T, S: p.S, G: p.G, mastered: p.mastered, fitted: p.fitted, at: p.at }
})
