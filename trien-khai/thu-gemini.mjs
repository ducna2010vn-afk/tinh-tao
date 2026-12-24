// Thử Gemini ngay trong container app; chỉ in mã lỗi và thời gian, không in khoá. Cách chạy: trien-khai/README.md
const keys = (process.env.NUXT_GEMINI_API_KEY ?? '').split(/[\s,]+/).filter(Boolean)
const models = [process.env.NUXT_GEMINI_CHAT_MODEL || process.env.NUXT_GEMINI_MODEL || 'gemini-3.5-flash-lite', process.env.NUXT_GEMINI_FALLBACK_MODEL || 'gemini-3.1-flash-lite']
console.log(`${keys.length} khoá, model: ${models.join(', ')}`)
for (const model of models) for (const [i, key] of keys.entries()) {
  const t = Date.now()
  let kq
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', signal: AbortSignal.timeout(30_000),
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts: [{ text: 'Chào' }] }] }),
    })
    const e = res.ok ? null : (await res.json().catch(() => null))?.error
    kq = `${res.status} ${e ? `${e.status} ${String(e.message).replaceAll(key, '***').replace(/AIza[\w-]+/g, '***').slice(0, 200)}` : 'OK'}`
  } catch (e) { kq = `lỗi mạng ${e.cause?.code ?? e.name}` }
  console.log(`${model} khoá#${i + 1}: ${kq} (${Date.now() - t} ms)`)
}
