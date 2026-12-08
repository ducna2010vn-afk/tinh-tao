// Sửa sai: câu cất lại đúng, chỉ hồi sinh bài học thua, phải đúng mọi câu.
import { test } from 'node:test'
import assert from 'node:assert'
import { endRun, freshProgress, type Ctx } from '../app/utils/reward.ts'
import { canAnswer, redeemItems, type RunRec } from '../server/utils/runs.ts'

const ctx: Ctx = { now: Date.UTC(2026, 11, 8, 5), rand: () => 0.99, who: 'u', pool: new Set(), meta: () => ({ tactic: 2, scam: true }), badges: () => [] }
const run = (mode: string, answers: [string, boolean][], items = ['a', 'b', 'c', 'd']): RunRec => {
  const r: RunRec = { id: 'x', mode, seed: 1, t0: 0, lastAt: 0, items: items.map(id => ({ id, kind: 'choice' } as any)), answers: [], last: {}, lost: 0 }
  for (const [id, ok] of answers) { r.answers.push({ id, ok }); r.last[items.indexOf(id)] = ok; if (!ok) r.lost++ }
  return r
}

test('bài thua: cất mọi câu chưa đúng (cả câu chưa làm); bài thắng / thử thách: chỉ câu từng sai', () => {
  const lost = run('bai', [['a', true], ['b', false], ['c', false]])
  assert.deepStrictEqual(redeemItems(lost, false).map(i => i.id), ['b', 'c', 'd'])
  const won = run('bai', [['a', true], ['b', false], ['b', true], ['c', true], ['d', true]])
  assert.deepStrictEqual(redeemItems(won, true).map(i => i.id), ['b'])
  assert.deepStrictEqual(redeemItems(run('ba-mang', [['a', false], ['b', true]]), false).map(i => i.id), ['a'])
  assert.deepStrictEqual(redeemItems(run('bai', [['a', true]], ['a']), true), [])
})

test('lượt sửa sai: 1 tim, sai một câu là hết', () => {
  const r = run('sua-sai', [['a', false]])
  assert.strictEqual(canAnswer(r, 1, 1e12), 'Lượt chơi đã kết thúc')
})

test('sửa đúng hết bài thua → bài tính xong, +3 KN, gỡ khỏi sổ câu sai; sai lại thì không', () => {
  const p = freshProgress(); p.wrong = ['b', 'c']; p.did = ['b', 'c']
  const ok = endRun(p, { mode: 'sua-sai', lesson: '1-2', spec: ['b', 'c'], answers: [{ id: 'b', ok: true }, { id: 'c', ok: true }], from: { mode: 'bai', won: false } }, ctx)
  assert.ok(ok.win && ok.revived)
  assert.strictEqual(p.done['1-2'], 1)
  assert.deepStrictEqual(p.wrong, [])
  assert.strictEqual(ok.parts.find(x => x.label === 'Lượt chơi')?.xp, 3 + 2) // 3 thưởng sửa sai + 1 KN mỗi câu cũ đúng
  const q = freshProgress(); q.did = ['b', 'c']
  const bad = endRun(q, { mode: 'sua-sai', lesson: '1-2', spec: ['b', 'c'], answers: [{ id: 'b', ok: true }, { id: 'c', ok: false }], from: { mode: 'bai', won: false } }, ctx)
  assert.ok(!bad.win && !bad.revived && !q.done['1-2'])
})

test('sửa sai sau bài thắng / thử thách: không đổi tiến độ bài; câu ải trùm cũng phải đúng', () => {
  const p = freshProgress(); p.did = ['b']
  const r = endRun(p, { mode: 'sua-sai', lesson: '1-2', spec: ['b'], answers: [{ id: 'b', ok: true }], from: { mode: 'bai', won: true } }, ctx)
  assert.ok(r.win && !r.revived && !p.done['1-2'])
  assert.strictEqual(r.parts.find(x => x.label === 'Lượt chơi')?.xp, 1) // không có +3: cố sai rồi sửa không cày được KN
  const q = freshProgress()
  assert.ok(!endRun(q, { mode: 'sua-sai', lesson: '1-11', spec: ['boss-1'], answers: [{ id: 'boss-1', ok: false }], from: { mode: 'bai', won: false } }, ctx).win)
})
