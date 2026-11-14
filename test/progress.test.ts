// Chạy: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mergeProgress } from '../server/utils/progress.ts'

test('bản gửi lên thiếu bài đã xong ở máy khác thì không mất bài', () => {
  const out = mergeProgress({ done: { a: 1, b: 2 }, best: { x: 50 }, xp: 300 }, { done: { b: 1, c: 1 }, best: { x: 40 }, xp: 120, hearts: 3 })
  assert.deepEqual(out.done, { a: 1, b: 2, c: 1 })
  assert.deepEqual(out.best, { x: 50 })
  assert.equal(out.xp, 300)
  assert.equal(out.hearts, 3) // trường thường: lấy bản mới
})

test('chưa có tiến độ cũ và dữ liệu rác', () => {
  assert.deepEqual(mergeProgress(undefined, { done: { a: 'x' } }), { done: { a: 0 }, best: {}, xp: 0, badges: [], seen: {} })
})

test('huy hiệu: gộp hai máy, không mất, bỏ mã rác', () => {
  const out = mergeProgress({ badges: ['first', 'eye'] }, { badges: ['first', 'master2', '<script>', 5] })
  assert.deepEqual(out.badges, ['first', 'eye', 'master2'])
})

test('câu đã gặp theo nhóm: gộp hai máy, bỏ nhóm và mã rác', () => {
  const out = mergeProgress({ seen: { 2: ['a', 'b'] } }, { seen: { 2: ['b', 'c'], 3: ['x'], 9: ['y'], 4: ['<bad id>'] } })
  assert.deepEqual(out.seen, { 2: ['a', 'b', 'c'], 3: ['x'] })
})
