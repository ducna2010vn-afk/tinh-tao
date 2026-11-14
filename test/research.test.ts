import { test } from 'node:test'
import assert from 'node:assert'
import { tP, fP, welch, paired, experiment, mixedAnova } from '../server/utils/research.js'
import { POLICIES, masteryOf } from '../app/utils/bkt.js'

test('giá trị p của phân phối t khớp bảng tra', () => {
  assert.ok(Math.abs(tP(2.0, 10) - 0.0734) < 1e-3)
  assert.ok(Math.abs(tP(2.228, 10) - 0.05) < 1e-3)
  assert.ok(Math.abs(tP(1.96, 1e6) - 0.05) < 1e-3)
})

test('t-test Welch và t cặp', () => {
  const w = welch([1, 2, 3, 4, 5], [3, 4, 5, 6, 7])!
  assert.ok(Math.abs(w.t + 2) < 1e-9 && Math.abs(w.df - 8) < 1e-9)
  assert.ok(paired([1, 2, 3, 4], [2, 3, 5, 5])!.gain === 1.25)
})

test('thực nghiệm: điểm d′ theo người, nhóm, lần đo; bỏ câu làm lại', () => {
  const ev = (code: string, group: string, phase: string, item: string, scam: boolean, correct: boolean, t = '2026-11-01') => ({ player: 'p_' + code.toLowerCase(), xcode: code, xgroup: group, phase, item, scam, correct, t })
  const all = []
  for (const [code, group] of [['A1', 'game'], ['B1', 'doc']]) for (const phase of ['pre', 'post1'])
    for (let i = 0; i < 10; i++) all.push(ev(code, group, phase, `s${i}`, true, phase === 'post1' || i < 5), ev(code, group, phase, `r${i}`, false, true))
  all.push(ev('A1', 'game', 'pre', 's0', true, false, '2026-11-02')) // làm lại câu s0: bị bỏ
  const r = experiment(all, { A1: { group: 'game', joined: '' }, B1: { group: 'doc', joined: '' } })
  const a = r.people.find(p => p.code === 'A1')!
  assert.equal(a.n_pre, 20)
  assert.equal(a.hit_pre, 0.5)
  assert.ok(a.d_post1 > a.d_pre)
  assert.equal(r.counts.game, 1)
})

test('chọn câu thích ứng ưu tiên nhóm yếu nhất', () => {
  const { L } = masteryOf([{ tactic: 2, correct: true }, { tactic: 2, correct: true }, { tactic: 3, correct: false }])
  assert.equal(POLICIES.adaptive(0, L, () => 0, [2, 3, 4]), 3)
  assert.equal(POLICIES.fixed(5, L, () => 0, [2, 3]), 3)
})

test('ANOVA hỗn hợp: khớp t-test ở trường hợp 2 lần đo, hai nhóm bằng nhau', () => {
  assert.ok(Math.abs(fP(4, 1, 10) - 0.0734) < 1e-3) // F(1, df) = t²
  const A = [[1, 3], [2, 5], [3, 4], [2, 6]], B = [[2, 2], [1, 2], [3, 3], [2, 4]]
  const r = mixedAnova([...A.map(v => ({ group: 'game', v })), ...B.map(v => ({ group: 'doc', v }))])!
  const gain = welch(A.map(v => v[1]! - v[0]!), B.map(v => v[1]! - v[0]!))!
  const subj = welch(A.map(v => (v[0]! + v[1]!) / 2), B.map(v => (v[0]! + v[1]!) / 2))!
  assert.ok(Math.abs(r.inter.F! - gain.t ** 2) < 1e-9) // tương tác Nhóm × Thời điểm = so sánh mức tăng
  assert.ok(Math.abs(r.group.F! - subj.t ** 2) < 1e-9) // hiệu ứng nhóm = so sánh điểm trung bình mỗi người
  assert.equal(r.inter.df2, 6)
  assert.equal(mixedAnova([{ group: 'game', v: [1, 2] }]), null)
})

test('ANOVA hỗn hợp: hai nhóm khác cỡ khớp Type III (tính bằng điểm tương phản trực chuẩn)', () => {
  const A = [[1, 3, 2], [2, 5, 4], [3, 4, 4], [2, 6, 5], [1, 2, 3], [4, 6, 5]], B = [[2, 2, 2], [1, 2, 1], [3, 3, 4]]
  const r = mixedAnova([...A.map(v => ({ group: 'game', v })), ...B.map(v => ({ group: 'doc', v }))])!
  const m = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length
  const C = [[-1 / Math.SQRT2, 0, 1 / Math.SQRT2], [1 / Math.sqrt(6), -2 / Math.sqrt(6), 1 / Math.sqrt(6)]]
  let ssT = 0, ssI = 0, ssE = 0
  for (const c of C) {
    const ys = [A, B].map(G => G.map(v => v.reduce((s, x, j) => s + x * c[j]!, 0))), mg = ys.map(m), gm = m(ys.flat())
    ssI += ys.reduce((s, y, i) => s + y.length * (mg[i]! - gm) ** 2, 0)
    ssE += ys.reduce((s, y, i) => s + y.reduce((a, x) => a + (x - mg[i]!) ** 2, 0), 0)
    ssT += m(mg) ** 2 / ((1 / A.length + 1 / B.length) / 4)
  }
  assert.ok(Math.abs(r.time.F! - (ssT / 2) / (ssE / 14)) < 1e-9)
  assert.ok(Math.abs(r.inter.F! - (ssI / 2) / (ssE / 14)) < 1e-9)
})
