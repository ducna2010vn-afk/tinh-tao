// Từ chối thân yêu cầu quá lớn trước khi đọc vào bộ nhớ (lớn nhất hợp lệ: lô 200 sự kiện của game).
// Gửi kiểu chunked không có content-length thì không biết trước kích thước: từ chối luôn (game luôn gửi content-length).
const MAX = 400 * 1024
export default defineEventHandler(event => {
  if (!['POST', 'PUT', 'PATCH'].includes(event.method)) return
  const len = Number(getRequestHeader(event, 'content-length') ?? 0)
  const chunked = /chunked/i.test(getRequestHeader(event, 'transfer-encoding') ?? '')
  if (chunked || len > MAX) throw createError({ statusCode: 413, message: 'Dữ liệu gửi lên quá lớn' })
})
