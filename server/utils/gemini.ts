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

export async function gemini(models: string[], op: 'generateContent' | 'streamGenerateContent', body: object, opt: { deadlineMs: number; tryMs: number }): Promise<{ res: Response | null; model?: string; tries: number }> {
  const end = Date.now() + opt.deadlineMs, payload = JSON.stringify(body)
  let last: Response | null = null, tries = 0
  for (const { model, key } of geminiRoutes(models, geminiKeys())) {
    const left = end - Date.now()
    if (left < 1500) break
    tries++
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), Math.min(opt.tryMs, left))
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:${op}${op === 'streamGenerateContent' ? '?alt=sse' : ''}`, {
        method: 'POST', signal: ctl.signal, body: payload,
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      })
      clearTimeout(t)
      if (res.ok) {
        cool.delete(model + '|' + key)
        const rest = setTimeout(() => ctl.abort(), Math.max(1000, end - Date.now()))
        ;(rest as any).unref?.()
        return { res, model, tries }
      }
      restRoute(model, key, res.status, res.headers.get('retry-after'))
      if (res.status === 400) return { res, model, tries }
      last = res
      res.body?.cancel().catch(() => {})
    } catch {
      clearTimeout(t)
      restRoute(model, key, null)
    }
  }
  return { res: last, tries }
}

export const resetGeminiRoutes = () => { cool.clear(); turn = 0 }
