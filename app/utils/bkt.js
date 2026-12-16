
export const TACTIC_LABEL = { 1: 'Hối thúc, ép thời gian', 2: 'Giả danh cơ quan, tổ chức', 3: 'Hứa lợi nhuận, quà, việc làm', 4: 'Đánh vào tình cảm, lòng tin', 5: 'Đòi OTP, mật khẩu, giấy tờ', 6: 'Đường dẫn, ứng dụng, chứng từ giả', 0: 'Chưa xếp nhóm' }
export const TACTICS = [1, 2, 3, 4, 5, 6]
export const AGE_CODE = { '<13': 1, '13-17': 2, '18-59': 3, '60+': 4 }
export const AGE_LABEL = { 1: 'Dưới 12', 2: '12–17', 3: '18–54', 4: 'Từ 55' }
export const KIND_LABEL = { choice: 'Trắc nghiệm', order: 'Sắp xếp', hotspot: 'Soi màn hình', inbox: 'Lướt hộp thư', call: 'Cuộc gọi', domain: 'Gác cổng tên miền', notify: 'Lướt thông báo', branch: 'Tình huống rẽ nhánh' }
const TACTIC_RULES = [
  [5, /OTP|thông tin cá nhân|SIM|Chiếm|Trộm|Thẻ giả|Dùng lén|danh tính|bảo mật tài khoản/i],
  [6, /link|mã độc|game|Bill|Giả người mua|điều khiển từ xa|Chuyển nhầm|ứng dụng/i],
  [2, /cơ quan|ngân hàng|nhà mạng|chạy án|công an|Giả mạo|rửa tiền|Bắt cóc|nhà trường/i],
  [3, /đầu tư|Góp vốn|Trúng thưởng|việc làm|tuyển dụng|Việc nhẹ|cờ bạc|cá độ|Cho vay|Bán đất|mua bán|Bán hàng/i],
  [4, /người thân|người quen|bạn bè|tình|Bói|Vay mượn|hụi|Thuê, mượn|lần hai|riêng tư/i],
]
export const isDecision = r => !!r.item && typeof r.correct === 'boolean' && !r.type && !r.phase
export const tacticOf = (cat, kind) => kind === 'domain' ? 6 : (TACTIC_RULES.find(([, re]) => re.test(cat ?? ''))?.[0] ?? 0)

export function channelOf(r) {
  const c = String(r.channel ?? '').toLowerCase()
  if (/zalo/.test(c)) return 'Zalo'
  if (/messenger|facebook|fanpage|telegram|tiktok|mxh/.test(c)) return 'Mạng xã hội'
  if (/sms/.test(c)) return 'SMS'
  if (/mail/.test(c)) return 'Email'
  if (/video|gọi/.test(c) || ['call', 'branch'].includes(r.kind)) return 'Cuộc gọi'
  if (r.kind === 'domain') return 'Đường dẫn, trang web'
  if (r.kind === 'notify' || /app/.test(c)) return 'Ứng dụng, thông báo'
  if (['inbox', 'hotspot'].includes(r.kind)) return 'Tin nhắn (khác)'
  return 'Không gắn kênh'
}

export const BKT = { L0: 0.3, T: 0.1, S: 0.1, G: 0.25, mastered: 0.95 }

export function bktLogLik(seqs, p) {
  let ll = 0
  for (const seq of seqs) {
    let L = p.L0
    for (const ok of seq) {
      const pc = L * (1 - p.S) + (1 - L) * p.G
      ll += Math.log(ok ? pc : 1 - pc)
      L = bktStep(L, ok, p)
    }
  }
  return ll
}
export const FIT_MIN = { answers: 300, seqs: 20 }
export function fitBkt(seqs) {
  seqs = seqs.filter(s => s.length >= 2)
  const answers = seqs.reduce((n, s) => n + s.length, 0)
  if (answers < FIT_MIN.answers || seqs.length < FIT_MIN.seqs) return { ...BKT, fitted: false, answers, seqs: seqs.length }
  if (answers > 20000) { const k = Math.ceil(answers / 20000); seqs = seqs.filter((_, i) => i % k === 0) }
  const range = (a, b, step) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => +(a + i * step).toFixed(3))
  const grid = (L0s, Ts, Ss, Gs, best) => {
    for (const L0 of L0s) for (const T of Ts) for (const S of Ss) for (const G of Gs) {
      if (S > 0.3 || G > 0.35 || S <= 0 || G <= 0 || L0 <= 0 || L0 >= 1 || T <= 0 || T >= 1) continue
      const ll = bktLogLik(seqs, { L0, T, S, G })
      if (ll > best.ll) best = { L0, T, S, G, ll }
    }
    return best
  }
  let best = grid(range(0.05, 0.9, 0.05), range(0.02, 0.5, 0.04), range(0.02, 0.28, 0.04), range(0.05, 0.37, 0.04), { ll: -Infinity })
  const near = (v, w, s) => range(Math.max(0.01, v - w), Math.min(0.99, v + w), s)
  best = grid(near(best.L0, 0.05, 0.01), near(best.T, 0.04, 0.01), near(best.S, 0.04, 0.01), near(best.G, 0.04, 0.01), best)
  const base = bktLogLik(seqs, BKT)
  return { L0: best.L0, T: best.T, S: best.S, G: best.G, mastered: BKT.mastered, fitted: true, answers, seqs: seqs.length, ll: best.ll, llDefault: base }
}
export function bktSequences(decisions) {
  const m = new Map()
  for (const r of [...decisions].sort((a, b) => String(a.t ?? a.recv).localeCompare(String(b.t ?? b.recv)))) {
    if (!TACTICS.includes(r.tactic) || r.scam === false) continue
    const k = r.player + '|' + r.tactic
    if (!m.has(k)) m.set(k, [])
    m.get(k).push(r.correct)
  }
  return [...m.values()]
}
export function bktStep(L, ok, p = BKT) {
  const post = ok ? L * (1 - p.S) / (L * (1 - p.S) + (1 - L) * p.G) : L * p.S / (L * p.S + (1 - L) * (1 - p.G))
  return post + (1 - post) * p.T
}
export function bktTrace(answers, p = BKT) {
  let L = p.L0, toMaster = null
  answers.forEach((ok, i) => { L = bktStep(L, ok, p); if (toMaster == null && L >= p.mastered) toMaster = i + 1 })
  return { L, toMaster, n: answers.length }
}
export function masteryOf(decisions, p = BKT) {
  const L = Object.fromEntries(TACTICS.map(t => [t, p.L0])), n = Object.fromEntries(TACTICS.map(t => [t, 0]))
  for (const d of decisions) if (L[d.tactic] != null && d.scam !== false) { L[d.tactic] = bktStep(L[d.tactic], d.correct, p); n[d.tactic]++ }
  return { L, n }
}

export const POLICIES = {
  fixed: (step, _L, _rand, pool = TACTICS) => pool[Math.floor(step / 4) % pool.length],
  random: (_step, _L, rand, pool = TACTICS) => pool[Math.floor(rand() * pool.length)],
  adaptive: (_step, L, rand, pool = TACTICS, p = BKT) => {
    const open = pool.filter(t => L[t] < p.mastered), cand = open.length ? open : pool
    const min = Math.min(...cand.map(t => L[t])), best = cand.filter(t => L[t] - min < 1e-9)
    return best[Math.floor(rand() * best.length)]
  },
}
