// Chặn lạm dụng: IP người gọi và giới hạn số lần gọi theo khung thời gian (trong bộ nhớ, mỗi tiến trình).
// shortcut: bộ đếm nằm trong RAM của một tiến trình; chạy nhiều máy/serverless thì chuyển sang Redis/KV dùng chung.
const buckets = new Map<string, number[]>()

// Header x-forwarded-for do trình duyệt tự đặt được (giả IP để lách giới hạn), nên chỉ tin khi máy chủ thật sự đứng sau proxy
// (Vercel, Nginx) và đã bật NUXT_TRUST_PROXY=1; chạy trực tiếp thì lấy địa chỉ kết nối.
export const clientIp = (event: any) => getRequestIP(event, { xForwardedFor: !!useRuntimeConfig().trustProxy }) ?? 'local'

export function rateLimit(event: any, name: string, max: number, windowMs: number, msg = 'Bạn thao tác nhanh quá, đợi một chút nhé') {
  const key = `${name}|${clientIp(event)}`, now = Date.now()
  const list = (buckets.get(key) ?? []).filter(t => now - t < windowMs)
  if (list.length >= max) throw createError({ statusCode: 429, statusMessage: msg })
  list.push(now); buckets.set(key, list)
  if (buckets.size > 20_000) for (const [k, v] of buckets) if (!v.length || now - v.at(-1)! > 864e5) buckets.delete(k) // dọn bớt để không phình RAM
}
