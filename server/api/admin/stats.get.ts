import { sdt } from '../../utils/sdt.js'
// Thống kê cho trang admin: số người chơi, độ chính xác, d′ và c theo nhóm, độ khó từng câu, hiệu quả hỏi người thân.
const median = (a: number[]) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]! }
const signal = (rows: any[]) => {
  const scam = rows.filter(r => r.scam === true), real = rows.filter(r => r.scam === false)
  return { n: rows.length, acc: rows.length ? rows.filter(r => r.correct).length / rows.length : null, ...sdt(scam.filter(r => r.correct).length, scam.length, real.filter(r => !r.correct).length, real.length) }
}
const group = (rows: any[], key: string) => {
  const m = new Map<string, any[]>()
  for (const r of rows) { const k = String(r[key] ?? '?'); m.set(k, [...(m.get(k) ?? []), r]) }
  return [...m].map(([k, v]) => ({ key: k, ...signal(v), rt: median(v.map(r => r.rtMs).filter(Number.isFinite)) })).sort((a, b) => a.key.localeCompare(b.key, 'vi', { numeric: true }))
}
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const all = await readEvents()
  const dec = all.filter(r => r.item && typeof r.correct === 'boolean' && r.type !== 'help')
  const help = all.filter(r => r.type === 'help')
  const days = new Map<string, number>()
  for (const r of dec) { const d = String(r.t ?? r.recv).slice(0, 10); days.set(d, (days.get(d) ?? 0) + 1) }
  return {
    players: new Set(all.map(r => r.player)).size, decisions: dec.length, overall: signal(dec),
    byAge: group(dec, 'age'), byChapter: group(dec, 'chapter'), byKind: group(dec, 'kind'), byMode: group(dec, 'mode'),
    items: group(dec, 'item').sort((a, b) => (a.acc ?? 0) - (b.acc ?? 0)),
    help: { n: help.length, advice: group(help.map(h => ({ ...h, correct: true })), 'advice').map(a => ({ key: a.key, n: a.n })) },
    days: [...days].sort().slice(-14).map(([day, n]) => ({ day, n })),
  }
})
