import { test } from 'node:test'
import assert from 'node:assert/strict'
import { scoreTest, needOf, inResearch, ANSWER_KEY } from '../server/utils/pretest.ts'
import { sectionsOf } from '../app/data/pretest.ts'

// Bài đủ câu: Likert = 4, TT/TX chọn phương án đầu, KT theo đáp án truyền vào.
const full = (kt: Record<string, string>) => {
  const a: Record<string, unknown> = {}
  for (const s of sectionsOf('pre')) for (const q of s.items) {
    if (q.code.startsWith('KT')) { const k = kt[q.code]!; a[q.code] = q.multi ? k.split('') : k }
    else a[q.code] = s.likert ? 4 : q.multi ? [q.options![0]!.v] : q.options![0]!.v
  }
  return a
}

test('phiếu đủ 39 câu: 24 câu khảo sát và KT1–KT15', () => {
  const qs = sectionsOf('pre').flatMap(s => s.items)
  assert.equal(qs.length, 39)
  assert.equal(qs.filter(q => q.code.startsWith('KT')).length, 15)
  assert.deepEqual(qs.filter(q => q.reverse).map(q => q.code), ['NT2', 'NT4'])
  assert.equal(sectionsOf('post').flatMap(s => s.items).length, 39) // Post-test cùng số câu, cùng dạng
})

test('chấm đúng hết là 15/15; câu nhiều đáp án sai khi chọn thừa hoặc thiếu', () => {
  const r = scoreTest('pre', full(ANSWER_KEY.pre))
  assert.equal(r.correct, 15); assert.equal(r.pct, 1); assert.equal(r.means.AWA, 4)
  const thua = scoreTest('pre', full({ ...ANSWER_KEY.pre, KT5: 'ACDE', KT6: 'BC', KT1: 'B' }))
  assert.equal(thua.correct, 12)
  assert.equal(thua.kt.KT5!.ok, false); assert.equal(thua.kt.KT6!.ok, false); assert.equal(thua.kt.KT1!.chon, 'B')
  // thứ tự chọn không ảnh hưởng
  const a = full(ANSWER_KEY.pre); a.KT7 = ['D', 'A', 'C']
  assert.equal(scoreTest('pre', a).kt.KT7!.ok, true)
})

test('thiếu câu hoặc giá trị lạ thì không nhận', () => {
  const a = full(ANSWER_KEY.pre); delete a.NT3
  assert.throws(() => scoreTest('pre', a), /NT3/)
  const b = full(ANSWER_KEY.pre); b.AWA1 = 6
  assert.throws(() => scoreTest('pre', b), /AWA1/)
  const c = full(ANSWER_KEY.pre); c.TX2 = []
  assert.throws(() => scoreTest('pre', c), /TX2/)
  assert.throws(() => scoreTest('pre', null))
})

test('chỉ người tham gia nghiên cứu phải làm; Post-test mở sau 14 ngày', () => {
  const t0 = Date.parse('2026-11-01T00:00:00Z')
  const pre = { submittedAt: new Date(t0).toISOString() } as any
  assert.equal(needOf(false, null, null), null)
  assert.equal(needOf(true, null, null), 'pre')
  assert.equal(needOf(true, pre, null, t0 + 13 * 864e5), null)
  assert.equal(needOf(true, pre, null, t0 + 14 * 864e5), 'post')
  assert.equal(needOf(true, pre, {} as any, t0 + 20 * 864e5), null)
  assert.equal(needOf(false, pre, null, t0 + 20 * 864e5), null) // tắt nghiên cứu: không thu sau hai tuần
  assert.equal(inResearch({ age: '<13', consent: true }), false)
  assert.equal(inResearch({ age: '13-17', consent: true }), true)
})

test('máy chủ chặn chơi khi tài khoản tham gia nghiên cứu chưa làm Pre-test', async () => {
  const kv = new Map<string, unknown>([['prefs:u1', { profile: { age: '13-17', consent: true } }], ['prefs:u2', { profile: { age: '13-17', consent: false } }]])
  Object.assign(globalThis, {
    useStorage: () => ({ getItem: async (k: string) => kv.get(k) ?? null, setItem: async (k: string, v: unknown) => void kv.set(k, v) }),
    createError: (e: { statusCode: number }) => Object.assign(new Error('blocked'), e),
  })
  const { requirePlayable } = await import('../server/utils/pretest.ts')
  await assert.rejects(requirePlayable('u1'), (e: any) => e.statusCode === 403)
  await requirePlayable('u2') // không tham gia nghiên cứu: chơi được
  kv.set('pt:pre:u1', { submittedAt: new Date().toISOString() })
  await requirePlayable('u1') // đã nộp Pre-test: chơi được
})
