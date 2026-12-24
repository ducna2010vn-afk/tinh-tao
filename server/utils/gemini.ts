const COOL: Record<number, number> = { 429: 60_000, 500: 15_000, 502: 15_000, 503: 20_000, 504: 15_000, 401: 600_000, 403: 600_000 }
const NET_COOL = 15_000
const cool = new Map<string, number>()
let turn = 0

export function geminiKeys(): string[] {
  return String(useRuntimeConfig().geminiApiKey ?? '').split(/[\s,]+/).filter(Boolean)
}

export function geminiRoutes(models: string[], keys: string[], now = Date.now(), start = turn++): { model: string; key: string }[] {
  const ks = keys.length ? [...keys.slice(start % keys.length), ...keys.slice(0, start % keys.length)] : []
  const all = [...new Set(models.filter(Boolean))].flatMap(model => ks.map(key => ({ model, key })))
  const ready = all.filter(r => (cool.get(r.model + '|' + r.key) ?? 0) <= now)
  const resting = all.filter(r => !ready.includes(r)).sort((a, b) => cool.get(a.model + '|' + a.key)! - cool.get(b.model + '|' + b.key)!)
  return [...ready, ...resting]
}

export function restRoute(model: string, key: string, status: number | null, retryAfter?: string | null, now = Date.now()) {
  const ra = Number(retryAfter)
  const ms = status === null ? NET_COOL : ra > 0 ? ra * 1000 : COOL[status] ?? 0
  if (ms) cool.set(model + '|' + key, now + ms)
}

// Lý do hỏng được phép trả ra ngoài: chỉ model, mã và thời gian; không khoá, số khoá, nội dung Google hay URL.
export type GeminiFail = { model: string; code: string; ms: number }

export async function gemini(models: string[], op: 'generateContent' | 'streamGenerateContent', body: object, opt: { deadlineMs: number; tryMs: number }): Promise<{ res: Response | null; model?: string; tries: number; fails: GeminiFail[] }> {
  const end = Date.now() + opt.deadlineMs, payload = JSON.stringify(body)
  let last: Response | null = null, tries = 0
  const fails: GeminiFail[] = []
  const queue = geminiRoutes(models, geminiKeys())
  // Quá giờ, lỗi mạng hay 5xx thì đổi khoá cũng vô ích: thử model khác trước.
  const otherModelFirst = (model: string) => queue.sort((a, b) => Number(a.model === model) - Number(b.model === model))
  while (queue.length) {
    const { model, key } = queue.shift()!
    const left = end - Date.now()
    if (left < 1500) break
    tries++
    const started = Date.now()
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), Math.min(opt.tryMs, left))
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:${op}${op === 'streamGenerateContent' ? '?alt=sse' : ''}`, {
        method: 'POST', signal: ctl.signal, body: payload,
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      })
      if (res.ok) {
        clearTimeout(t)
        cool.delete(model + '|' + key)
        const rest = setTimeout(() => ctl.abort(), Math.max(1000, end - Date.now()))
        ;(rest as any).unref?.()
        return { res, model, tries, fails }
      }
      restRoute(model, key, res.status, res.headers.get('retry-after'))
      const err = await res.clone().json().then(j => j.error).catch(() => null)
      const why = err ? `${err.status} ${err.message}` : ''
      const tag = /^[A-Z_]{1,40}$/.test(err?.status) ? ` ${err.status}` : ''
      fails.push({ model, code: `${res.status}${tag}`, ms: Date.now() - started })
      clearTimeout(t)
      warn(model, key, `HTTP ${res.status} ${why}`, started)
      if (res.status === 400) return { res, model, tries, fails }
      if (res.status >= 500) otherModelFirst(model)
      last = res
      res.body?.cancel().catch(() => {})
    } catch (e: any) {
      clearTimeout(t)
      restRoute(model, key, null)
      const net = /^[A-Z_0-9]{1,40}$/.test(e?.cause?.code) ? ` ${e.cause.code}` : ''
      fails.push({ model, code: ctl.signal.aborted ? 'timeout' : `network${net}`, ms: Date.now() - started })
      warn(model, key, ctl.signal.aborted ? 'quá thời gian chờ' : `lỗi mạng ${e?.cause?.code ?? e?.message}`, started)
      otherModelFirst(model)
    }
  }
  console.error(`[gemini] KHÔNG có đường nào trả lời (${tries} lần thử)`)
  return { res: last, tries, fails }
}

// Google có khi nhắc lại nguyên khoá trong thông báo lỗi, phải che trước khi ghi nhật ký.
function warn(model: string, key: string, why: string, started: number) {
  const safe = why.replaceAll(key, '***').replace(/AIza[\w-]+/g, '***').slice(0, 200)
  console.warn(`[gemini] ${model} khoá#${geminiKeys().indexOf(key) + 1}: ${safe} (${Date.now() - started} ms)`)
}

export const resetGeminiRoutes = () => { cool.clear(); turn = 0 }
