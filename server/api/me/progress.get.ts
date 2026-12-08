// Tiến độ của tài khoản (máy chủ là bản gốc) kèm cài đặt, hồ sơ. Trao thưởng xếp hạng kỳ trước nếu chưa trao, để người thắng thấy quà ngay.
export default defineEventHandler(async event => {
  localLimit(event, 'me', 120, 60_000)
  await payRanks(Date.now()).catch(e => console.error('[rank] trao thưởng lỗi', e))
  const u = await requireUser(event)
  const p = progressOf(u)
  if (ensureCourse(p, await courseFor(u.uid))) { u.progress = p; await saveUser(u) }
  return { progress: { ...p, ...(await getPrefs(u.uid)) } }
})
