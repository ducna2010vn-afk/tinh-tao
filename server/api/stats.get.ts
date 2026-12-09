export default defineEventHandler(event => {
  localLimit(event, 'stats', 300, 60_000) // cả lớp một IP, mỗi máy hỏi 2 lần/phút
  return siteStats()
})
