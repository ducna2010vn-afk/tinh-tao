// Kho "data" (tài khoản, nhật ký, link nhờ xem giúp, mã xác minh) trên Vercel:
// - Có Upstash Redis (KV_REST_API_URL/TOKEN do Vercel Marketplace đặt): dùng Redis. Gói miễn phí 500.000 lệnh/tháng.
// - Chưa có Redis mà có BLOB_READ_WRITE_TOKEN: dùng Vercel Blob riêng tư (gói Hobby chỉ 2.000 lượt ghi/tháng).
// Chạy trên máy (không có biến nào) vẫn dùng file trong .data/kv như cũ.
import { del, get, list, put } from '@vercel/blob'
import upstash from 'unstorage/drivers/upstash'

const path = (key: string) => key.replace(/:/g, '/') + '.json'
const key = (pathname: string) => pathname.replace(/\.json$/, '').replace(/\//g, ':')

const blobDriver = {
  name: 'vercel-blob-private',
  async hasItem(k: string) {
    return (await get(path(k), { access: 'private', useCache: false })) !== null
  },
  async getItem(k: string) {
    const r = await get(path(k), { access: 'private', useCache: false })
    return r ? await new Response(r.stream).text() : null
  },
  async setItem(k: string, value: string) {
    await put(path(k), value, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' })
  },
  async removeItem(k: string) {
    await del(path(k)).catch(() => {}) // xóa khóa không có thì bỏ qua
  },
  async getKeys(base: string) {
    const out: string[] = []
    let cursor: string | undefined
    do {
      const r = await list({ prefix: base ? base.replace(/:/g, '/') : undefined, cursor, limit: 1000 })
      out.push(...r.blobs.map(b => key(b.pathname)))
      cursor = r.hasMore ? r.cursor : undefined
    } while (cursor)
    return out
  },
}

// Chép dữ liệu cũ từ Blob sang Redis một lần; khóa đã có trong Redis thì giữ nguyên (không đè dữ liệu mới hơn).
async function migrate(redis: ReturnType<typeof upstash>) {
  if (await redis.hasItem('meta:migrated-blob', {})) return
  for (const k of await blobDriver.getKeys('')) {
    if (await redis.hasItem(k, {})) continue
    const v = await blobDriver.getItem(k)
    if (v !== null) await redis.setItem!(k, v, {})
  }
  await redis.setItem!('meta:migrated-blob', String(Date.now()), {})
  console.log('[storage] đã chép dữ liệu Blob sang Redis')
}

export default defineNitroPlugin(() => {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  const driver = url && token ? upstash({ url, token }) : process.env.BLOB_READ_WRITE_TOKEN ? blobDriver : null
  if (!driver) return
  const storage = useStorage()
  // unmount không dispose thì gỡ ngay trong lượt chạy này (không await), nên mount liền sau không bị lỗi "already mounted"
  void storage.unmount('data', false)
  storage.mount('data', driver as any)
  // shortcut: chép chạy nền lúc khởi động, vài giây đầu có thể đọc thiếu; bỏ hẳn Blob khi đã chép xong trên trang thật.
  if (driver !== blobDriver && process.env.BLOB_READ_WRITE_TOKEN) migrate(driver as ReturnType<typeof upstash>).catch(e => console.error('[storage] chép Blob sang Redis lỗi', e))
})
