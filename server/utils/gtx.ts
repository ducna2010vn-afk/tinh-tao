const URL_RE = /(?:https?:\/\/)?[\w-]+(?:\.[a-z][\w-]*)+(?:\/[\w./-]*)?/gi
const NUM_RE = /\{#\}/g

function guard(s: string) {
  const links: string[] = []
  let k = 0
  const t = s
    .replace(URL_RE, m => (/\.[a-z]{2,}/i.test(m) && !/^\d/.test(m) ? `{L${links.push(m) - 1}}` : m))
    .replace(NUM_RE, () => `{${k++}}`)
    .replace(/\n/g, ' {n} ')
  return { t, links }
}
function unguard(s: string, links: string[]) {
  return s
    .replace(/\s*\{\s*n\s*\}\s*/gi, '\n')
    .replace(/\{\s*L\s*(\d+)\s*\}/gi, (_, i) => links[+i] ?? '')
    .replace(/\{\s*(\d+)\s*\}/g, '{#}')
    .trim()
}
let coolUntil = 0
async function call(text: string, tries = 4, wait = 15_000): Promise<string> {
  for (let a = 0; a < tries && Date.now() >= coolUntil; a++) {
    const r = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=vi&tl=en&dt=t', { method: 'POST', body: new URLSearchParams({ q: text }), signal: AbortSignal.timeout(wait) }).catch(() => null)
    if (r?.ok) { const j: any = await r.json(); return (j?.[0] ?? []).map((x: any) => x?.[0] ?? '').join('') }
    if (r && (r.status === 429 || r.status === 403)) { coolUntil = Date.now() + 60_000; break }
    await new Promise(res => setTimeout(res, 1500 * (a + 1)))
  }
  throw new Error('Không gọi được dịch máy')
}
export async function gtx(lines: string[]): Promise<(string | null)[]> {
  const g = lines.map(guard)
  const got = (await call(g.map(x => x.t).join('\n'))).split('\n')
  if (got.length === lines.length) return got.map((s, i) => unguard(s, g[i]!.links))
  // Google gộp/tách dòng: dịch lại từng câu, 4 câu song song, một lần thử, lỗi là bỏ phần còn lại
  const out: (string | null)[] = []
  let ok = true
  for (let i = 0; i < g.length; i += 4) {
    const part = g.slice(i, i + 4)
    out.push(...(ok ? await Promise.all(part.map(x => call(x.t, 1, 8000).then(s => unguard(s, x.links)).catch(() => { ok = false; return null }))) : part.map(() => null)))
  }
  return out
}
