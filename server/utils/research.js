// Phân tích cho pha 2 (thực nghiệm có nhóm đối chứng) và khảo sát thang đo, theo đề cương mục VI.
// Trang admin hiện số liệu mô tả và kiểm định t để xem nhanh; phân tích chính (ANOVA hỗn hợp) làm trong SPSS từ file xuất.
import { sdt } from './sdt.js'
import { ITEMS, SCALES, CHOICE_QS, OPEN_QS, scaleScore } from '../../app/utils/survey.js'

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
  const counts = { joined: P.length, game: by('game').length, doc: by('doc').length, ...Object.fromEntries(PHASES.map(ph => [ph, P.filter(p => p[`n_${ph}`] > 0).length])) }
  return { counts, cells, between, within, gain, people: P }
}

// ---- Khảo sát ----
// Cronbach α: k/(k−1) · (1 − Σ phương sai từng câu / phương sai tổng).
export function alpha(rows, ids) {
  const ok = rows.filter(r => ids.every(i => Number.isFinite(r[i])))
  if (ok.length < 3 || ids.length < 2) return null
  const varOf = a => sd(a) ** 2
  const totalVar = varOf(ok.map(r => ids.reduce((s, i) => s + r[i], 0)))
  return totalVar ? (ids.length / (ids.length - 1)) * (1 - ids.reduce((s, i) => s + varOf(ok.map(r => r[i])), 0) / totalVar) : null
}
const pearson = (x, y) => {
  const pairs = x.map((v, i) => [v, y[i]]).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b))
  if (pairs.length < 3) return null
  const mx = mean(pairs.map(p => p[0])), my = mean(pairs.map(p => p[1]))
  let sxy = 0, sxx = 0, syy = 0
  for (const [a, b] of pairs) { sxy += (a - mx) * (b - my); sxx += (a - mx) ** 2; syy += (b - my) ** 2 }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : null
}
export function survey(rows) {
  // Câu đảo chiều được đổi điểm (6 − x) trước khi tính α và điểm nhóm.
  const rec = rows.map(r => ({ ...r, ...Object.fromEntries(ITEMS.filter(i => i.rev).map(i => [i.id, 6 - r[i.id]])) }))
  const items = ITEMS.map(i => ({ id: i.id + (i.rev ? '*' : ''), t: i.t, scale: i.scale, mean: mean(rows.map(r => r[i.id])), sd: sd(rows.map(r => r[i.id])) }))
  const scales = SCALES.map(s => { const v = rows.map(r => scaleScore(r, s.id)); return { id: s.id, t: s.t, mean: mean(v), sd: sd(v), alpha: alpha(rec, s.items.map(([k]) => k)) } })
  const ids = SCALES.map(s => s.id), score = Object.fromEntries(ids.map(id => [id, rows.map(r => scaleScore(r, id))]))
  const corr = ids.map(a => ids.map(b => pearson(score[a], score[b])))
  const freq = CHOICE_QS.map(q => ({ id: q.id, t: q.t, rows: q.options.map((o, i) => ({ label: o, n: rows.filter(r => r[q.id] === i + 1).length })) }))
  const open = OPEN_QS.map(q => ({ id: q.id, t: q.t, answers: rows.map(r => r[q.id]).filter(Boolean).slice(-200) }))
  return { n: rows.length, items, scales, corr: { ids, m: corr }, freq, open }
}
