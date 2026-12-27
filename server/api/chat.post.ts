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
  const { geminiModel, geminiChatModel, geminiFallbackModel } = useRuntimeConfig()
  if (!geminiKeys().length) throw createError({ statusCode: 503, message: 'Chatbot chưa được cấu hình', data: { reason: 'no_key' } })

  localLimit(event, 'chat-min', 40, MINUTE, 'Bạn hỏi nhanh quá, đợi một chút nhé')
  await rateLimit(event, 'chat-day', 300, DAY, 'Hôm nay bạn đã hỏi nhiều rồi, mai hỏi tiếp nhé')
  await rateLimit(event, 'chat-all', 1000, DAY, 'Hôm nay Ớt đã trả lời quá nhiều, mai hỏi tiếp nhé', 'all')

  const body = await readBody(event).catch(() => null)
  const msgs = Array.isArray(body?.messages) ? body.messages.slice(-6) : []
  const contents = msgs
    .filter((m: any) => (m?.role === 'user' || m?.role === 'model') && typeof m.text === 'string' && m.text.trim())
    .map((m: any) => ({ role: m.role, parts: [{ text: m.text.slice(0, 1500) }] }))
  while (contents[0]?.role === 'model') contents.shift()
  if (!contents.length || contents.at(-1).role !== 'user') throw createError({ statusCode: 400, message: 'Thiếu câu hỏi' })

  const { res, fails } = await gemini([geminiChatModel || geminiModel, geminiFallbackModel], 'streamGenerateContent',
    { systemInstruction: { parts: [{ text: body?.lang === 'en' ? `${SYSTEM}\n\nThe user reads English: always reply in clear, simple English (call yourself Chili), whatever language the question is in. The first line for a concrete situation is exactly "Alert level: X" with X one of: Low, Needs checking, High, Urgent.` : SYSTEM }] }, contents, generationConfig: { temperature: 0.6, maxOutputTokens: 600, thinkingConfig: { thinkingLevel: 'low' } } },
    { deadlineMs: 25_000, tryMs: 12_000 })
  if (!res || !res.ok || !res.body) {
    const code = res?.status === 429 ? 429 : 502
    throw createError({ statusCode: code, message: code === 429 ? 'Ớt đang bận trả lời nhiều người, thử lại sau ít phút nhé' : 'Ớt chưa kết nối được, thử lại sau nhé', data: { reason: fails } })
  }

  const reader = res.body.getReader(), dec = new TextDecoder(), enc = new TextEncoder()
  let buf = ''
  const stream = new ReadableStream<Uint8Array>({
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
          } catch {  }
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
