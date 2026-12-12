import { test, after } from 'node:test'
import assert from 'node:assert'
import { kvSetup } from './_kv.ts'

const { mock, storage } = await kvSetup()
after(() => mock.close())
const runs = await import('../server/utils/runs.ts')
Object.assign(globalThis, { getMany: runs.getMany, AGES: runs.AGES })
const store = await import('../server/utils/store.ts')
const { cleanEvents } = await import('../server/utils/events.ts')

const body = { player: 'p_abcd', age: '13-17', ctx: { size: 'md', touch: true }, events: [
  { t: '2026-12-12T01:00:00Z', type: 'answer', mode: 'bai', lesson: '1-0', item: 'q1', kind: 'choice', correct: true, rtMs: 5000.4, detail: { a: 1 } },
  { t: '2026-12-12T01:00:09Z', type: 'end', outcome: 'win', durMs: 60000, junk: 'bỏ' },
] }

test('làm sạch nhật ký: giữ trường đã biết, chặn dữ liệu sai và người dưới 12 tuổi', () => {
  const rows = cleanEvents(body, 'e_1')
  assert.equal(rows.length, 2)
  assert.equal(rows[0].uid, 'e_1')
  assert.equal(rows[0].rtMs, 5000)
  assert.deepEqual(rows[0].detail, { a: 1 })
  assert.equal(rows[0].size, 'md')
  assert.equal((rows[1] as any).junk, undefined)
  assert.throws(() => cleanEvents({ ...body, player: 'x' }))
  assert.throws(() => cleanEvents({ ...body, age: '<13' }))
  assert.throws(() => cleanEvents({ ...body, events: Array(201).fill({}) }))
})

test('readEvents trả đủ dòng ở khoá cũ lẫn danh sách theo ngày', async () => {
  const old = cleanEvents(body)
  await storage.setItem('events:1-aaaa', old)
  const fresh = Array.from({ length: 2500 }, (_, i) => ({ ...old[0], t: String(i) }))
  for (let i = 0; i < fresh.length; i += 200) await store.appendEvents(fresh.slice(i, i + 200))
  const all = await store.readEvents()
  assert.equal(all.length, old.length + fresh.length)
  assert.deepEqual(all.slice(old.length).map(r => r.t), fresh.map(r => r.t))
  assert.equal(all[0].type, 'answer')
})
