// Kho "data" (tài khoản, nhật ký, link nhờ xem giúp, mã xác minh): trên Vercel là Upstash Redis
// (KV_REST_API_URL/TOKEN do Vercel Marketplace đặt; gói miễn phí 500.000 lệnh/tháng).
// Chạy trên máy (không có biến nào) thì dùng file trong .data/kv.
import upstash from 'unstorage/drivers/upstash'

export default defineNitroPlugin(() => {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return
  const storage = useStorage()
  // unmount không dispose thì gỡ ngay trong lượt chạy này (không await), nên mount liền sau không bị lỗi "already mounted"
  void storage.unmount('data', false)
  storage.mount('data', upstash({ url, token }))
})
