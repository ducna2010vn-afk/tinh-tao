// Phân tích dữ liệu nghiên cứu từ nhật ký sự kiện: dùng chung cho trang admin và các file xuất (CSV, SPSS .sav).
import { sdt } from './sdt.js'

export const AGE_CODE = { '<13': 1, '13-17': 2, '18-59': 3, '60+': 4 }
// Mã tuổi giữ tên cũ, khoảng tuổi theo đề cương: <12, 12–17, 18–54, ≥55.
export const AGE_LABEL = { 1: 'Dưới 12', 2: '12–17', 3: '18–54', 4: 'Từ 55' }
export const KINDS = ['choice', 'order', 'hotspot', 'inbox', 'call', 'domain', 'notify', 'branch']
export const KIND_LABEL = { choice: 'Trắc nghiệm', order: 'Sắp xếp', hotspot: 'Soi màn hình', inbox: 'Lướt hộp thư', call: 'Cuộc gọi', domain: 'Gác cổng tên miền', notify: 'Lướt thông báo', branch: 'Tình huống rẽ nhánh' }
export const MODES = ['bai', 'sua-sai', 'on-tap', 'mot-mang', 'ba-mang', 'vi-tien', 'gac-cong', 'mini-thongbao', 'thich-ung']
export const MODE_LABEL = { bai: 'Bài học', 'sua-sai': 'Sửa sai', 'on-tap': 'Ôn câu sai', 'mot-mang': 'Một mạng', 'ba-mang': 'Ba mạng', 'vi-tien': 'Ví tiền', 'gac-cong': 'Gác cổng', 'mini-thongbao': 'Lướt thông báo', 'thich-ung': 'Luyện theo năng lực' }
export const CHAPTER_LABEL = { 1: 'Ở nhà', 2: 'Ngân hàng', 3: 'Mua sắm', 4: 'Gia đình', 5: 'Mạng xã hội', 6: 'Kiếm tiền' }

import { TACTIC_LABEL, tacticOf, channelOf, BKT, bktTrace, isDecision } from '../../app/utils/bkt.js'
import { mean, sd } from './research.js'
export { TACTIC_LABEL, tacticOf, channelOf, BKT, bktTrace, isDecision }

// Theo từng người, từng nhóm thủ đoạn 1–6: P(L) cuối cùng và số câu cần để đạt ngưỡng thành thạo.
function bktByPlayer(dec, p = BKT) {
  const out = new Map()
  for (const r of [...dec].sort(byTime)) {
    if (!(r.tactic >= 1 && r.tactic <= 6)) continue
    const k = r.player + '|' + r.tactic
    if (!out.has(k)) out.set(k, { player: r.player, tactic: r.tactic, answers: [] })
    out.get(k).answers.push(r.correct)
  }
  return [...out.values()].map(v => ({ ...v, ...bktTrace(v.answers, p) }))
}

const num = v => (Number.isFinite(v) ? v : null)
export const median = a => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); if (!s.length) return null; const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
const day = r => String(r.t ?? r.recv ?? '').slice(0, 10)
const byTime = (a, b) => String(a.t ?? a.recv).localeCompare(String(b.t ?? b.recv))

export const isSession = r => r.type === 'session'

// Phát hiện tín hiệu: lừa đảo = tín hiệu. Hit = nhận ra lừa đảo; FA = nghi nhầm tình huống thật.
export function signal(rows) {
  const scam = rows.filter(r => r.scam === true), real = rows.filter(r => r.scam === false)
  const hits = scam.filter(r => r.correct).length, fas = real.filter(r => !r.correct).length
  const s = sdt(hits, scam.length, fas, real.length)
  return { n: rows.length, acc: rows.length ? rows.filter(r => r.correct).length / rows.length : null, hits, misses: scam.length - hits, fas, crs: real.length - fas, nScam: scam.length, nReal: real.length, ...s }
}
export function group(rows, key, label = {}) {
  const m = new Map()
  for (const r of rows) { const k = r[key] ?? '?'; if (!m.has(k)) m.set(k, []); m.get(k).push(r) }
  return [...m].map(([k, v]) => ({ key: String(k), label: label[k] ?? String(k), ...signal(v), rt: median(v.map(r => r.rtMs)) }))
    .sort((a, b) => String(a.key).localeCompare(String(b.key), 'vi', { numeric: true }))
}

// Tương quan Pearson (dùng cho point-biserial: một biến 0/1).
function corr(x, y) {
  const n = x.length; if (n < 3) return null
  const mx = mean(x), my = mean(y); let sxy = 0, sxx = 0, syy = 0
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2 }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : null
}

