import { test } from 'node:test'
import assert from 'node:assert'
import { COURSES, lessonStatus, migrateCourse, totalLessons } from '../app/utils/course.ts'
import { ensureCourse, guestProgress } from '../server/utils/runs.ts'
import { freshProgress } from '../app/utils/reward.ts'

test('v2: 12 nút mỗi chương, rương ở 3 và 8, trùm cuối; tổng 72 bài', () => {
  assert.equal(COURSES[2].nodes.length, 12)
  assert.deepEqual(COURSES[2].nodes.map((t, i) => t !== 'bai' ? `${i}${t}` : '').filter(Boolean), ['3ruong', '8ruong', '11trum'])
  assert.equal(totalLessons(2), 72); assert.equal(totalLessons(1), 36)
  for (let i = 0; i < 12; i++) if (COURSES[2].nodes[i] === 'bai') assert.ok(COURSES[2].kinds[i], `nút ${i} thiếu dạng`)
})

test('chuyển v1 → v2: mọi 64 tổ hợp tiến độ một chương không mất bài, qua trùm thì xong cả chương', () => {
  const map = [0, 1, 3, 4, 5]
  for (let mask = 0; mask < 64; mask++) {
    const done: Record<string, number> = { 'kb-x': 1 }
    for (let i = 0; i < 6; i++) if (mask & (1 << i)) done[`2-${i}`] = 2
    const v2 = migrateCourse(done)
    assert.equal(v2['kb-x'], 1)
    if (mask & 32) { for (let i = 0; i < 12; i++) assert.ok(v2[`2-${i}`], `mask ${mask}: trùm xong mà 2-${i} chưa`) }
    else for (let i = 0; i < 5; i++) assert.equal(!!v2[`2-${map[i]}`], !!(mask & (1 << i)), `mask ${mask} nút ${i}`)
  }
  const v2 = migrateCourse({ '1-0': 1, '1-1': 1, '1-2': 1 })
  assert.equal(lessonStatus('1-2', v2, true), 'current')
  assert.equal(lessonStatus('1-3', v2, true), 'done')
})

test('ensureCourse: chuyển một lần, thực nghiệm giữ v1, tài khoản mới đang thực nghiệm thành v1', () => {
  const old: any = { ...freshProgress(), done: { '1-0': 1, '1-2': 1 } }; delete old.cv
  assert.equal(ensureCourse(old, 2), true); assert.deepEqual(old.done, { '1-0': 1, '1-3': 1 })
  assert.equal(ensureCourse(old, 2), false)
  const res: any = { ...freshProgress(), done: { '1-0': 1 } }; delete res.cv
  assert.equal(ensureCourse(res, 1), true); assert.equal(res.cv, 1); assert.deepEqual(res.done, { '1-0': 1 })
  const fresh = freshProgress(); assert.equal(ensureCourse(fresh, 1), true); assert.equal(fresh.cv, 1)
  assert.deepEqual(guestProgress({ done: { '3-4': 1 } }).done, { '3-5': 1 })
  assert.deepEqual(guestProgress({ cv: 2, done: { '3-4': 1 } }).done, { '3-4': 1 })
})

test('huy hiệu Hạ trùm theo nút cuối của lộ trình: 12 nút là -11, 6 nút là -5', async () => {
  const { computeBadges } = await import('../app/utils/badges.ts')
  const base = { streak: 0, tac: {}, eye: [], did: [], xp: 0, bank: [], totalLessons: 72 }
  const boss = (cv: number, done: Record<string, number>) => computeBadges({ ...base, cv, done }).find(b => b.id === 'boss')!.on
  assert.strictEqual(boss(2, { '1-11': 1 }), true)
  assert.strictEqual(boss(2, { '1-5': 1 }), false)
  assert.strictEqual(boss(1, { '1-5': 1 }), true)
})

test('guestProgress nhận seen hợp lệ, bỏ khoá và giá trị sai', () => {
  assert.deepEqual(guestProgress({ cv: 2, seen: { c1: 100, c3: 42, x: 5, c4: 300, c5: '1' } }).seen, { c1: 100, c3: 42 })
  assert.equal(guestProgress({ cv: 2, seen: [1] }).seen, undefined)
  assert.equal('seen' in guestProgress({ cv: 2 }), false)
})
