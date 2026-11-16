// Xóa dữ liệu thực nghiệm cũ (mã TN-, buổi, nhóm, bài đo pre/post1/post2) trên Redis của trang thật.
//   KV_REST_API_URL=… KV_REST_API_TOKEN=… node scripts/xoa-thuc-nghiem.mjs        chỉ đếm, không xóa
//   KV_REST_API_URL=… KV_REST_API_TOKEN=… node scripts/xoa-thuc-nghiem.mjs --xoa  xóa thật
// Xóa khóa exp:*, exp-code:*, exp-session:*, exp-block:*; trong nhật ký events:* bỏ các dòng của bài đo (có phase/xcode/xgroup)
// và dòng đọc tài liệu (type exp). Lô nhật ký nào hết dòng thì xóa luôn khóa đó. Nhật ký chơi game thường giữ nguyên.
// Bản chạy trên máy (.data) thì dùng scripts/xoa-du-lieu-thu.sh.
import { Redis } from '@upstash/redis'
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
if (!url || !token) { console.error('Thiếu KV_REST_API_URL / KV_REST_API_TOKEN'); process.exit(1) }
const go = process.argv.includes('--xoa')
const r = new Redis({ url, token, automaticDeserialization: false })
async function keys(pattern) {
  const out = []
  let cursor = '0'
  do { const [c, ks] = await r.scan(cursor, { match: pattern, count: 500 }); cursor = String(c); out.push(...ks) } while (cursor !== '0')
  return out
}
const isExp = e => e && (e.phase != null || e.xcode != null || e.xgroup != null || e.type === 'exp')
const expKeys = (await Promise.all(['exp:*', 'exp-code:*', 'exp-session:*', 'exp-block:*'].map(keys))).flat()
const evKeys = await keys('events:*')
const edit = [] // [khóa, dòng còn lại]
let rowsGone = 0
for (let i = 0; i < evKeys.length; i += 100) {
  const part = evKeys.slice(i, i + 100), vals = await r.mget(...part)
  part.forEach((k, j) => {
    let rows; try { rows = JSON.parse(vals[j]) } catch { return }
    if (!Array.isArray(rows)) return
    const keep = rows.filter(e => !isExp(e))
    if (keep.length < rows.length) { edit.push([k, keep]); rowsGone += rows.length - keep.length }
  })
}
const emptied = edit.filter(([, k]) => !k.length).length
console.log(`Khóa thực nghiệm: ${expKeys.length}. Lô nhật ký có dòng bài đo: ${edit.length} (${rowsGone} dòng; ${emptied} lô sẽ xóa hẳn).`)
if (!go) { console.log('Chưa xóa gì. Thêm --xoa để xóa.'); process.exit(0) }
for (let i = 0; i < expKeys.length; i += 100) await r.del(...expKeys.slice(i, i + 100))
for (const [k, keep] of edit) keep.length ? await r.set(k, JSON.stringify(keep)) : await r.del(k)
console.log('Đã xóa.')
