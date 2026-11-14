// Phân tích cho pha 2 (thực nghiệm có nhóm đối chứng), theo đề cương mục VI.
// Trang admin hiện số liệu mô tả, kiểm định t và ANOVA hỗn hợp Nhóm × Thời điểm; file xuất dùng để chạy lại trong SPSS.
import { sdt } from './sdt.js'

const fin = a => a.filter(Number.isFinite)
export const mean = a => { const s = fin(a); return s.length ? s.reduce((x, y) => x + y, 0) / s.length : null }
export const sd = a => { const s = fin(a); if (s.length < 2) return null; const m = mean(s); return Math.sqrt(s.reduce((x, y) => x + (y - m) ** 2, 0) / (s.length - 1)) }

// Hàm beta không đầy đủ chuẩn hóa (liên phân số, Numerical Recipes) → giá trị p hai phía của phân phối t.
function lgamma(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]
  let y = x, tmp = x + 5.5, ser = 1.000000000190015
  tmp -= (x + 0.5) * Math.log(tmp)
  for (const k of c) ser += k / ++y
  return -tmp + Math.log(2.5066282746310005 * ser / x)
}
function betacf(a, b, x) {
  let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap
  if (Math.abs(d) < 1e-30) d = 1e-30
  d = 1 / d; let h = d
  for (let m = 1; m <= 200; m++) {
    const m2 = 2 * m
    let aa = m * (b - m) * x / ((qam + m2) * (a + m2))
    d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2))
    d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d
    const del = d * c; h *= del
    if (Math.abs(del - 1) < 3e-12) break
  }
  return h
}
function ibeta(a, b, x) {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x))
  return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b
}
export const tP = (t, df) => ibeta(df / 2, 0.5, df / (df + t * t)) // p hai phía
export const fP = (F, d1, d2) => F > 0 ? ibeta(d2 / 2, d1 / 2, d2 / (d2 + d1 * F)) : 1 // P(F > giá trị quan sát)

// ANOVA hỗn hợp hai yếu tố (đề cương mục VI): Nhóm (giữa người) × Thời điểm (lặp lại trong người).
// rows: mỗi người { group, v: [giá trị ở từng lần đo] }; chỉ người có đủ mọi lần đo.
// shortcut: giả định cầu (sphericity), chưa hiệu chỉnh Greenhouse–Geisser; khi Mauchly có ý nghĩa thì đọc bảng hiệu chỉnh trong SPSS.
export function mixedAnova(rows) {
  rows = rows.filter(r => r.v.every(Number.isFinite))
  const groups = [...new Set(rows.map(r => r.group))], N = rows.length, k = rows[0]?.v.length ?? 0, G = groups.length
  if (G < 2 || N - G < 1 || k < 2) return null
  const all = rows.flatMap(r => r.v), gm = mean(all), sq = x => x * x
  const sub = rows.map(r => mean(r.v)), byG = g => rows.filter(r => r.group === g)
  const tMean = j => mean(rows.map(r => r.v[j]))
  const ssTotal = all.reduce((s, x) => s + sq(x - gm), 0)
  const ssSubj = k * sub.reduce((s, m) => s + sq(m - gm), 0)
  const ssGroup = k * groups.reduce((s, g) => s + byG(g).length * sq(mean(byG(g).flatMap(r => r.v)) - gm), 0)
  const ssTime = N * Array.from({ length: k }, (_, j) => sq(tMean(j) - gm)).reduce((a, b) => a + b, 0)
  const ssCells = groups.reduce((s, g) => s + Array.from({ length: k }, (_, j) => byG(g).length * sq(mean(byG(g).map(r => r.v[j])) - gm)).reduce((a, b) => a + b, 0), 0)
  const ssGxT = ssCells - ssGroup - ssTime
  // Hiệu ứng Thời điểm theo Type III như SPSS: trung bình các nhóm không trọng số (hai nhóm khác cỡ thì khác cách trên).
  const um = Array.from({ length: k }, (_, j) => mean(groups.map(g => mean(byG(g).map(r => r.v[j])))))
  const ssTime3 = (G * G / groups.reduce((s, g) => s + 1 / byG(g).length, 0)) * um.reduce((s, m) => s + sq(m - mean(um)), 0)
  const errB = ssSubj - ssGroup, errW = ssTotal - ssSubj - ssTime - ssGxT
  const dfB = N - G, dfW = (N - G) * (k - 1)
  const eff = (ss, df, err, dfe) => { const F = err > 0 ? (ss / df) / (err / dfe) : null; return { F, df1: df, df2: dfe, p: F == null ? null : fP(F, df, dfe), eta: ss + err > 0 ? ss / (ss + err) : null } }
  return { n: N, group: eff(ssGroup, G - 1, errB, dfB), time: eff(ssTime3, k - 1, errW, dfW), inter: eff(ssGxT, (G - 1) * (k - 1), errW, dfW) }
}
// t-test Welch hai nhóm độc lập và t-test cặp; kèm hệ số ảnh hưởng d của Cohen.
export function welch(a, b) {
  a = fin(a); b = fin(b)
  if (a.length < 2 || b.length < 2) return null
  const va = sd(a) ** 2 / a.length, vb = sd(b) ** 2 / b.length
  if (!(va + vb)) return null
  const t = (mean(a) - mean(b)) / Math.sqrt(va + vb), df = (va + vb) ** 2 / (va ** 2 / (a.length - 1) + vb ** 2 / (b.length - 1))
  const pooled = Math.sqrt(((a.length - 1) * sd(a) ** 2 + (b.length - 1) * sd(b) ** 2) / (a.length + b.length - 2))
  return { t, df, p: tP(t, df), d: pooled ? (mean(a) - mean(b)) / pooled : null }
}
export function paired(a, b) {
  const diff = a.map((x, i) => b[i] - x).filter(Number.isFinite)
  if (diff.length < 2 || !sd(diff)) return null
  const t = mean(diff) / (sd(diff) / Math.sqrt(diff.length)), df = diff.length - 1
  return { t, df, p: tP(t, df), d: mean(diff) / sd(diff), n: diff.length, gain: mean(diff) }
}

