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
  for (const ph of ['mid', 'post'] as const) { // Mid/Post cùng số câu, cùng dạng; câu thật, đủ đáp án, đáp án nằm trong phương án
    const kt = sectionsOf(ph).flatMap(s => s.items).filter(q => q.code.startsWith('KT'))
    assert.equal(sectionsOf(ph).flatMap(s => s.items).length, 39)
    assert.deepEqual(kt.map(q => q.options!.length), [4, 4, 4, 4, 5, 5, 5, 5, 4, 4, 4, 4, 4, 4, 4])
    for (const q of kt) assert.ok([...ANSWER_KEY[ph][q.code]!].every(v => q.options!.some(o => o.v === v)), `${ph} ${q.code}`)
    assert.equal(scoreTest(ph, full(ANSWER_KEY[ph])).correct, 15)
  }
  assert.notEqual(sectionsOf('mid').at(-1)!.items[0]!.text, sectionsOf('post').at(-1)!.items[0]!.text)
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

test('chỉ người tham gia nghiên cứu phải làm; Mid-test mở sau 7 ngày, Post-test sau 14 ngày', () => {
  const t0 = Date.parse('2026-11-01T00:00:00Z')
  const pre = { submittedAt: new Date(t0).toISOString() } as any
  const done = {} as any
  assert.equal(needOf(false, null, null, null), null)
  assert.equal(needOf(true, null, null, null), 'pre')
  assert.equal(needOf(true, pre, null, null, t0 + 6 * 864e5), null)
  assert.equal(needOf(true, pre, null, null, t0 + 7 * 864e5), 'mid')
  assert.equal(needOf(true, pre, done, null, t0 + 13 * 864e5), null)
  assert.equal(needOf(true, pre, done, null, t0 + 14 * 864e5), 'post')
  assert.equal(needOf(true, pre, null, null, t0 + 15 * 864e5), 'mid') // trễ hạn: làm Mid trước rồi tới Post
  assert.equal(needOf(true, pre, done, done, t0 + 20 * 864e5), null)
  assert.equal(needOf(false, pre, null, null, t0 + 20 * 864e5), null) // tắt nghiên cứu: không thu sau hai tuần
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

test('thống kê ba lần đo: đếm hạn, so cặp, ANOVA, độ tin cậy chỉ trên người đang tham gia nghiên cứu', async () => {
  const { testStats } = await import('../server/utils/pretest-stats.ts')
  const t0 = Date.parse('2026-11-01T00:00:00Z'), day = 864e5
  const rec = (uid: string, phase: 'pre' | 'mid' | 'post', at: number, ktOk: number, lik: number) => {
    const key = ANSWER_KEY[phase], a = full(key)
    for (const c of Object.keys(a)) if (/^(AWA|DET|RES|PRE)\d$/.test(c)) a[c] = Math.min(5, lik + (c.endsWith('1') ? 0 : 1))
    Object.keys(key).slice(ktOk).forEach(c => { a[c] = key[c]!.length > 1 ? ['A'] : (key[c] === 'A' ? 'B' : 'A') })
    return { uid, phase, startedAt: null, submittedAt: new Date(at).toISOString(), ...scoreTest(phase, a) } as any
  }
  const U = ['a', 'b', 'c', 'd', 'x']
  const m = { pre: new Map(), mid: new Map(), post: new Map() } as any
  U.forEach((u, i) => m.pre.set(u, rec(u, 'pre', t0, 5 + i, 2)))
  ;['a', 'b', 'c', 'x'].forEach((u, i) => m.mid.set(u, rec(u, 'mid', t0 + 8 * day, 8 + i, 3)))
  ;['a', 'b', 'c', 'x'].forEach((u, i) => m.post.set(u, rec(u, 'post', t0 + 15 * day, 10 + (i % 2) + i, 4)))
  const s = testStats(U, u => u !== 'x', m, t0 + 16 * day)
  assert.deepEqual(s.n, { accounts: 5, research: 4, pre: 4, mid: 3, post: 3, all3: 3, midDue: 4, midLate: 1, postDue: 4, postLate: 1 })
  assert.equal(s.gaps.mid!.median, 8)
  assert.equal(s.pairs.length, 15)
  const kt = s.pairs.find(p => p.k === 'KT' && p.a === 'pre' && p.b === 'post')!
  assert.equal(kt.n, 3); assert.ok(kt.tt!.gain > 0); assert.ok(kt.pAdj! >= kt.tt!.p)
  assert.equal(s.anova.find(a => a.k === 'KT')!.r!.n, 3)
  assert.equal(s.items.length, 15); assert.equal(s.items[0]!.pre!.p, 1)
  assert.equal(s.desc[0]!.pre.n, 4)
})

test('tài khoản cũ: bài Post đề giữ chỗ không tính, làm lại bằng đề thật, bài cũ được cất; Mid tới hạn theo ngày nộp Pre đã lưu', async () => {
  const day = 864e5, preAt = new Date(Date.now() - 16 * day).toISOString(), oldPostAt = new Date(Date.now() - 2 * day).toISOString()
  const kv = new Map<string, unknown>([
    ['prefs:u9', { profile: { age: '13-17', consent: true } }],
    ['pt:pre:u9', { uid: 'u9', phase: 'pre', submittedAt: preAt }],
    ['pt:post:u9', { uid: 'u9', phase: 'post', submittedAt: oldPostAt, correct: 3 }], // bản cũ, không có ver
    ['pt-start:post:u9', new Date(Date.now() - 2 * day - 6e5).toISOString()],
  ])
  Object.assign(globalThis, { useStorage: () => ({ getItem: async (k: string) => kv.get(k) ?? null, setItem: async (k: string, v: unknown) => void kv.set(k, v) }) })
  const { getTest, testStatus, saveTest, startTest } = await import('../server/utils/pretest.ts')
  assert.equal(await getTest('post', 'u9'), null)
  assert.equal((await testStatus('u9')).need, 'mid') // quá 14 ngày, chưa Mid: làm Mid trước
  assert.ok(await saveTest('mid', 'u9', full(ANSWER_KEY.mid)))
  assert.equal((await testStatus('u9')).need, 'post')
  const started = await startTest('post', 'u9')
  assert.ok(started > oldPostAt) // giờ bắt đầu cũ của bài đề giữ chỗ bị bỏ
  assert.equal(await startTest('post', 'u9'), started) // mở lại trang không đổi giờ bắt đầu
  const rec = await saveTest('post', 'u9', full(ANSWER_KEY.post))
  assert.equal(rec!.ver, 2); assert.equal(rec!.correct, 15)
  assert.equal((kv.get('pt-old:post:u9') as any).correct, 3)
  assert.equal(await saveTest('post', 'u9', full(ANSWER_KEY.post)), null) // nộp lần hai không ghi đè
  assert.equal((await testStatus('u9')).need, null)
})
