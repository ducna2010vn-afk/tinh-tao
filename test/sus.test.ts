import { test } from 'node:test'
import assert from 'node:assert/strict'
import { susScore, shouldAskSus, SUS_ITEMS } from '../app/data/sus.ts'
import { DATASETS } from '../server/utils/datasets.js'

test('SUS: câu lẻ (điểm − 1), câu chẵn (5 − điểm), tổng × 2,5', () => {
  assert.equal(SUS_ITEMS.length, 10)
  assert.equal(susScore([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]), 100)
  assert.equal(susScore([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]), 0)
  assert.equal(susScore(Array(10).fill(3)), 50)
  assert.equal(susScore([4, 2, 4, 2, 4, 2, 4, 2, 4, 1]), 77.5)
  for (const bad of [null, [], Array(9).fill(3), [...Array(9).fill(3), 6], [...Array(9).fill(3), 2.5], Array(11).fill(3)]) assert.throws(() => susScore(bad))
})

test('popup SUS: sau lượt thứ 3, cách 3 ngày, tối đa 3 lần, làm xong thì thôi', () => {
  assert.equal(shouldAskSus(undefined, 0), false)
  assert.equal(shouldAskSus({ plays: 2, asks: 0, next: 0 }, 1), false)
  assert.equal(shouldAskSus({ plays: 3, asks: 0, next: 0 }, 1), true)
  assert.equal(shouldAskSus({ plays: 9, asks: 1, next: 100 }, 99), false)
  assert.equal(shouldAskSus({ plays: 9, asks: 2, next: 100 }, 100), true)
  assert.equal(shouldAskSus({ plays: 9, asks: 3, next: 0 }, 1), false)
  assert.equal(shouldAskSus({ plays: 9, asks: 0, next: 0, done: true }, 1), false)
})

test('xuất SUS: một dòng mỗi phiếu, đủ 10 câu và điểm', () => {
  const { vars, rows } = (DATASETS as any).sus.build([], { sus: [{ player: 'p_a', t: '2026-12-21T00:00:00Z', lang: 'vi', answers: Array(10).fill(3), score: 50 }] })
  assert.equal(vars.length, 14)
  assert.deepEqual(rows[0], ['p_a', '2026-12-21T00:00:00Z', 'vi', 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 50])
})
