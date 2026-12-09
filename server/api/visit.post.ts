// Máy mới vào trang lần đầu. Cả lớp chung một Wi-Fi (một IP) nên cho tới 300 máy mỗi ngày trên một IP.
// Chỉ giới hạn trong RAM (không tốn lệnh Upstash): mỗi lượt ghé đúng 1 lệnh INCR.
// shortcut: ai cố ý đổi IP vẫn thổi phồng được con số; cần chặn hẳn thì thêm thử thách kiểu Turnstile.
export default defineEventHandler(async event => {
  localLimit(event, 'visit', 300, 86_400_000)
  await addVisitor()
  return { ok: true }
})