// Tổng hợp theo người chơi: một dòng mỗi người (dạng "rộng" cho SPSS: ANOVA theo tuổi, tương quan, hồi quy…).
export function players(all, p = BKT) {
  const dec = all.filter(isDecision), ses = all.filter(isSession), help = all.filter(r => r.type === 'help')
  const ids = [...new Set(all.map(r => r.player))].sort()
  const bkt = bktByPlayer(dec, p)
  return ids.map(id => {
    const mine = dec.filter(r => r.player === id).sort(byTime)
    const first = mine.filter(r => (r.attempt ?? 1) === 1)
    const s = signal(mine), sf = signal(first)
    const half = Math.floor(mine.length / 2)
    const early = signal(mine.slice(0, Math.min(10, half))), late = signal(mine.slice(Math.max(half, mine.length - 10)))
    const sess = ses.filter(r => r.player === id), any = all.find(r => r.player === id) ?? {}
    const days = new Set(all.filter(r => r.player === id).map(day))
    const row = {
      player: id, age: AGE_CODE[any.age] ?? null, n: mine.length, acc: s.acc, hitRate: s.hitRate, faRate: s.faRate, dprime: s.d, c: s.c,
      accFirst: sf.acc, dFirst: sf.d, accEarly: early.acc, accLate: late.acc, learnGain: early.acc != null && late.acc != null && mine.length >= 20 ? late.acc - early.acc : null,
      rtMed: median(mine.map(r => r.rtMs)), rtMean: mean(mine.map(r => r.rtMs)), rtSd: sd(mine.map(r => r.rtMs)),
      rtCorrect: median(mine.filter(r => r.correct).map(r => r.rtMs)), rtWrong: median(mine.filter(r => !r.correct).map(r => r.rtMs)),
      timeouts: mine.filter(r => r.timeout).length, helps: help.filter(r => r.player === id).length,
      accHelped: signal(mine.filter(r => r.advice)).acc, sessions: sess.length, wins: sess.filter(r => r.outcome === 'win').length, losses: sess.filter(r => r.outcome === 'lose').length, quits: sess.filter(r => r.outcome === 'quit').length,
      playMin: sess.reduce((x, r) => x + (r.durMs ?? 0), 0) / 60000, days: days.size, firstDay: [...days].sort()[0] ?? '', lastDay: [...days].sort().at(-1) ?? '',
      slow: mine.some(r => r.slow) ? 1 : 0, bigText: any.size && any.size !== 'md' ? 1 : 0, touch: any.touch == null ? null : any.touch ? 1 : 0,
    }
    for (let ch = 1; ch <= 6; ch++) row[`accCh${ch}`] = signal(mine.filter(r => r.chapter === ch)).acc
    for (const k of KINDS) row[`acc_${k}`] = signal(mine.filter(r => r.kind === k)).acc
    const myBkt = bkt.filter(b => b.player === id)
    for (let t = 1; t <= 6; t++) row[`bkt${t}`] = myBkt.find(b => b.tactic === t)?.L ?? null
    row.bktMastered = myBkt.filter(b => b.L >= p.mastered).length
    row.bktMean = mean(myBkt.map(b => b.L))
    return row
  })
}

// Phân tích câu hỏi: độ khó p (tỉ lệ đúng lần đầu), độ phân biệt (tương quan câu – tổng đã hiệu chỉnh), thời gian.
export function items(all) {
  const dec = all.filter(isDecision).filter(r => (r.attempt ?? 1) === 1)
  const tot = new Map()
  for (const r of dec) { const t = tot.get(r.player) ?? [0, 0]; t[0] += r.correct ? 1 : 0; t[1]++; tot.set(r.player, t) }
  const m = new Map()
  for (const r of dec) { if (!m.has(r.item)) m.set(r.item, []); m.get(r.item).push(r) }
  return [...m].map(([id, v]) => {
    const x = [], y = []
    for (const r of v) { const [c, n] = tot.get(r.player); if (n > 1) { x.push(r.correct ? 1 : 0); y.push((c - (r.correct ? 1 : 0)) / (n - 1)) } }
    const p = v.filter(r => r.correct).length / v.length
    const disc = corr(x, y)
    const flag = v.length < 10 ? '' : p > 0.95 ? 'Quá dễ' : p < 0.2 ? 'Quá khó' : disc != null && disc < 0.1 ? 'Phân biệt kém' : ''
    return { item: id, kind: v[0].kind, chapter: v[0].chapter ?? null, scam: v[0].scam, n: v.length, p, disc, rt: median(v.map(r => r.rtMs)), timeouts: v.filter(r => r.timeout).length, flag }
  }).sort((a, b) => a.p - b.p)
}

// Ma trận câu trả lời người × câu (lần đầu, 1 đúng / 0 sai / trống chưa gặp): cho IRT, Cronbach alpha, KR-20 trong SPSS.
export function matrix(all, minN = 1) {
  const dec = all.filter(isDecision).filter(r => (r.attempt ?? 1) === 1)
  const cnt = new Map(); for (const r of dec) cnt.set(r.item, (cnt.get(r.item) ?? 0) + 1)
  const cols = [...cnt].filter(([, n]) => n >= minN).map(([k]) => k).sort()
  const ids = [...new Set(dec.map(r => r.player))].sort()
  const cell = new Map(); for (const r of dec) { const k = r.player + '|' + r.item; if (!cell.has(k)) cell.set(k, r.correct ? 1 : 0) }
  const age = new Map(dec.map(r => [r.player, AGE_CODE[r.age] ?? null]))
  return { cols, rows: ids.map(id => [id, age.get(id), ...cols.map(c => cell.get(id + '|' + c) ?? null)]) }
}

