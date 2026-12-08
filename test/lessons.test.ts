import { test } from 'node:test'
import assert from 'node:assert'
import { buildLesson, tacticPicker } from '../app/utils/lessons.ts'

test('bài học và luyện theo năng lực dựng được câu ở mọi chương, mọi nhóm tuổi', () => {
  for (const age of [undefined, '13-17', '60+']) for (let ch = 1; ch <= 6; ch++) for (let i = 0; i < 12; i++)
    assert.ok(buildLesson(ch, i, false, ch * 7 + i, age).length > 0, `${age} ${ch}-${i}`)
  const pick = tacticPicker(5, '13-17')
  for (let i = 0; i < 50; i++) assert.ok(pick().id)
})
