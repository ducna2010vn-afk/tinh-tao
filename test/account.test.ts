import { test, after } from 'node:test'
import assert from 'node:assert'
import { kvSetup } from './_kv.ts'

const { mock, storage } = await kvSetup()
after(() => mock.close())
const U = await import('../server/utils/users.ts')

test('tên đăng nhập: chuẩn hoá và kiểm hợp lệ', () => {
  assert.equal(U.loginKey('  Nguyễn   Văn A '), 'nguyễn văn a')
  assert.equal(U.loginKey('NGUYỄN VĂN A'), U.loginKey('nguyễn văn a'))
  assert.ok(U.validName('An_2.k9'))
  assert.ok(U.validName('lananh2010'))
  assert.ok(!U.validName('Trần Thị Bình'))
  assert.ok(!U.validName('lan anh'))
  assert.ok(!U.validName('ab'))
  assert.ok(!U.validName('a@b.vn'))
  assert.ok(!U.validName('a-b-c'))
  assert.ok(!U.validName('x'.repeat(21)))
  assert.match(U.nameUid('an'), /^n_[0-9a-f]{20}$/)
})

test('nạp chỉ mục tên tài khoản cũ một lần, tên trùng thành "!", tạo tên mới không đè', async () => {
  await storage.setItem('users:e_1', { uid: 'e_1', email: 'a@x.vn', name: 'An', created: 1 })
  await storage.setItem('users:e_2', { uid: 'e_2', email: 'b@x.vn', name: ' an ', created: 1 })
  await storage.setItem('users:e_3', { uid: 'e_3', email: 'c@x.vn', name: 'Bình', created: 1 })
  assert.equal(await U.ensureNameIndex(), true)
  assert.equal(await U.uidByName('an'), '!')
  assert.equal(await U.uidByName('bình'), 'e_3')
  assert.equal(await U.claimName('an', 'n_x'), false)
  assert.equal(await U.claimName('bình', 'n_x'), false)
  const k = U.loginKey('Chi Mới'), id = U.nameUid(k)
  assert.equal(await U.claimName(k, id), true)
  assert.equal(await U.claimName(k, 'n_khac'), false)
  assert.equal(await U.uidByName(k), id)
})

test('loadAccount đọc tài khoản, cài đặt, khảo sát trong một lệnh', async () => {
  await storage.setItem('prefs:e_3', { profile: { age: '13-17', consent: true } })
  const before = mock.stats().cmds.mget ?? 0
  const a = await U.loadAccount('e_3')
  assert.equal(a?.u.name, 'Bình')
  assert.equal(a?.prefs.profile?.age, '13-17')
  assert.equal(a?.ts.research, true)
  assert.equal(a?.ts.need, 'pre')
  assert.equal((mock.stats().cmds.mget ?? 0) - before, 1)
  assert.equal(await U.loadAccount('khong_co'), null)
})

test('băm tiến độ: ổn định giữa hai lần, đổi khi KN đổi', async () => {
  await storage.setItem('users:t_d1', { uid: 't_d1', name: 'Dò', created: 1, progress: { pv: 2, cv: 2, xp: 10, streak: 1, lastDay: '2026-12-19', done: { '1-0': 1 }, best: {}, wrong: [], did: [], tac: {}, eye: [], badges: [], inv: {}, xpDay: {}, paid: {}, notes: [] } })
  const a = (await U.progressDigest(5000)).find(r => r.uid === 't_d1')!
  const b = (await U.progressDigest(5000)).find(r => r.uid === 't_d1')!
  assert.equal(a.h, b.h)
  const u: any = await storage.getItem('users:t_d1'); u.progress.xp = 11; await storage.setItem('users:t_d1', u)
  const c = (await U.progressDigest(5000)).find(r => r.uid === 't_d1')!
  assert.notEqual(a.h, c.h)
  assert.equal(c.done, 1)
})
