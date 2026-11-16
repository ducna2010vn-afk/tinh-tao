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
// t-test cặp (trước và sau hai tuần, cùng người); kèm hệ số ảnh hưởng d của Cohen.
export function paired(a, b) {
  const diff = a.map((x, i) => b[i] - x).filter(Number.isFinite)
  if (diff.length < 2 || !sd(diff)) return null
  const t = mean(diff) / (sd(diff) / Math.sqrt(diff.length)), df = diff.length - 1
  return { t, df, p: tP(t, df), d: mean(diff) / sd(diff), n: diff.length, gain: mean(diff) }
}
