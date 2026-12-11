import { test } from 'node:test'
import assert from 'node:assert'
import { buildLesson, buildPractice, tacticPicker } from '../app/utils/lessons.ts'
import { courseOf } from '../app/utils/course.ts'
import { lessonWon } from '../app/utils/reward.ts'

test('bài học và luyện theo năng lực dựng được câu ở mọi chương, mọi nhóm tuổi', () => {
  for (const age of [undefined, '13-17', '60+']) for (let ch = 1; ch <= 6; ch++) for (let i = 0; i < 12; i++)
    assert.ok(buildLesson(ch, i, false, ch * 7 + i, age).length > 0, `${age} ${ch}-${i}`)
  const pick = tacticPicker(5, '13-17')
  for (let i = 0; i < 50; i++) assert.ok(pick().id)
})

test('một bài không lặp tình huống, kể cả khi người chơi đã làm hết câu của chương', () => {
  // trước bản sửa: 44% bài có một khuôn xuất hiện 2–5 lần (khuôn của chương ít, nhất là nhóm tuổi nhỏ)
  const nodes = courseOf(2).nodes
  for (const age of [undefined, '<13', '13-17', '18-59', '60+']) for (let ch = 1; ch <= 6; ch++) for (let i = 0; i < nodes.length; i++) {
    if (nodes[i] === 'ruong') continue
    let did: string[] = []
    for (let rep = 0; rep < 4; rep++) {
      const ids = buildLesson(ch, i, nodes[i] === 'trum', 1000 + rep * 7 + ch * 13 + i, age, did).map(x => x.id)
      assert.equal(new Set(ids).size, ids.length, `${age} ${ch}-${i} lần ${rep}: ${ids}`)
      did = [...did, ...ids]
    }
  }
})

test('câu sai quay lại một lần: sai cả lần làm lại thì bỏ qua, còn tim vẫn qua bài', () => {
  const ok = (id: string) => ({ id, ok: true }), no = (id: string) => ({ id, ok: false })
  assert.ok(lessonWon('bai', ['a', 'b', 'c'], [ok('a'), no('b'), ok('c'), no('b')])) // b sai 2 lần
  assert.ok(lessonWon('bai', ['a', 'b', 'c'], [no('a'), ok('b'), ok('c'), ok('a')])) // a sửa đúng ở lần làm lại
  assert.ok(!lessonWon('bai', ['a', 'b', 'c'], [ok('a'), no('b'), ok('c')])) // b sai, chưa làm lại
  assert.ok(!lessonWon('bai', ['a', 'b', 'c'], [ok('a'), ok('b')])) // c chưa làm
  assert.ok(!lessonWon('bai', ['a', 'b', 'c', 'd'], [no('a'), no('a'), no('b'), no('b'), no('c'), ok('d')])) // hết 5 tim
  assert.ok(lessonWon('bai', ['boss1-0', 'boss1-1'], [no('boss1-0'), ok('boss1-1')])) // ải trùm: trả lời là qua
})

test('ôn câu sai: mã ải trùm không còn trong kho thì bỏ qua, không làm hỏng lượt ôn', () => {
  // danh sách câu sai lưu trên máy có thể chứa mã ải trùm cũ hoặc bị sửa tay; máy chủ phải trả 400 "chưa có câu", không phải 500
  assert.deepEqual(buildPractice(['boss1-99', 'boss9-0'], 1), [])
  const items = buildPractice(['boss1-99', 'boss1-0'], 1)
  assert.deepEqual(items.map(i => i.id), ['boss1-0'])
})
