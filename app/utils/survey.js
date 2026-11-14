// Phiếu khảo sát theo đề cương (mục VI và VIII): 3 câu thực trạng, 5 câu nhận thức (NT), 12 câu năng lực (AWA, DET, RES, PRE)
// theo thang Likert 5 mức, và 3 câu hỏi mở. Câu có * là câu đảo chiều (điểm cao = nhận thức thấp), khi tính trung bình nhóm thì đảo lại 6 − x.
export const LIKERT = ['Hoàn toàn không đồng ý', 'Không đồng ý', 'Phân vân', 'Đồng ý', 'Hoàn toàn đồng ý']

export const CHOICE_QS = [
  { id: 'freq', t: 'Bạn có thường gặp các tình huống lừa đảo qua mạng không?', options: ['Chưa từng', 'Thỉnh thoảng (1–2 lần/tháng)', 'Thường xuyên (hằng tuần)', 'Rất thường xuyên (hằng ngày)'] },
  { id: 'channel', t: 'Bạn hay bắt gặp dấu hiệu lừa đảo nhất qua kênh nào?', options: ['Cuộc gọi điện thoại trực tiếp', 'Mạng xã hội (Facebook, Zalo, TikTok...)', 'Tin nhắn SMS', 'Ứng dụng giải trí, game online', 'Email'] },
  { id: 'victim', t: 'Bạn đã từng gặp phải lừa đảo trực tuyến chưa?', options: ['Chưa từng', 'Đã từng nhưng phát hiện kịp, không bị thiệt hại', 'Bị lộ thông tin cá nhân (CCCD, SĐT) nhưng chưa mất tiền', 'Đã bị thiệt hại về tiền'] },
]

export const SCALES = [
  { id: 'NT', t: 'Nhận thức về lừa đảo mạng', items: [
    ['NT1', 'Tôi thấy các hình thức lừa đảo trực tuyến hiện nay thay đổi rất nhanh và ngày càng tinh vi.'],
    ['NT2', 'Các hình thức tuyên truyền chống lừa đảo hiện tại (báo chí, tờ rơi) đã quá đủ để giúp tôi tự bảo vệ mình, không cần thêm giải pháp nào khác.', true],
    ['NT3', 'Tôi tin rằng người già và trẻ em là những nhóm dễ sập bẫy lừa đảo mạng nhất.'],
    ['NT4', 'Việc bị lừa đảo trên mạng hoàn toàn là do nạn nhân quá hám lợi, không liên quan đến thiếu kỹ năng hay hiểu biết công nghệ.', true],
    ['NT5', 'Tôi rất cần một công cụ hoặc nền tảng mô phỏng thực tế (như trò chơi) để thực hành kỹ năng đối phó lừa đảo.'],
  ] },
  { id: 'AWA', t: 'Năng lực nhận thức về lừa đảo', items: [
    ['AWA1', 'Tôi nắm rõ các chiêu trò lừa đảo trực tuyến phổ biến hiện nay (việc nhẹ lương cao, mạo danh cơ quan chức năng...).'],
    ['AWA2', 'Tôi hiểu rõ cách tội phạm mạng dùng Deepfake để giả mạo khuôn mặt và giọng nói.'],
    ['AWA3', 'Tôi nhận thức được thông tin cá nhân của mình có thể bị tội phạm thu thập qua các bài đăng công khai trên mạng xã hội.'],
  ] },
  { id: 'DET', t: 'Năng lực phát hiện lừa đảo', items: [
    ['DET1', 'Tôi luôn kiểm tra kỹ địa chỉ URL của trang web trước khi đăng nhập hoặc thanh toán.'],
    ['DET2', 'Tôi nhận ra được dấu hiệu bất thường trong tin nhắn, email lạ (sai chính tả, địa chỉ người gửi đáng ngờ).'],
    ['DET3', 'Tôi biết cách phân biệt ứng dụng di động giả mạo (app dịch vụ công, app ngân hàng) với ứng dụng chính thống.'],
  ] },
  { id: 'RES', t: 'Năng lực đối mặt và xử lý', items: [
    ['RES1', 'Khi nghi ngờ một tài khoản lừa đảo, tôi biết cách chặn (block) và báo cáo (report) trên các nền tảng.'],
    ['RES2', 'Tôi giữ được bình tĩnh và không vội chuyển tiền kể cả khi bị đe dọa liên quan đến pháp luật qua điện thoại.'],
    ['RES3', 'Tôi nắm rõ các kênh liên hệ chính thống (đường dây nóng công an, ngân hàng) để trình báo khi bị lừa.'],
  ] },
  { id: 'PRE', t: 'Năng lực phòng ngừa', items: [
    ['PRE1', 'Tôi luôn bật bảo mật 2 lớp (2FA) cho tài khoản mạng xã hội và ngân hàng của mình.'],
    ['PRE2', 'Tôi tuyệt đối không đưa mã OTP hoặc mật khẩu cho bất kỳ ai dưới mọi hình thức.'],
    ['PRE3', 'Tôi chủ động giới hạn quyền riêng tư với thông tin cá nhân trên mạng xã hội để tránh bị kẻ gian lợi dụng.'],
  ] },
]
export const ITEMS = SCALES.flatMap(s => s.items.map(([id, t, rev]) => ({ id, t, rev: !!rev, scale: s.id })))

export const OPEN_QS = [
  { id: 'OP1', t: 'Bạn mong muốn một nền tảng phòng chống lừa đảo có những tính năng gì?' },
  { id: 'OP2', t: 'Điều gì có thể khiến bạn ngần ngại khi dùng một nền tảng như vậy?' },
  { id: 'OP3', t: 'Bạn có đề xuất gì thêm cho nền tảng?' },
]

// Kiểm và làm sạch một phiếu gửi lên (dữ liệu từ trình duyệt không đáng tin). Trả về null nếu thiếu câu bắt buộc.
export function cleanSurvey(b) {
  if (!b || typeof b !== 'object') return null
  const out = {}
  for (const q of CHOICE_QS) { const v = b[q.id]; if (!Number.isInteger(v) || v < 1 || v > q.options.length) return null; out[q.id] = v }
  for (const it of ITEMS) { const v = b[it.id]; if (!Number.isInteger(v) || v < 1 || v > 5) return null; out[it.id] = v }
  for (const q of OPEN_QS) out[q.id] = typeof b[q.id] === 'string' ? b[q.id].trim().slice(0, 1000) : ''
  return out
}
// Điểm nhóm: trung bình các câu (câu đảo chiều tính 6 − x).
export const scaleScore = (row, scale) => {
  const xs = ITEMS.filter(i => i.scale === scale).map(i => (i.rev ? 6 - row[i.id] : row[i.id])).filter(Number.isFinite)
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null
}
