// Thống kê cho Pre-test / Mid-test / Post-test (một nhóm, ba lần đo): mô tả, t cặp, Wilcoxon, ANOVA đo lặp, độ tin cậy.
// Công thức theo SPSS để số trên trang admin khớp khi chạy lại bằng file xuất.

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
export const fP = (F, d1, d2) => (F > 0 ? ibeta(d2 / 2, d1 / 2, d2 / (d2 + d1 * F)) : 1) // p của phân phối F
// Giá trị t tới hạn hai phía (tìm nhị phân trên tP), dùng cho khoảng tin cậy 95%.
export function tCrit(df, alpha = 0.05) {
  let lo = 0, hi = 1000
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (tP(m, df) > alpha) lo = m; else hi = m }
  return (lo + hi) / 2
}
// p hai phía của phân phối chuẩn (xấp xỉ erf Abramowitz–Stegun 7.1.26, sai số < 1,5e-7).
export function zP(z) {
  const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x)
  const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)
  return 1 - erf
}
export const median = a => { const s = fin(a).sort((x, y) => x - y), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
export function describe(a) {
  const s = fin(a)
  return { n: s.length, mean: mean(s), sd: sd(s), median: median(s), min: s.length ? Math.min(...s) : null, max: s.length ? Math.max(...s) : null }
}
export function corr(x, y) {
  const mx = mean(x), my = mean(y)
  let sxy = 0, sxx = 0, syy = 0
  for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2 }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : null
}
// t-test cặp (cùng người, hai lần đo): hiệu b − a, khoảng tin cậy 95% của hiệu, d của Cohen (dz = hiệu TB / SD hiệu).
export function paired(a, b) {
  const diff = a.map((x, i) => b[i] - x).filter(Number.isFinite)
  if (diff.length < 2 || !sd(diff)) return null
  const n = diff.length, se = sd(diff) / Math.sqrt(n), gain = mean(diff), df = n - 1, t = gain / se, h = tCrit(df) * se
  return { t, df, p: tP(t, df), d: gain / sd(diff), n, gain, sdDiff: sd(diff), ci: [gain - h, gain + h] }
}
// Wilcoxon có dấu (xấp xỉ chuẩn, hiệu chỉnh hạng trùng, không hiệu chỉnh liên tục; bỏ cặp hiệu 0) như SPSS 2 Related Samples. r = z / √n.
export function wilcoxon(a, b) {
  const d = a.map((x, i) => b[i] - x).filter(x => Number.isFinite(x) && x !== 0), n = d.length
  if (n < 2) return null
  const s = d.map(x => ({ x, abs: Math.abs(x), r: 0 })).sort((p, q) => p.abs - q.abs)
  let tie = 0
  for (let i = 0; i < n;) {
    let j = i
    while (j < n && s[j].abs === s[i].abs) j++
    for (let k = i; k < j; k++) s[k].r = (i + 1 + j) / 2
    tie += (j - i) ** 3 - (j - i); i = j
  }
  const W = s.filter(v => v.x > 0).reduce((acc, v) => acc + v.r, 0), mu = n * (n + 1) / 4
  const sig = Math.sqrt(n * (n + 1) * (2 * n + 1) / 24 - tie / 48)
  if (!sig) return null
  const z = (W - mu) / sig
  return { W, z, p: zP(z), r: z / Math.sqrt(n), n }
}
// ANOVA một nhân tố đo lặp trên Y (n người × k lần đo, đủ dữ liệu), kèm hiệu chỉnh Greenhouse–Geisser và η² riêng phần.
export function rmAnova(Y) {
  const n = Y.length, k = Y[0]?.length ?? 0
  if (n < 3 || k < 2) return null
  const gm = mean(Y.flat()), cm = Array.from({ length: k }, (_, j) => mean(Y.map(r => r[j])))
  const ssT = n * cm.reduce((s, m) => s + (m - gm) ** 2, 0), ssS = k * Y.reduce((s, r) => s + (mean(r) - gm) ** 2, 0)
  const ssE = Y.flat().reduce((s, v) => s + (v - gm) ** 2, 0) - ssT - ssS
  const df1 = k - 1, df2 = (k - 1) * (n - 1)
  if (!(ssE > 1e-12)) return null
  const F = ssT / df1 / (ssE / df2)
  // Ma trận hiệp phương sai giữa các lần đo, trừ trung bình hàng và cột → ε của Greenhouse–Geisser.
  const S = cm.map((mi, i) => cm.map((mj, j) => Y.reduce((s, r) => s + (r[i] - mi) * (r[j] - mj), 0) / (n - 1)))
  const rowM = S.map(r => mean(r)), all = mean(rowM)
  const C = S.map((r, i) => r.map((v, j) => v - rowM[i] - rowM[j] + all))
  const tr = C.reduce((s, r, i) => s + r[i], 0), sq = C.flat().reduce((s, v) => s + v * v, 0)
  const eps = sq ? Math.min(1, Math.max(1 / df1, tr * tr / (df1 * sq))) : 1
  return { n, k, means: cm, F, df1, df2, p: fP(F, df1, df2), eps, pGG: fP(F, df1 * eps, df2 * eps), eta: ssT / (ssT + ssE) }
}
// Cronbach α trên bảng n người × k câu (câu 0/1 thì chính là KR-20).
export function alpha(rows) {
  const n = rows.length, k = rows[0]?.length ?? 0
  if (n < 3 || k < 2) return null
  const vi = Array.from({ length: k }, (_, j) => sd(rows.map(r => r[j])) ** 2), vt = sd(rows.map(r => r.reduce((a, b) => a + b, 0))) ** 2
  return vt ? k / (k - 1) * (1 - vi.reduce((a, b) => a + b, 0) / vt) : null
}
