import { BKT, POLICIES, bktStep } from './bkt.js'
import { sdt } from '../../server/utils/sdt.js'
import { rng } from './course.ts'

const POOL = [2, 3, 4, 5, 6]
const between = (r, [lo, hi]) => lo + r() * (hi - lo)

export const LEARNER = { L0: [0.05, 0.5], T: [0.05, 0.3], S: [0.03, 0.15], G: [0.15, 0.35], fa: [0, 0.4] }
function makeLearner(r, range) {
  return Object.fromEntries(POOL.map(t => [t, { known: r() < between(r, range.L0), T: between(r, range.T), S: between(r, range.S), G: between(r, range.G), fa: between(r, range.fa) }]))
}
function answer(r, k, scam) {
  if (k.known) return r() >= k.S
  return scam ? r() < k.G : r() >= k.fa
}
function finalTest(r, learner) {
  let hits = 0, fas = 0
  for (let i = 0; i < 20; i++) {
    const k = learner[POOL[i % POOL.length]], scam = i % 2 === 0, ok = answer(r, k, scam)
    if (scam && ok) hits++
    if (!scam && !ok) fas++
  }
  return sdt(hits, 10, fas, 10)
}

export function simulate({ n = 500, budget = 30, maxSteps = 300, seed = 2026, range = LEARNER, sys = BKT } = {}) {
  const out = {}
  for (const [name, policy] of Object.entries(POLICIES)) {
    const toTrue = [], toEst = [], knownAt = [], dAt = [], cAt = [], faAt = []
    for (let i = 0; i < n; i++) {
      const r = rng(seed + i * 7919).next, learner = makeLearner(r, range), rp = rng(seed * 31 + i).next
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
