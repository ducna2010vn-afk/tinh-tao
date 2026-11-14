// Thực nghiệm mô phỏng người học ảo (đề cương RQ4, pha 2): so sánh ba cách chọn tình huống (cố định, ngẫu nhiên, thích ứng BKT).
// Mỗi người học ảo có trạng thái "đã nắm / chưa nắm" thật cho từng nhóm thủ đoạn, khác nhau về mức biết ban đầu, tốc độ học,
// xác suất lỡ tay, đoán mò, và xu hướng nghi nhầm tin thật khi chưa nắm. Hệ thống không thấy trạng thái thật, chỉ thấy đúng/sai
// và ước lượng bằng BKT như trong game. Cả ba cách chọn dùng chung một nhóm người học ảo (cùng seed) để so sánh công bằng.
import { BKT, POLICIES, bktStep } from './bkt.js'
import { sdt } from '../../server/utils/sdt.js'

const POOL = [2, 3, 4, 5, 6] // các nhóm thủ đoạn đang có câu trong game
function mulberry(seed) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const between = (r, [lo, hi]) => lo + r() * (hi - lo)

// Khoảng tham số của người học ảo (mặc định) — phân tích độ nhạy thay đổi các khoảng này.
export const LEARNER = { L0: [0.05, 0.5], T: [0.05, 0.3], S: [0.03, 0.15], G: [0.15, 0.35], fa: [0, 0.4] }
function makeLearner(r, range) {
  return Object.fromEntries(POOL.map(t => [t, { known: r() < between(r, range.L0), T: between(r, range.T), S: between(r, range.S), G: between(r, range.G), fa: between(r, range.fa) }]))
}
// Trả lời một tình huống: đã nắm thì đúng với xác suất 1 − S; chưa nắm thì tin lừa đoán đúng với xác suất G,
// tin thật thì bị nghi nhầm với xác suất fa. Sau mỗi lượt luyện, nhóm chưa nắm chuyển sang đã nắm với xác suất T.
function answer(r, k, scam) {
  if (k.known) return r() >= k.S
  return scam ? r() < k.G : r() >= k.fa
}
// Bài kiểm tra cuối: 20 tin (10 lừa, 10 thật) rải đều các nhóm, không học trong lúc làm.
function finalTest(r, learner) {
  let hits = 0, fas = 0
  for (let i = 0; i < 20; i++) {
    const k = learner[POOL[i % POOL.length]], scam = i % 2 === 0, ok = answer(r, k, scam)
    if (scam && ok) hits++
    if (!scam && !ok) fas++
  }
  return sdt(hits, 10, fas, 10)
}

// opts: n người học ảo, budget số câu luyện, maxSteps trần khi đếm số câu tới thành thạo, range khoảng tham số, sys tham số BKT của hệ thống.
export function simulate({ n = 500, budget = 30, maxSteps = 300, seed = 2026, range = LEARNER, sys = BKT } = {}) {
  const out = {}
  for (const [name, policy] of Object.entries(POLICIES)) {
    const toTrue = [], toEst = [], knownAt = [], dAt = [], cAt = [], faAt = []
    for (let i = 0; i < n; i++) {
      const r = mulberry(seed + i * 7919), learner = makeLearner(r, range), rp = mulberry(seed * 31 + i)
      const L = Object.fromEntries(POOL.map(t => [t, sys.L0]))
      let trueDone = null, estDone = null
      for (let step = 0; step < maxSteps && (trueDone == null || estDone == null || step < budget); step++) {
        const t = policy(step, L, rp, POOL, sys), k = learner[t], scam = r() < 0.5
        const ok = answer(r, k, scam)
        L[t] = bktStep(L[t], ok, sys)
        if (!k.known && r() < k.T) k.known = true
        if (trueDone == null && POOL.every(x => learner[x].known)) trueDone = step + 1
        if (estDone == null && POOL.every(x => L[x] >= sys.mastered)) estDone = step + 1
        if (step + 1 === budget) {
          knownAt.push(POOL.filter(x => learner[x].known).length / POOL.length)
          const s = finalTest(r, learner); dAt.push(s.d); cAt.push(s.c); faAt.push(s.faRate)
        }
      }
      toTrue.push(trueDone ?? maxSteps); toEst.push(estDone ?? maxSteps)
    }
    const m = a => a.reduce((x, y) => x + y, 0) / a.length
    const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] }
    out[name] = { toTrueMean: m(toTrue), toTrueMedian: med(toTrue), toEstMean: m(toEst), knownAtBudget: m(knownAt), dAtBudget: m(dAt), cAtBudget: m(cAt), faAtBudget: m(faAt), n }
  }
  return out
}
export const POLICY_LABEL = { fixed: 'Cố định', random: 'Ngẫu nhiên', adaptive: 'Thích ứng (BKT)' }

// Phân tích độ nhạy: chạy lại với các kịch bản người học và tham số hệ thống khác nhau.
export const SCENARIOS = [
  { id: 'base', t: 'Mặc định', range: LEARNER },
  { id: 'novice', t: 'Người học biết ít từ đầu (L0 0–0,2)', range: { ...LEARNER, L0: [0, 0.2] } },
  { id: 'expert', t: 'Người học biết nhiều từ đầu (L0 0,4–0,8)', range: { ...LEARNER, L0: [0.4, 0.8] } },
  { id: 'slow', t: 'Học chậm (T 0,02–0,1)', range: { ...LEARNER, T: [0.02, 0.1] } },
  { id: 'fast', t: 'Học nhanh (T 0,2–0,5)', range: { ...LEARNER, T: [0.2, 0.5] } },
  { id: 'noisy', t: 'Hay lỡ tay và đoán (S 0,1–0,25; G 0,3–0,5)', range: { ...LEARNER, S: [0.1, 0.25], G: [0.3, 0.5] } },
  { id: 'sus', t: 'Đa nghi (nghi nhầm 0,3–0,7)', range: { ...LEARNER, fa: [0.3, 0.7] } },
  { id: 'sysT', t: 'Hệ thống đặt P(T) sai (0,3 thay vì 0,1)', range: LEARNER, sys: { ...BKT, T: 0.3 } },
  { id: 'sysG', t: 'Hệ thống đặt P(G) sai (0,1 thay vì 0,25)', range: LEARNER, sys: { ...BKT, G: 0.1 } },
]
export const sensitivity = (opts = {}) => SCENARIOS.map(s => ({ id: s.id, t: s.t, res: simulate({ ...opts, range: s.range, sys: s.sys ?? BKT }) }))
