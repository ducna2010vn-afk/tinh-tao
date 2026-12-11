// Mô hình người học (đề cương mục V–VIII): sáu nhóm thủ đoạn, Bayesian Knowledge Tracing và ba cách chọn tình huống.
// Dùng chung cho game (luyện thích ứng, hồ sơ năng lực), máy chủ (/admin) và chương trình mô phỏng người học ảo.

// Sáu nhóm thủ đoạn theo đề cương. Mỗi câu thuộc một nhóm, suy từ loại lừa (cat); câu hợp pháp cùng loại thuộc cùng nhóm,
// để mỗi nhóm có cả tin lừa lẫn tin thật (đo được phát hiện đúng và nghi nhầm trong từng nhóm).
// Nhóm 1 (hối thúc) là chiêu đi kèm hầu hết các vụ nên ít loại lừa xếp riêng vào đó.
export const TACTIC_LABEL = { 1: 'Hối thúc, ép thời gian', 2: 'Giả danh cơ quan, tổ chức', 3: 'Hứa lợi nhuận, quà, việc làm', 4: 'Đánh vào tình cảm, lòng tin', 5: 'Đòi OTP, mật khẩu, giấy tờ', 6: 'Đường dẫn, ứng dụng, chứng từ giả', 0: 'Chưa xếp nhóm' }
export const TACTICS = [1, 2, 3, 4, 5, 6]
// Nhãn dùng chung cho trang admin và các file xuất.
export const AGE_CODE = { '<13': 1, '13-17': 2, '18-59': 3, '60+': 4 }
// Mã tuổi giữ tên cũ, khoảng tuổi theo đề cương: <12, 12–17, 18–54, ≥55.
export const AGE_LABEL = { 1: 'Dưới 12', 2: '12–17', 3: '18–54', 4: 'Từ 55' }
export const KIND_LABEL = { choice: 'Trắc nghiệm', order: 'Sắp xếp', hotspot: 'Soi màn hình', inbox: 'Lướt hộp thư', call: 'Cuộc gọi', domain: 'Gác cổng tên miền', notify: 'Lướt thông báo', branch: 'Tình huống rẽ nhánh' }
const TACTIC_RULES = [ // luật đầu tiên khớp thắng
  [5, /OTP|thông tin cá nhân|SIM|Chiếm|Trộm|Thẻ giả|Dùng lén|danh tính|bảo mật tài khoản/i],
  [6, /link|mã độc|game|Bill|Giả người mua|điều khiển từ xa|Chuyển nhầm|ứng dụng/i],
  [2, /cơ quan|ngân hàng|nhà mạng|chạy án|công an|Giả mạo|rửa tiền|Bắt cóc|nhà trường/i],
  [3, /đầu tư|Góp vốn|Trúng thưởng|việc làm|tuyển dụng|Việc nhẹ|cờ bạc|cá độ|Cho vay|Bán đất|mua bán|Bán hàng/i],
  [4, /người thân|người quen|bạn bè|tình|Bói|Vay mượn|hụi|Thuê, mượn|lần hai|riêng tư/i],
]
// Một dòng nhật ký là một câu trả lời trong game: có mã câu, có đúng/sai, không phải sự kiện khác, không phải câu của bài đo.
// Dùng chung cho /admin, Hồ sơ và huy hiệu để mọi nơi đếm giống nhau.
export const isDecision = r => !!r.item && typeof r.correct === 'boolean' && !r.type && !r.phase
export const tacticOf = (cat, kind) => kind === 'domain' ? 6 : (TACTIC_RULES.find(([, re]) => re.test(cat ?? ''))?.[0] ?? 0)

// Kênh tiếp xúc: gộp cách viết khác nhau; câu không ghi kênh thì suy theo dạng câu.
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

// Bốn tham số BKT: P(L0) đã biết từ đầu, P(T) học được sau một lượt, P(S) lỡ tay sai dù đã biết, P(G) đoán đúng dù chưa biết.
// Đây là giá trị khởi đầu theo mức thường dùng trong tài liệu BKT. Khi đủ dữ liệu, máy chủ ước lượng lại bằng fitBkt (bên dưới)
// và game dùng bộ đã ước lượng (đề cương, kế hoạch bước 7: hiệu chỉnh tham số mô hình).
export const BKT = { L0: 0.3, T: 0.1, S: 0.1, G: 0.25, mastered: 0.95 }

