import { test, after } from 'node:test'
import assert from 'node:assert'
import { kvSetup } from './_kv.ts'

const { mock } = await kvSetup()
after(() => mock.close())
const S = await import('../server/utils/stats.ts')

test('đếm ẩn danh: khoá lạ bị từ chối, đếm theo tháng, bỏ qua tài khoản thực nghiệm', async () => {
  await assert.rejects(S.countDem('xx', false), /Không hợp lệ/)
  await assert.rejects(S.countDem(undefined, false), /Không hợp lệ/)
  const t = Date.UTC(2026, 11, 20)
  assert.equal(await S.countDem('cai:hoi', false, t), true)
  await S.countDem('cai:hoi', false, t)
  assert.equal(await S.countDem('cai:hoi', true, t), false)
  await S.countDem('doi:en', false, t)
  assert.deepEqual(await S.readHash('stat:cai'), { '2026-12:hoi': 2 })
  assert.deepEqual(await S.readHash('stat:doi'), { '2026-12:en': 1 })
})
