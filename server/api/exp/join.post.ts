// Vào thực nghiệm bằng mã tham gia. Chỉ nhận mã đã được tạo ở /admin/buoi; lần đầu thì chia nhóm ngẫu nhiên trong buổi đó,
// các lần sau trả lại đúng nhóm, các lần đo đã xong và số phút can thiệp đã ghi trên máy chủ.
export default defineEventHandler(async event => {
  await rateLimit(event, 'exp-join', 600, 10 * 60_000) // cả lớp chung Wi-Fi, mỗi em mở trang vài lần
  const code = normCode((await readBody(event).catch(() => null))?.code)
  if (!code) throw createError({ statusCode: 400, message: 'Mã gồm 3–24 chữ cái, chữ số hoặc dấu gạch' })
  let r = await getExp(code)
  if (!r) {
    const session = await codeSession(code)
    if (!session) {
      // Chặn dò mã: mỗi IP chỉ được nhập sai 30 lần trong 10 phút (mã 5 ký tự ngẫu nhiên, khoảng 28 triệu khả năng).
      await rateLimit(event, 'exp-bad', 30, 10 * 60_000, 'Nhập sai nhiều lần quá, đợi 10 phút rồi thử lại nhé')
      throw createError({ statusCode: 404, message: 'Mã không đúng. Kiểm tra lại mã thầy cô phát nhé' })
    }
    r = { group: await assignGroup(session), joined: new Date().toISOString(), session }
    await setExp(code, r)
  }
  return { code, ...r }
})
