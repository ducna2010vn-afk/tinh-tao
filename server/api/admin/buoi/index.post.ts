// Tạo buổi mới { name, n } hoặc thêm mã cho buổi có sẵn { id, n }. Mỗi học sinh một mã ngẫu nhiên.
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const b = await readBody(event).catch(() => null)
  const n = Number(b?.n)
  if (!Number.isInteger(n) || n < 1 || n > 200) throw createError({ statusCode: 400, message: 'Số học sinh từ 1 đến 200' })
  let s = typeof b?.id === 'string' ? await getSession(b.id) : null
  if (b?.id && !s) throw createError({ statusCode: 404, message: 'Không có buổi này' })
  if (!s) {
    const name = typeof b?.name === 'string' && b.name.trim() ? b.name.trim().slice(0, 60) : 'Buổi ' + new Date().toLocaleDateString('vi-VN')
    s = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, created: new Date().toISOString(), codes: [] }
  }
  if (s.codes.length + n > 300) throw createError({ statusCode: 400, message: 'Một buổi tối đa 300 mã' })
  await addCodes(s, n)
  return s
})
