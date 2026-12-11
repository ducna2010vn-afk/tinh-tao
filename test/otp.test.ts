import { test } from 'node:test'
import assert from 'node:assert'

test('mã đăng nhập: sai đủ 5 lần thì khoá, đúng thì ra vé, vé chỉ dùng được một lần', async () => {
  const kv = new Map<string, unknown>()
  Object.assign(globalThis, {
    useStorage: () => ({ getItem: async (k: string) => kv.get(k) ?? null, setItem: async (k: string, v: unknown) => void kv.set(k, v), removeItem: async (k: string) => void kv.delete(k) }),
  })
  const { issueCode, checkCode, takeTicket } = await import('../server/utils/otp.ts')
  const other = (c: string) => (c === '000000' ? '111111' : '000000')

  const { code } = (await issueCode('a@b.vn')) as { code: string }
  assert.deepEqual(await checkCode('a@b.vn', other(code)), { left: 4 })
  const { ticket } = (await checkCode('a@b.vn', code)) as { ticket: string }
  assert.deepEqual(await checkCode('a@b.vn', code), { left: 0 }) // mã đã dùng thì hết hiệu lực
  assert.equal(await takeTicket(ticket), 'a@b.vn')
  assert.equal(await takeTicket(ticket), null)

  kv.clear()
  const { code: c2 } = (await issueCode('a@b.vn')) as { code: string }
  for (let i = 0; i < 5; i++) await checkCode('a@b.vn', other(c2))
  assert.deepEqual(await checkCode('a@b.vn', c2), { left: 0 }) // đoán mò đủ 5 lần: mã đúng cũng không qua
})
