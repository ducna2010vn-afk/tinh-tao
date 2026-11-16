// Trạng thái Pre-test / Post-test của chính tài khoản đang đăng nhập (không có đáp án, không có điểm).
export default defineEventHandler(async event => {
  localLimit(event, 'pretest', 120, 60_000)
  const u = await requireUser(event)
  return testStatus(u.uid)
})
