import { test } from 'node:test'
import assert from 'node:assert'
import { tP, paired } from '../server/utils/research.js'
import { POLICIES, masteryOf } from '../app/utils/bkt.js'

test('giá trị p của phân phối t khớp bảng tra', () => {
  assert.ok(Math.abs(tP(2.0, 10) - 0.0734) < 1e-3)
  assert.ok(Math.abs(tP(2.228, 10) - 0.05) < 1e-3)
  assert.ok(Math.abs(tP(1.96, 1e6) - 0.05) < 1e-3)
})

test('t cặp', () => {
  assert.ok(paired([1, 2, 3, 4], [2, 3, 5, 5])!.gain === 1.25)
})

test('chọn câu thích ứng ưu tiên nhóm yếu nhất', () => {
  const { L } = masteryOf([{ tactic: 2, correct: true }, { tactic: 2, correct: true }, { tactic: 3, correct: false }])
  assert.equal(POLICIES.adaptive(0, L, () => 0, [2, 3, 4]), 3)
  assert.equal(POLICIES.fixed(5, L, () => 0, [2, 3]), 3)
})
