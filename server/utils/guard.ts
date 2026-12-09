// Chặn lạm dụng: IP người gọi và giới hạn số lần gọi theo khung thời gian.
// Trên Vercel (có Upstash Redis) bộ đếm nằm ở Redis để mọi instance đếm chung; chạy trên máy thì đếm trong RAM.
import { Redis } from '@upstash/redis'
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
const redis = url && token ? new Redis({ url, token }) : null
export { redis as kv } // tên riêng: runs.ts cũng có biến redis, tránh nhầm khi tự import
const buckets = new Map<string, [number, number][]>() // [thời điểm, lượng]

// Header x-forwarded-for do trình duyệt tự đặt được (giả IP để lách giới hạn), nên chỉ tin khi máy chủ thật sự đứng sau proxy
// (Vercel, Nginx) và đã bật NUXT_TRUST_PROXY=1; chạy trực tiếp thì lấy địa chỉ kết nối.
export const clientIp = (event: any) => getRequestIP(event, { xForwardedFor: !!useRuntimeConfig().trustProxy }) ?? 'local'

// Đếm trong RAM của instance này. Chạy trước Redis: kẻ spam bị chặn ngay tại chỗ, không tốn lệnh Upstash
// (mỗi lệnh đều tính vào hạn mức tháng; hết hạn mức thì cả trang không đọc ghi được). API chỉ đọc dùng riêng hàm này.
// by: đếm theo ai (mặc định IP; 'all' = cả trang). cost: mỗi lần tính bao nhiêu (ví dụ số byte ghi vào kho).
export function localLimit(event: any, name: string, max: number, windowMs: number, msg = 'Bạn thao tác nhanh quá, đợi một chút nhé', by = clientIp(event), cost = 1) {
  const key = `${name}|${by}`, now = Date.now()
  const list = (buckets.get(key) ?? []).filter(([t]) => now - t < windowMs)
  if (list.reduce((a, [, c]) => a + c, 0) + cost > max) throw createError({ statusCode: 429, message: msg })
  list.push([now, cost]); buckets.set(key, list)
  if (buckets.size > 20_000) for (const [k, v] of buckets) if (!v.length || now - v.at(-1)![0] > 864e5) buckets.delete(k) // dọn bớt để không phình RAM
}

// Như localLimit, rồi đếm chung qua Redis để mọi instance cộng dồn.
export async function rateLimit(event: any, name: string, max: number, windowMs: number, msg = 'Bạn thao tác nhanh quá, đợi một chút nhé', by = clientIp(event), cost = 1) {
  localLimit(event, name, max, windowMs, msg, by, cost)
  if (!redis) return
  // Khung cố định: đầu khung mới có thể dồn tới 2×max trong thời gian ngắn, chấp nhận được cho mục đích chống lạm dụng.
  const k = `rl:${name}|${by}:${Math.floor(Date.now() / windowMs)}`
  const n = await redis.incrby(k, cost)
  if (n === cost) await redis.pexpire(k, windowMs)
  if (n > max) throw createError({ statusCode: 429, message: msg })
}
