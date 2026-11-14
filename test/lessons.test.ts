import { test } from 'node:test'
import assert from 'node:assert'
import { buildLesson, buildTest, testKbIds, tacticPicker } from '../app/utils/lessons.ts'
import { MSG } from '../app/utils/templates.js'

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

test('ba lần đo không lặp khuôn tin thật; khuôn chỉ dành cho bài đo không vào bài luyện', () => {
  for (const age of ['13-17', '18-59', '60+']) {
    const legit = (['pre', 'post1', 'post2'] as const).flatMap(ph => buildTest(ph, age).filter(i => i.scam === false).map(i => i.id))
    assert.equal(legit.length, 30)
    assert.equal(new Set(legit).size, 30, age)
  }
  const only = new Set((MSG as any[]).filter(t => t.test).map(t => t.id))
  for (let ch = 1; ch <= 6; ch++) for (let i = 0; i < 6; i++) for (let s = 1; s < 6; s++)
    for (const it of buildLesson(ch, i, false, s * 11 + ch, '13-17')) assert.ok(!only.has(it.id), it.id)
  const pick = tacticPicker(9, '13-17')
  for (let i = 0; i < 200; i++) assert.ok(!only.has(pick().id))
})
