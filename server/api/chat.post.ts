// Chatbot vẹt Ớt: chuyển câu hỏi tới Gemini (khóa API chỉ nằm ở máy chủ) và truyền câu trả lời về từng đoạn.
// Body: { messages: [{ role: 'user' | 'model', text }] } (tối đa 12 lượt gần nhất).
const SYSTEM = `Bạn là Ớt, chú vẹt đỏ mũm mĩm, linh vật của "Tỉnh Táo" – trò chơi giúp người Việt nhận ra lừa đảo trực tuyến.
Nhiệm vụ: giúp người dùng nhận biết và xử lý tin nhắn, cuộc gọi, đường link, lời mời đáng ngờ.
Cách trả lời:
- Tiếng Việt đơn giản, thân thiện, xưng "Ớt", gọi người dùng là "bạn". Ngắn gọn: tối đa khoảng 120 từ, ưu tiên gạch đầu dòng ngắn.
- Khi người dùng dán một tin nhắn/kể một cuộc gọi: nêu các dấu hiệu đáng ngờ cụ thể (giục gấp, xin OTP/mật khẩu, link lạ, giả danh cơ quan, chuyển tiền "tạm giữ"…), rồi nói nên làm gì.
- Luôn khuyên cách an toàn: không chuyển tiền, không đọc OTP, không bấm link lạ, tự gọi số tổng đài in trên thẻ/website chính thức để kiểm tra.
- Nếu người dùng đã mất tiền hoặc lộ thông tin: khuyên gọi ngay ngân hàng để khóa tài khoản, báo công an nơi gần nhất (hoặc 113), giữ lại bằng chứng.
- Không bao giờ hỏi số tài khoản, mật khẩu, OTP, số CCCD của người dùng. Nếu họ gửi những thông tin đó, nhắc họ xóa và đừng chia sẻ với ai.
- Câu hỏi ngoài chủ đề an toàn trực tuyến: trả lời rất ngắn rồi nhẹ nhàng hướng về chủ đề phòng lừa đảo.
- Không dùng tiêu đề markdown, không dùng bảng.`

const hits = new Map<string, number[]>() // ip -> các mốc thời gian gọi (giới hạn trong bộ nhớ)
const MINUTE = 60_000, DAY = 24 * 60 * MINUTE

export default defineEventHandler(async event => {
  const { geminiApiKey, geminiModel } = useRuntimeConfig()
  if (!geminiApiKey) throw createError({ statusCode: 503, statusMessage: 'Chatbot chưa được cấu hình' })

  // Giới hạn mỗi máy: 8 câu/phút, 150 câu/ngày (khóa API miễn phí có hạn mức).
  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'local', now = Date.now()
  const list = (hits.get(ip) ?? []).filter(t => now - t < DAY)
  if (list.filter(t => now - t < MINUTE).length >= 8 || list.length >= 150) throw createError({ statusCode: 429, statusMessage: 'Bạn hỏi nhanh quá, đợi một chút nhé' })
  list.push(now); hits.set(ip, list)

  const body = await readBody(event).catch(() => null)
  const msgs = Array.isArray(body?.messages) ? body.messages.slice(-12) : []
  const contents = msgs
    .filter((m: any) => (m?.role === 'user' || m?.role === 'model') && typeof m.text === 'string' && m.text.trim())
    .map((m: any) => ({ role: m.role, parts: [{ text: m.text.slice(0, 1500) }] }))
  if (!contents.length || contents.at(-1).role !== 'user') throw createError({ statusCode: 400, statusMessage: 'Thiếu câu hỏi' })

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': geminiApiKey },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents, generationConfig: { temperature: 0.6, maxOutputTokens: 600 } }),
  }).catch(() => null)
  if (!res || !res.ok || !res.body) {
    const code = res?.status === 429 ? 429 : 502
    throw createError({ statusCode: code, statusMessage: code === 429 ? 'Ớt đang bận trả lời nhiều người, thử lại sau ít phút nhé' : 'Ớt chưa kết nối được, thử lại sau nhé' })
  }

  // Đọc luồng SSE của Gemini ("data: {json}"), chỉ chuyển phần chữ về trình duyệt.
  const reader = res.body.getReader(), dec = new TextDecoder(), enc = new TextEncoder()
  let buf = ''
  const stream = new ReadableStream<Uint8Array>({
    async pull(ctrl) {
      const { done, value } = await reader.read()
      if (done) { ctrl.close(); return }
      buf += dec.decode(value, { stream: true })
      const lines = buf.split('\n'); buf = lines.pop() ?? ''
      for (const line of lines) {
        if (!line.startsWith('data:')) continue
        try {
          const j = JSON.parse(line.slice(5))
          const text = (j.candidates?.[0]?.content?.parts ?? []).map((p: any) => (p.thought ? '' : p.text ?? '')).join('')
          if (text) ctrl.enqueue(enc.encode(text))
        } catch { /* dòng chưa trọn vẹn: bỏ qua */ }
      }
    },
    cancel() { reader.cancel() },
  })
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setHeader(event, 'Cache-Control', 'no-store')
  return sendStream(event, stream)
})
