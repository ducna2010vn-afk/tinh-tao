// Trên Vercel không ghi file lâu dài được: khi có BLOB_READ_WRITE_TOKEN, kho "data" (tài khoản, nhật ký, link nhờ xem giúp, mã xác minh)
// chuyển sang Vercel Blob ở chế độ riêng tư. Chạy trên máy (không có token) vẫn dùng file trong .data/kv như cũ.
// shortcut: mỗi khóa là một blob, đọc lại toàn bộ khi thống kê; đủ cho quy mô cuộc thi, lớn hơn thì chuyển sang Redis/Postgres.
import { del, get, list, put } from '@vercel/blob'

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

export default defineNitroPlugin(() => {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return
  const storage = useStorage()
  // unmount không dispose thì gỡ ngay trong lượt chạy này (không await), nên mount liền sau không bị lỗi "already mounted"
  void storage.unmount('data', false)
  storage.mount('data', blobDriver as any)
})
