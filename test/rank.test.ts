import { test, after } from 'node:test'
import assert from 'node:assert'
import { kvSetup } from './_kv.ts'

const { mock, storage } = await kvSetup()
after(() => mock.close())
const runs = await import('../server/utils/runs.ts')
const users = await import('../server/utils/users.ts')
const { freshProgress, today, addDay } = await import('../app/utils/reward.ts')
Object.assign(globalThis, { getMany: runs.getMany, getUser: users.getUser, saveUser: users.saveUser, siteStats: async () => ({ players: 0, visitors: 0 }) })
const R = await import('../server/utils/rank.ts')

const d = today(Date.now())
const xpDay = (o: Record<number, number>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [addDay(d, -Number(k)), v]))
const mk = (uid: string, name: string, days: Record<number, number>) => ({ uid, name, email: uid + '@x.vn', created: 1, progress: { ...freshProgress(), xpDay: xpDay(days) } })
const seed = [
  mk('e_a', 'An', { 0: 30, 1: 20, 9: 50 }),
  mk('e_b', 'Bảo', { 0: 30, 3: 10 }),
  mk('e_c', 'Châu', { 2: 70 }),
  mk('e_d', 'Dũng', { 40: 500 }),
  mk('e_e', 'Em', {}),
]
for (const u of seed) await storage.setItem(`users:${u.uid}`, u)
await storage.setItem('prefs:e_c', { settings: { shortName: true } })

test('bảng ZSET khớp cách tính cũ trên mọi kỳ, kể cả bằng KN xếp theo tên', async () => {
  const withShort = seed.map(u => ({ ...u, short: u.uid === 'e_c' ? true : undefined }))
  for (const per of ['day', 'week', 'month'] as const) {
    assert.deepEqual(await R.rankRows(per, d), runs.board(withShort, per, d), per)
  }
  assert.ok(await storage.hasItem('lb:init'))
})

test('addXp ghi tổng KN ngày, không giảm khi ghi bản cũ, đặt tên lần đầu', async () => {
  const p = { xpDay: { [d]: 10 } }
  await R.addXp('n_moi', 'Mới', p)
  await R.addXp('n_moi', 'Mới', { xpDay: { [d]: 40 } })
  await R.addXp('n_moi', 'Mới', { xpDay: { [d]: 25 } })
  const row = (await R.rankRows('day', d)).find(r => r.uid === 'n_moi')
  assert.deepEqual(row, { uid: 'n_moi', name: 'Mới', xp: 40 })
})

test('rankOf: hạng của mình lấy từ tiến độ mới nhất', async () => {
  const me = { ...mk('e_e', 'Em', { 0: 1000 }) }
  const r = await R.rankOf('day', me as any)
  assert.deepEqual(r.me, { rank: 1, xp: 1000, name: 'Em' })
  assert.equal(r.top[0]!.me, true)
})
