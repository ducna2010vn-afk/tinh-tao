// Danh sách buổi thực nghiệm kèm tiến độ từng mã (trang /admin/buoi tự tải lại vài giây một lần).
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const sessions = await allSessions()
  const rec = await expRecords(sessions.flatMap(s => s.codes))
  return { sessions: sessions.map(s => ({ ...s, people: s.codes.map(code => ({ code, ...(rec[code] ?? {}) })) })) }
})
