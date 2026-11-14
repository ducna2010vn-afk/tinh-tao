import { test } from 'node:test'
import assert from 'node:assert'
import { phaseReady, GAP_DAYS } from '../server/utils/experiment.ts'

test('bài đo chỉ mở đúng thứ tự, bài cuối sau đủ hai tuần', () => {
  const r = { group: 'doc' as const, joined: '2026-11-01T00:00:00Z' }
  assert.ok(phaseReady(r, 'pre'))
  assert.ok(!phaseReady(r, 'post1'))
  const post1 = '2026-11-02T00:00:00Z', t = new Date(post1).getTime()
  assert.ok(phaseReady({ ...r, pre: '2026-11-01T01:00:00Z' }, 'post1'))
  assert.ok(!phaseReady({ ...r, pre: '2026-11-01T01:00:00Z', post1 }, 'post2', t + (GAP_DAYS - 1) * 864e5))
  assert.ok(phaseReady({ ...r, pre: '2026-11-01T01:00:00Z', post1 }, 'post2', t + GAP_DAYS * 864e5))
})
