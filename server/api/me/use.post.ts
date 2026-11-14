// Dùng vật phẩm: ×2, ×3 KN trong 10 phút, hoặc đóng băng để giữ chuỗi ngày.
import { useItem } from '../../../app/utils/reward'

export default defineEventHandler(async event => {
  await rateLimit(event, 'use', 30, 60_000)
  const u = await requireUser(event)
  const what = (await readBody(event).catch(() => null))?.what
  if (!['x2', 'x3', 'freeze'].includes(what)) throw createError({ statusCode: 400, message: 'Vật phẩm không hợp lệ' })
  const p = progressOf(u)
  const err = useItem(p, what, Date.now())
  if (err) throw createError({ statusCode: 409, message: err })
  u.progress = p
  await saveUser(u)
  return { progress: p }
})
