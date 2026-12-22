import { test, after } from 'node:test'
import assert from 'node:assert'
import { kvSetup } from './_kv.ts'

let flags = 'phim'
const { mock } = await kvSetup({
  useRuntimeConfig: () => ({ features: flags }),
  defineEventHandler: (f: any) => f,
  getRouterParam: (e: any, k: string) => e.params[k],
  readBody: async (e: any) => e.body,
  setHeader: () => {},
  localLimit: () => {},
  rateLimit: async () => {},
  clientIp: () => 'ip',
  sessionAccount: async (e: any) => e.acc ?? null,
})
after(() => mock.close())
const get = (await import('../server/api/phim/[id].get.ts')).default as any
const xem = (await import('../server/api/phim/[id]/xem.post.ts')).default as any
const { kv } = await import('../server/utils/guard.ts')
const exp = { u: { uid: 'u_exp' }, prefs: { profile: { age: '13-17', consent: true } }, ts: { research: true } }
const keys = async () => (await kv!.keys('*')).filter((k: string) => /^(stat:phim|evphim:)/.test(k))

test('tài khoản đang thực nghiệm: 403 và không ghi gì', async () => {
  await assert.rejects(get({ params: { id: 'c1' }, acc: exp }), (e: any) => e.statusCode === 403)
  await xem({ params: { id: 'c1' }, acc: exp, body: { pct: 100 } })
  assert.deepEqual(await keys(), [])
})
test('khách, cờ bật: 200; không có phim: 404', async () => {
  const f = await get({ params: { id: 'c1' } })
  assert.equal(f.id, 'c1')
  await assert.rejects(get({ params: { id: 'c99' } }), (e: any) => e.statusCode === 404)
})
test('khách <13 xem hết: có stat, không có nhật ký', async () => {
  await xem({ params: { id: 'c1' }, body: { pct: 100, guest: { player: 'p_ab12cd34', age: '<13', consent: true } } })
  assert.equal((await kv!.hgetall('stat:phim') as any)['c1:xong'], 1)
  assert.deepEqual((await keys()).filter((k: string) => k.startsWith('evphim:')), [])
  await xem({ params: { id: 'c1' }, body: { pct: 42, bo: 31, guest: { player: 'p_ab12cd34', age: '18-59', consent: true } } })
  assert.equal((await keys()).filter((k: string) => k.startsWith('evphim:')).length, 1)
})
test('tài khoản bỏ qua phim ngay từ đầu: seen ≥ 1 để không bị ép xem lại', async () => {
  const { getUser } = await import('../server/utils/users.ts')
  const acc = { u: { uid: 'u_skip', name: 'A', created: 1 }, prefs: { profile: { age: '18-59', consent: false } }, ts: null }
  await xem({ params: { id: 'c2' }, acc, body: { pct: 0, bo: 0 } })
  assert.equal((await getUser('u_skip') as any)?.progress?.seen?.c2, 1)
})
test('cờ phim tắt: 403', async () => {
  flags = ''
  await assert.rejects(get({ params: { id: 'c2' } }), (e: any) => e.statusCode === 403)
  flags = 'phim'
})

test('/api/dich: cờ en tắt hoặc tài khoản thực nghiệm thì 403', async () => {
  const dich = (await import('../server/api/dich.post.ts')).default as any
  flags = 'phim'
  await assert.rejects(dich({ body: { q: ['Xin chào'] } }), (e: any) => e.statusCode === 403)
  flags = 'phim,en'
  await assert.rejects(dich({ body: { q: ['Xin chào'] }, acc: exp }), (e: any) => e.statusCode === 403)
  flags = 'phim'
})

test('/api/dich: câu quá dài trả null đúng chỗ, câu sau không nhận nhầm bản dịch', async () => {
  const dich = (await import('../server/api/dich.post.ts')).default as any
  const f0 = globalThis.fetch
  globalThis.fetch = (async (_u: any, o: any) => new Response(JSON.stringify([[['EN:' + new URLSearchParams(o.body).get('q')!.split('\n').join('\nEN:')]]]))) as any
  flags = 'phim,en'
  try {
    const r = await dich({ body: { q: ['x'.repeat(1001), 'Chào bạn', 7] } })
    assert.deepStrictEqual(r.t, [null, 'EN:Chào bạn', null])
  } finally { globalThis.fetch = f0; flags = 'phim' }
})
