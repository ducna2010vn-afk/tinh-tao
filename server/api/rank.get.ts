// Bảng xếp hạng: ?p=day|week|month. Ai cũng xem được; đã đăng nhập thì kèm thứ hạng của mình.
export default defineEventHandler(async event => {
  const u = await sessionUser(event)
  // đếm theo tài khoản: cả lớp chung một Wi-Fi (một IP) không chặn nhau
  localLimit(event, 'rank', 60, 60_000, undefined, u?.uid ?? clientIp(event))
  const per = getQuery(event).p
  if (per !== 'day' && per !== 'week' && per !== 'month') throw createError({ statusCode: 400, message: 'Kỳ không hợp lệ' })
  await payRanks(Date.now()).catch(e => console.error('[rank] trao thưởng lỗi', e))
  return rankOf(per, u && { ...u, short: (await getPrefs(u.uid)).settings?.shortName } as any)
})