// ---- Thực nghiệm ----
export const PHASES = ['pre', 'post1', 'post2']
export const PHASE_LABEL = { pre: 'Đo trước', post1: 'Ngay sau', post2: 'Sau 2 tuần' }
export const GROUP_LABEL = { game: 'Trò chơi (can thiệp)', doc: 'Đọc tài liệu (đối chứng)' }
const scoreOf = rows => {
  const scam = rows.filter(r => r.scam === true), real = rows.filter(r => r.scam === false)
  const hits = scam.filter(r => r.correct).length, fas = real.filter(r => !r.correct).length
  return { n: rows.length, acc: rows.length ? rows.filter(r => r.correct).length / rows.length : null, ...sdt(hits, scam.length, fas, real.length), rt: mean(rows.map(r => r.rtMs)) }
}
// Một dòng mỗi người tham gia: nhóm, tuổi, điểm ba lần đo, thời gian can thiệp.
export function participants(all, records = {}) {
  const test = all.filter(r => r.phase && r.xcode && typeof r.correct === 'boolean')
  // Có danh sách mã đã phát thì chỉ tính các mã đó (nhật ký gắn mã lạ do ai đó tự gửi lên bị bỏ qua).
  const codes = (Object.keys(records).length ? Object.keys(records) : [...new Set(test.map(r => r.xcode))]).sort()
  return codes.map(code => {
    const mine = test.filter(r => r.xcode === code), rec = records[code] ?? {}
    const players = new Set(mine.map(r => r.player))
    const row = { code, group: rec.group ?? mine[0]?.xgroup ?? null, age: mine[0]?.age ?? null }
    for (const ph of PHASES) {
      // Làm lại một lần đo (hiếm, khi mất mạng giữa chừng): chỉ lấy lần làm đầu tiên của mỗi câu.
      const seen = new Set(), rows = mine.filter(r => r.phase === ph).sort((a, b) => String(a.t).localeCompare(String(b.t))).filter(r => !seen.has(r.item) && seen.add(r.item))
      const s = scoreOf(rows)
      Object.assign(row, { [`n_${ph}`]: s.n, [`acc_${ph}`]: s.acc, [`hit_${ph}`]: s.hitRate, [`fa_${ph}`]: s.faRate, [`d_${ph}`]: s.d, [`c_${ph}`]: s.c, [`rt_${ph}`]: s.rt })
    }
    // Thời gian can thiệp: đọc tài liệu (sự kiện read) hoặc các lượt chơi game từ lúc xong đo trước tới lúc đo ngay sau.
    row.readMin = all.filter(r => r.type === 'exp' && r.step === 'read' && r.xcode === code).reduce((s, r) => s + (r.durMs ?? 0), 0) / 60000
    const from = rec.pre ?? '', to = rec.post1 ?? '9999'
    row.playMin = all.filter(r => r.type === 'session' && players.has(r.player) && String(r.t) > from && String(r.t) < to).reduce((s, r) => s + (r.durMs ?? 0), 0) / 60000
    // Chơi thêm giữa đo ngay sau và đo sau hai tuần (chỉ nhóm trò chơi được chơi): ghi lại để biết mức duy trì có lẫn luyện thêm.
    row.playAfterMin = all.filter(r => r.type === 'session' && players.has(r.player) && rec.post1 && String(r.t) > rec.post1 && String(r.t) < (rec.post2 ?? '9999')).reduce((s, r) => s + (r.durMs ?? 0), 0) / 60000
    row.interMin = (rec.interMs ?? 0) / 60000 // máy chủ cộng từ mọi máy của mã (chơi hoặc đọc)
    Object.assign(row, { joined: rec.joined ?? '', preAt: rec.pre ?? '', post1At: rec.post1 ?? '', post2At: rec.post2 ?? '' })
    return row
  })
}
const METRICS = [['d', 'd′'], ['c', 'c'], ['acc', 'Tỉ lệ đúng'], ['hit', 'H'], ['fa', 'F']]
export function experiment(all, records = {}) {
  const P = participants(all, records)
  const by = g => P.filter(p => p.group === g)
  const cells = []
  for (const g of ['game', 'doc']) for (const ph of PHASES) {
    const v = by(g).filter(p => p[`n_${ph}`] > 0), cell = { group: g, phase: ph, n: v.length }
    for (const [m] of METRICS) { cell[m] = mean(v.map(p => p[`${m}_${ph}`])); cell[`${m}Sd`] = sd(v.map(p => p[`${m}_${ph}`])) }
    cells.push(cell)
  }
  // So sánh hai nhóm ở từng lần đo (Welch), và tiến bộ trong từng nhóm so với đo trước (t cặp), trên d′ và c.
  const between = PHASES.map(ph => ({ phase: ph, d: welch(by('game').map(p => p[`d_${ph}`]), by('doc').map(p => p[`d_${ph}`])), c: welch(by('game').map(p => p[`c_${ph}`]), by('doc').map(p => p[`c_${ph}`])) }))
  const within = ['game', 'doc'].flatMap(g => ['post1', 'post2'].map(ph => ({ group: g, phase: ph,
    d: paired(by(g).map(p => p.d_pre), by(g).map(p => p[`d_${ph}`])), c: paired(by(g).map(p => p.c_pre), by(g).map(p => p[`c_${ph}`])) })))
  // So sánh mức tiến bộ của hai nhóm (gain score) — tương đương tương tác Nhóm × Thời điểm trong ANOVA hỗn hợp hai mức.
  const gain = ['post1', 'post2'].map(ph => ({ phase: ph, d: welch(by('game').map(p => p[`d_${ph}`] - p.d_pre), by('doc').map(p => p[`d_${ph}`] - p.d_pre)) }))
  // ANOVA hỗn hợp 2 nhóm × 3 lần đo trên d′ và c (người làm đủ ba lần đo).
  const anova = Object.fromEntries(['d', 'c'].map(m => [m, mixedAnova(P.filter(p => p.group).map(p => ({ group: p.group, v: PHASES.map(ph => p[`${m}_${ph}`]) })))]))
  const counts = { joined: P.length, game: by('game').length, doc: by('doc').length, ...Object.fromEntries(PHASES.map(ph => [ph, P.filter(p => p[`n_${ph}`] > 0).length])) }
  return { counts, cells, between, within, gain, anova, people: P }
}
