import { test } from 'node:test'
import assert from 'node:assert'
import { tP, paired, rmAnova, alpha, wilcoxon, describe } from '../server/utils/research.js'
import { BKT, POLICIES, masteryOf } from '../app/utils/bkt.js'

test('giá trị p của phân phối t khớp bảng tra', () => {
  assert.ok(Math.abs(tP(2.0, 10) - 0.0734) < 1e-3)
  assert.ok(Math.abs(tP(2.228, 10) - 0.05) < 1e-3)
  assert.ok(Math.abs(tP(1.96, 1e6) - 0.05) < 1e-3)
})

test('t cặp', () => {
  assert.ok(paired([1, 2, 3, 4], [2, 3, 5, 5])!.gain === 1.25)
})

const Y = [[5, 7, 9], [6, 6, 8], [4, 8, 8], [7, 9, 12], [5, 5, 9], [6, 8, 7], [3, 6, 10], [8, 9, 11]]
const near = (a: number, b: number, e = 1e-4) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`)
test('t cặp khớp scipy: t, p, khoảng tin cậy 95%', () => {
  const r = paired(Y.map(r => r[0]!), Y.map(r => r[1]!))!
  near(r.t, 3.564225540521209); near(r.p, 0.009167452294336171); near(r.ci[0]!, 0.5889925403872607); near(r.ci[1]!, 2.9110074596127395)
})
test('ANOVA đo lặp khớp pingouin: F, p, η² riêng phần, ε Greenhouse–Geisser', () => {
  const r = rmAnova(Y)!
  near(r.F, 20.050847457627135); near(r.p, 7.769984500805001e-05, 1e-7); near(r.eta, 0.7412280701754388); near(r.eps, 0.9088772845953004)
  assert.equal(r.df1, 2); assert.equal(r.df2, 14)
})
test('Cronbach α khớp pingouin', () => near(alpha(Y)!, 0.705))
test('Wilcoxon có dấu khớp scipy (xấp xỉ chuẩn, không hiệu chỉnh liên tục như SPSS)', () => {
  const r = wilcoxon([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [2, 2, 5, 3, 8, 9, 7, 12, 10, 15])!
  assert.equal(r.n, 8); near(r.p, 0.024177059190268253, 1e-5)
})
test('thống kê mô tả', () => assert.deepEqual(describe([3, 1, 2, NaN, 4]), { n: 4, mean: 2.5, sd: Math.sqrt(5 / 3), median: 2.5, min: 1, max: 4 }))

test('chọn câu thích ứng ưu tiên nhóm yếu nhất', () => {
  const { L } = masteryOf([{ tactic: 2, correct: true }, { tactic: 2, correct: true }, { tactic: 3, correct: false }])
  assert.equal(POLICIES.adaptive(0, L, () => 0, [2, 3, 4]), 3)
  assert.equal(POLICIES.fixed(5, L, () => 0, [2, 3]), 3)
  assert.equal(masteryOf([{ tactic: 2, correct: false, scam: false }]).L[2], BKT.L0)
})
