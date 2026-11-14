import { test } from 'node:test'
import assert from 'node:assert'
import { buildLesson, buildTest, testKbIds, tacticPicker } from '../app/utils/lessons.ts'

test('câu cố định trong bài đo thực nghiệm không xuất hiện khi luyện tập', () => {
  const ids = testKbIds()
  assert.ok(ids.size >= 15)
  assert.ok(buildTest('pre', '13-17').some(i => ids.has(i.id)))
  let n = 0
  for (const age of [undefined, '13-17', '60+']) for (let ch = 1; ch <= 6; ch++) for (let i = 0; i < 6; i++) for (let s = 1; s < 8; s++)
    for (const it of buildLesson(ch, i, false, s * 7 + ch, age)) { n++; assert.ok(!ids.has(it.id), it.id) }
  const pick = tacticPicker(5, '13-17')
  for (let i = 0; i < 200; i++) { const it = pick(); n++; assert.ok(!ids.has(it.id), it.id) }
  assert.ok(n > 1000)
})
