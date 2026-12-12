const MAX = 400 * 1024
export default defineEventHandler(event => {
  if (!['POST', 'PUT', 'PATCH'].includes(event.method)) return
  const len = Number(getRequestHeader(event, 'content-length') ?? 0)
  const chunked = /chunked/i.test(getRequestHeader(event, 'transfer-encoding') ?? '')
  if (chunked || len > MAX) throw createError({ statusCode: 413, message: 'Dữ liệu gửi lên quá lớn' })
  const origin = getRequestHeader(event, 'origin')
  const host = (() => { try { return new URL(origin!).host } catch { return '' } })()
  if (origin && host !== getRequestHost(event, { xForwardedHost: true })) throw createError({ statusCode: 403, message: 'Yêu cầu từ trang khác' })
})
