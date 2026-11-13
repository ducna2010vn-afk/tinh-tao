// Chạy: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sendEvents } from '../app/utils/sendEvents.ts'

test('gửi lỗi thì dừng sau một lần, không gửi dồn liên tục', async () => {
  const s = { events: Array(450).fill({}), sent: 0 }
  let calls = 0
  await sendEvents(s, async () => { calls++; throw new Error('429') })
  assert.equal(calls, 1)
  assert.equal(s.sent, 0)
})

test('gửi được thì chia lô 200 tới hết; tắt đồng ý thì dừng', async () => {
  const s = { events: Array(450).fill({}), sent: 0 }
  const sizes: number[] = []
  await sendEvents(s, async b => { sizes.push(b.length) })
  assert.deepEqual(sizes, [200, 200, 50])
  assert.equal(s.sent, 450)
  const t = { events: Array(10).fill({}), sent: 0 }
  await sendEvents(t, async () => {}, () => false)
  assert.equal(t.sent, 0)
})
