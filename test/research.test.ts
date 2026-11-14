import { test } from 'node:test'
import assert from 'node:assert'
import { tP, welch, paired, alpha, experiment, survey } from '../server/utils/research.js'
import { POLICIES, masteryOf } from '../app/utils/bkt.js'
import { ITEMS } from '../app/utils/survey.js'

test('giá trị p của phân phối t khớp bảng tra', () => {
  assert.ok(Math.abs(tP(2.0, 10) - 0.0734) < 1e-3)
  assert.ok(Math.abs(tP(2.228, 10) - 0.05) < 1e-3)
  assert.ok(Math.abs(tP(1.96, 1e6) - 0.05) < 1e-3)
})

test('t-test Welch, t cặp và Cronbach α', () => {
  const w = welch([1, 2, 3, 4, 5], [3, 4, 5, 6, 7])!
  assert.ok(Math.abs(w.t + 2) < 1e-9 && Math.abs(w.df - 8) < 1e-9)
  assert.ok(paired([1, 2, 3, 4], [2, 3, 5, 5])!.gain === 1.25)
  // Ba câu giống hệt nhau: α = 1
  assert.ok(Math.abs(alpha([{ a: 1, b: 1, c: 1 }, { a: 3, b: 3, c: 3 }, { a: 5, b: 5, c: 5 }], ['a', 'b', 'c'])! - 1) < 1e-9)
})

test('thực nghiệm: điểm d′ theo người, nhóm, lần đo; bỏ câu làm lại', () => {
  const ev = (code: string, group: string, phase: string, item: string, scam: boolean, correct: boolean, t = '2026-11-01') => ({ player: 'p_' + code.toLowerCase(), xcode: code, xgroup: group, phase, item, scam, correct, t })
  const all = []
  for (const [code, group] of [['A1', 'game'], ['B1', 'doc']]) for (const phase of ['pre', 'post1'])
    for (let i = 0; i < 10; i++) all.push(ev(code, group, phase, `s${i}`, true, phase === 'post1' || i < 5), ev(code, group, phase, `r${i}`, false, true))
  all.push(ev('A1', 'game', 'pre', 's0', true, false, '2026-11-02')) // làm lại câu s0: bị bỏ
  const r = experiment(all, { A1: { group: 'game', joined: '' }, B1: { group: 'doc', joined: '' } })
  const a = r.people.find(p => p.code === 'A1')!
  assert.equal(a.n_pre, 20)
  assert.equal(a.hit_pre, 0.5)
  assert.ok(a.d_post1 > a.d_pre)
  assert.equal(r.counts.game, 1)
})

test('khảo sát: câu đảo chiều, điểm nhóm', () => {
  const row = Object.fromEntries(ITEMS.map(i => [i.id, 5]))
  const s = survey([{ ...row, freq: 1, channel: 2, victim: 1 }])
  assert.equal(s.n, 1)
  assert.equal(s.scales.find(x => x.id === 'NT')!.mean, (5 + 1 + 5 + 1 + 5) / 5) // NT2*, NT4* đổi thành 1
})

test('chọn câu thích ứng ưu tiên nhóm yếu nhất', () => {
  const { L } = masteryOf([{ tactic: 2, correct: true }, { tactic: 2, correct: true }, { tactic: 3, correct: false }])
  assert.equal(POLICIES.adaptive(0, L, () => 0, [2, 3, 4]), 3)
  assert.equal(POLICIES.fixed(5, L, () => 0, [2, 3]), 3)
})

test('phiếu khảo sát: từ chối giá trị ngoài thang và câu thiếu', async () => {
  const { cleanSurvey, ITEMS: IT } = await import('../app/utils/survey.js')
  const ok = { freq: 1, channel: 2, victim: 1, ...Object.fromEntries(IT.map(i => [i.id, 3])), OP1: ' hay ', OP9: 'x' }
  assert.equal(cleanSurvey(ok)!.OP1, 'hay')
  assert.equal((cleanSurvey(ok) as any).OP9, undefined) // trường lạ bị bỏ
  assert.equal(cleanSurvey({ ...ok, NT1: 7 }), null)
  assert.equal(cleanSurvey({ ...ok, NT1: 2.5 }), null)
  const { freq, ...noFreq } = ok
  assert.equal(cleanSurvey(noFreq), null)
})
