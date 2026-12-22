import { test } from 'node:test'
import assert from 'node:assert'
import { gtx } from '../server/utils/gtx.ts'

test('dịch máy: Google chặn (429) thì báo lỗi ngay và nghỉ, không gọi lại liên tục', async () => {
  const real = globalThis.fetch
  let n = 0
  globalThis.fetch = (async () => { n++; return new Response('', { status: 429 }) }) as typeof fetch
  try {
    const t0 = Date.now()
    await assert.rejects(gtx(['Xin chào']))
    await assert.rejects(gtx(['Tạm biệt']))
    assert.ok(Date.now() - t0 < 500)
    assert.equal(n, 1)
  } finally { globalThis.fetch = real }
})
