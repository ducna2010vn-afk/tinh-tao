// Từ chối thân yêu cầu quá lớn trước khi đọc vào bộ nhớ (lớn nhất hợp lệ: tiến độ 300 KB).
const MAX = 400 * 1024
export default defineEventHandler(event => {
  if (!['POST', 'PUT', 'PATCH'].includes(event.method)) return
  const len = Number(getRequestHeader(event, 'content-length') ?? 0)
  if (len > MAX) throw createError({ statusCode: 413, statusMessage: 'Dữ liệu gửi lên quá lớn' })
})
