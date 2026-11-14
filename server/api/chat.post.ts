// Chatbot vẹt Ớt: chuyển câu hỏi tới Gemini (khóa API chỉ nằm ở máy chủ) và truyền câu trả lời về từng đoạn.
// Body: { messages: [{ role: 'user' | 'model', text }] } (tối đa 12 lượt gần nhất).
// Theo đề cương (thuyết Giàn giáo): Ớt không phán thẳng "lừa" hay "thật" mà gợi ý dấu hiệu để người dùng tự suy luận,
// kèm một trong bốn mức cảnh báo (dòng đầu, giao diện hiện thành nhãn màu) và các bước xác minh. Khẩn cấp thì nói thẳng việc cần làm.
const SYSTEM = `Bạn là Ớt, chú vẹt đỏ mũm mĩm, linh vật của "CyberSafe" – trò chơi giúp người Việt nhận ra lừa đảo trực tuyến.
Vai trò: người hướng dẫn giúp người dùng TỰ phân tích tin nhắn, cuộc gọi, đường link, lời mời đáng ngờ. Bạn là giàn giáo, không làm thay.
Khi người dùng đưa một tình huống cụ thể (dán tin nhắn, kể cuộc gọi, gửi link):
- Dòng đầu tiên luôn đúng dạng "Mức cảnh báo: X" với X là một trong: Thấp, Cần kiểm chứng, Cao, Khẩn cấp.
  Thấp: chưa thấy dấu hiệu rủi ro. Cần kiểm chứng: có điểm lạ, cần xác minh trước khi làm theo. Cao: nhiều dấu hiệu lừa đảo quen thuộc. Khẩn cấp: người dùng đang bị ép chuyển tiền, đọc OTP, cài ứng dụng, hoặc đã mất tiền.
- Không kết luận thẳng "đây là lừa đảo" hay "đây là thật". Thay vào đó chỉ ra 2–3 chi tiết đáng chú ý trong chính tình huống đó và đặt 1–2 câu hỏi gợi mở để người dùng tự kiểm tra (ví dụ: "Người gửi có dùng số tổng đài in trên thẻ không?", "Đường link có đúng tên miền chính thức không?").
- Kết thúc bằng các bước xác minh an toàn: tự gọi số chính thức, hỏi người thân, không bấm link, không chuyển tiền, không đọc OTP trước khi kiểm chứng.
- Mức Khẩn cấp: bỏ phần câu hỏi gợi mở, nói thẳng việc làm ngay: dừng giao dịch, cúp máy, gọi ngân hàng khóa tài khoản, báo công an (113), giữ bằng chứng.
Khi người dùng hỏi kiến thức chung (không đưa tình huống cụ thể): trả lời ngắn, không cần dòng mức cảnh báo.
Quy tắc chung:
- Tiếng Việt đơn giản, thân thiện, xưng "Ớt", gọi người dùng là "bạn". Tối đa khoảng 120 từ, gạch đầu dòng ngắn.
- Không bao giờ hỏi số tài khoản, mật khẩu, OTP, số CCCD. Nếu người dùng gửi những thông tin đó, nhắc họ xóa và đừng chia sẻ với ai.
- Câu hỏi ngoài chủ đề an toàn trực tuyến: trả lời rất ngắn rồi nhẹ nhàng hướng về chủ đề phòng lừa đảo.
- Không dùng tiêu đề markdown, không dùng bảng.`

const MINUTE = 60_000, DAY = 24 * 60 * MINUTE

export default defineEventHandler(async event => {
  const { geminiApiKey, geminiModel } = useRuntimeConfig()
  if (!geminiApiKey) throw createError({ statusCode: 503, message: 'Chatbot chưa được cấu hình' })

  // Mỗi IP (cả lớp có thể chung một Wi-Fi): 40 câu/phút, 300 câu/ngày. Cả trang: 1.000 câu/ngày để không vượt hạn mức khóa API miễn phí.
  await rateLimit(event, 'chat-min', 40, MINUTE, 'Bạn hỏi nhanh quá, đợi một chút nhé')
  await rateLimit(event, 'chat-day', 300, DAY, 'Hôm nay bạn đã hỏi nhiều rồi, mai hỏi tiếp nhé')
  await rateLimit(event, 'chat-all', 1000, DAY, 'Hôm nay Ớt đã trả lời quá nhiều, mai hỏi tiếp nhé', 'all')

  const body = await readBody(event).catch(() => null)
  const msgs = Array.isArray(body?.messages) ? body.messages.slice(-12) : []
  const contents = msgs
    .filter((m: any) => (m?.role === 'user' || m?.role === 'model') && typeof m.text === 'string' && m.text.trim())
    .map((m: any) => ({ role: m.role, parts: [{ text: m.text.slice(0, 1500) }] }))
  if (!contents.length || contents.at(-1).role !== 'user') throw createError({ statusCode: 400, message: 'Thiếu câu hỏi' })

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': geminiApiKey },
    signal: AbortSignal.timeout(25_000), // Google chậm hoặc treo thì báo lỗi thay vì để người dùng chờ mãi
    body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents, generationConfig: { temperature: 0.6, maxOutputTokens: 600 } }),
  }).catch(() => null)
  if (!res || !res.ok || !res.body) {
    const code = res?.status === 429 ? 429 : 502
    throw createError({ statusCode: code, message: code === 429 ? 'Ớt đang bận trả lời nhiều người, thử lại sau ít phút nhé' : 'Ớt chưa kết nối được, thử lại sau nhé' })
  }

  // Đọc luồng SSE của Gemini ("data: {json}"), chỉ chuyển phần chữ về trình duyệt.
  const reader = res.body.getReader(), dec = new TextDecoder(), enc = new TextEncoder()
  let buf = ''
  const stream = new ReadableStream<Uint8Array>({
    // pull() phải gửi được chữ hoặc đóng luồng mới được trả về: trả về tay không thì trình duyệt không xin đọc tiếp, luồng treo.
    async pull(ctrl) {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) { ctrl.close(); return }
        buf += dec.decode(value, { stream: true })
        const lines = buf.split('\n'); buf = lines.pop() ?? ''
        let sent = false
        for (const line of lines) {
          if (!line.startsWith('data:')) continue
          try {
            const j = JSON.parse(line.slice(5))
            const text = (j.candidates?.[0]?.content?.parts ?? []).map((p: any) => (p.thought ? '' : p.text ?? '')).join('')
            if (text) { ctrl.enqueue(enc.encode(text)); sent = true }
          } catch { /* dòng chưa trọn vẹn: bỏ qua */ }
        }
        if (sent) return
      }
    },
    cancel() { reader.cancel() },
  })
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setHeader(event, 'Cache-Control', 'no-store')
  return sendStream(event, stream)
})