// Log-likelihood của các chuỗi trả lời (mỗi chuỗi: một người × một nhóm thủ đoạn, theo thời gian) dưới một bộ tham số.
export function bktLogLik(seqs, p) {
  let ll = 0
  for (const seq of seqs) {
    let L = p.L0
    for (const ok of seq) {
      const pc = L * (1 - p.S) + (1 - L) * p.G // xác suất trả lời đúng trước khi thấy kết quả
      ll += Math.log(ok ? pc : 1 - pc)
      L = bktStep(L, ok, p)
    }
  }
  return ll
}
// Ước lượng 4 tham số bằng tìm lưới cực đại hóa likelihood (cách "brute force" phổ biến cho BKT, ổn định hơn EM với dữ liệu ít).
// Giới hạn S < 0,3 và G < 0,4 để tránh nghiệm thoái hóa (mô hình "biết" mà hay sai, hoặc "chưa biết" mà hay đúng).
// Chưa đủ dữ liệu thì giữ giá trị khởi đầu.
export const FIT_MIN = { answers: 300, seqs: 20 }
export function fitBkt(seqs) {
  seqs = seqs.filter(s => s.length >= 2)
  const answers = seqs.reduce((n, s) => n + s.length, 0)
  if (answers < FIT_MIN.answers || seqs.length < FIT_MIN.seqs) return { ...BKT, fitted: false, answers, seqs: seqs.length }
  // Nhiều dữ liệu thì lấy mẫu đều các chuỗi (tối đa khoảng 20.000 câu) để ước lượng chạy trong vài giây.
  if (answers > 20000) { const k = Math.ceil(answers / 20000); seqs = seqs.filter((_, i) => i % k === 0) }
  const range = (a, b, step) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => +(a + i * step).toFixed(3))
  const grid = (L0s, Ts, Ss, Gs, best) => {
    for (const L0 of L0s) for (const T of Ts) for (const S of Ss) for (const G of Gs) {
      if (S >= 0.3 || G >= 0.4 || S <= 0 || G <= 0 || L0 <= 0 || L0 >= 1 || T <= 0 || T >= 1) continue
      const ll = bktLogLik(seqs, { L0, T, S, G })
      if (ll > best.ll) best = { L0, T, S, G, ll }
    }
    return best
  }
  // Lưới thô rồi lưới mịn quanh điểm tốt nhất.
  let best = grid(range(0.05, 0.9, 0.05), range(0.02, 0.5, 0.04), range(0.02, 0.28, 0.04), range(0.05, 0.37, 0.04), { ll: -Infinity })
  const near = (v, w, s) => range(Math.max(0.01, v - w), Math.min(0.99, v + w), s)
  best = grid(near(best.L0, 0.05, 0.01), near(best.T, 0.04, 0.01), near(best.S, 0.04, 0.01), near(best.G, 0.04, 0.01), best)
  const base = bktLogLik(seqs, BKT)
  return { L0: best.L0, T: best.T, S: best.S, G: best.G, mastered: BKT.mastered, fitted: true, answers, seqs: seqs.length, ll: best.ll, llDefault: base }
}
// Chuỗi trả lời theo người × nhóm thủ đoạn, từ các dòng quyết định có { player, tactic, correct, t }.
export function bktSequences(decisions) {
  const m = new Map()
  for (const r of [...decisions].sort((a, b) => String(a.t ?? a.recv).localeCompare(String(b.t ?? b.recv)))) {
    if (!TACTICS.includes(r.tactic)) continue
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
// P(L) từng nhóm từ danh sách quyết định đã xếp theo thời gian ({ tactic, correct }). Nhóm chưa luyện giữ P(L0).
export function masteryOf(decisions, p = BKT) {
  const L = Object.fromEntries(TACTICS.map(t => [t, p.L0])), n = Object.fromEntries(TACTICS.map(t => [t, 0]))
  for (const d of decisions) if (L[d.tactic] != null) { L[d.tactic] = bktStep(L[d.tactic], d.correct, p); n[d.tactic]++ }
  return { L, n }
}

// Ba cách chọn nhóm thủ đoạn cho lượt tiếp theo (đề cương: cố định, ngẫu nhiên, thích ứng theo BKT).
// step: số lượt đã làm; L: P(L) hiện tại; rand: hàm ngẫu nhiên [0,1); pool: các nhóm có câu để luyện.
export const POLICIES = {
  fixed: (step, _L, _rand, pool = TACTICS) => pool[Math.floor(step / 4) % pool.length], // lần lượt từng nhóm, mỗi nhóm 4 câu liền
  random: (_step, _L, rand, pool = TACTICS) => pool[Math.floor(rand() * pool.length)],
  // Ưu tiên nhóm có P(L) thấp nhất; nhóm đã thành thạo chỉ quay lại khi mọi nhóm đều đã thành thạo. Hòa thì chọn ngẫu nhiên.
  adaptive: (_step, L, rand, pool = TACTICS, p = BKT) => {
    const open = pool.filter(t => L[t] < p.mastered), cand = open.length ? open : pool
    const min = Math.min(...cand.map(t => L[t])), best = cand.filter(t => L[t] - min < 1e-9)
    return best[Math.floor(rand() * best.length)]
  },
}