// Đường cong học: gộp theo thứ tự quyết định của mỗi người (1–10, 11–20, …).
export function learning(all, bin = 10, maxBins = 10) {
  const dec = all.filter(isDecision), by = new Map()
  for (const r of dec) { if (!by.has(r.player)) by.set(r.player, []); by.get(r.player).push(r) }
  const bins = Array.from({ length: maxBins }, () => [])
  for (const v of by.values()) v.sort(byTime).forEach((r, i) => { const b = Math.floor(i / bin); if (b < maxBins) bins[b].push(r) })
  return bins.map((v, b) => ({ from: b * bin + 1, to: (b + 1) * bin, players: new Set(v.map(r => r.player)).size, ...signal(v) })).filter(b => b.n)
}

export function rtHistogram(all, edges = [0, 2, 4, 6, 8, 10, 15, 20, 30, 60]) {
  const rts = all.filter(isDecision).map(r => r.rtMs / 1000).filter(Number.isFinite)
  return edges.map((lo, i) => { const hi = edges[i + 1] ?? Infinity; const v = rts.filter(t => t >= lo && t < hi); return { lo, hi: Number.isFinite(hi) ? hi : null, n: v.length } })
}

// Mỗi nhóm thủ đoạn: bao nhiêu người đã luyện, P(L) trung bình, bao nhiêu người đạt thành thạo và sau trung vị bao nhiêu câu.
function bktSummary(dec, p) {
  const b = bktByPlayer(dec, p)
  return [1, 2, 3, 4, 5, 6].map(t => {
    const v = b.filter(x => x.tactic === t)
    return { tactic: t, label: TACTIC_LABEL[t], players: v.length, answers: v.reduce((s, x) => s + x.n, 0), meanL: mean(v.map(x => x.L)), mastered: v.filter(x => x.L >= p.mastered).length, toMaster: median(v.map(x => x.toMaster ?? NaN)) }
  })
}

export function overview(all, p = BKT) {
  const dec = all.filter(isDecision), ses = all.filter(isSession), help = all.filter(r => r.type === 'help')
  const ids = [...new Set(all.map(r => r.player))]
  const daysBy = new Map(); for (const r of all) { if (!daysBy.has(r.player)) daysBy.set(r.player, new Set()); daysBy.get(r.player).add(day(r)) }
  const perDay = new Map(); for (const r of dec) { const d = day(r); const e = perDay.get(d) ?? { day: d, n: 0, players: new Set() }; e.n++; e.players.add(r.player); perDay.set(d, e) }
  const lessons = ses.filter(r => r.mode === 'bai')
  return {
    players: ids.length, decisions: dec.length, sessions: ses.length,
    perPlayer: ids.length ? dec.length / ids.length : null, returning: [...daysBy.values()].filter(s => s.size >= 2).length,
    overall: signal(dec), first: signal(dec.filter(r => (r.attempt ?? 1) === 1)), retry: signal(dec.filter(r => (r.attempt ?? 1) > 1)),
    rtMed: median(dec.map(r => r.rtMs)), timeouts: dec.filter(r => r.timeout).length, calls: dec.filter(r => r.kind === 'call').length,
    lessonWin: lessons.length ? lessons.filter(r => r.outcome === 'win').length / lessons.length : null, quitRate: ses.length ? ses.filter(r => r.outcome === 'quit').length / ses.length : null,
    sessionMin: median(ses.map(r => (r.durMs ?? NaN) / 60000)),
    help: { n: help.length, withAdvice: signal(dec.filter(r => r.advice)), without: signal(dec.filter(r => !r.advice && r.kind && ['hotspot', 'inbox', 'call'].includes(r.kind))), advice: group(help.map(h => ({ ...h, correct: true })), 'advice').map(a => ({ key: a.key, n: a.n })) },
    days: [...perDay.values()].sort((a, b) => a.day.localeCompare(b.day)).slice(-30).map(e => ({ day: e.day, n: e.n, players: e.players.size })),
    byAge: group(dec, 'age'), byChapter: group(dec, 'chapter', CHAPTER_LABEL), byKind: group(dec, 'kind', KIND_LABEL), byMode: group(dec, 'mode', MODE_LABEL),
    byDiff: group(dec.filter(r => r.diff != null), 'diff'), byScam: group(dec, 'scam', { true: 'Lừa đảo', false: 'Tình huống thật' }),
    byTactic: group(dec, 'tactic', TACTIC_LABEL), byChannel: group(dec, 'channelName'),
    bkt: bktSummary(dec, p), bktParams: p,
    learning: learning(all), rtHist: rtHistogram(all), items: items(all),
  }
}
export { num }
