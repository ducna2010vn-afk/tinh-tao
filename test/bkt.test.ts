import { test } from 'node:test'
import assert from 'node:assert'
import { bktTrace, tacticOf, channelOf } from '../app/utils/bkt.js'

test('BKT: đúng liên tục thì đạt thành thạo, sai liên tục thì P(L) giảm', () => {
  const up = bktTrace([true, true, true, true, true, true])
  assert.ok(up.L > 0.95 && up.toMaster !== null)
  assert.ok(bktTrace([false, false, false]).L < 0.3)
})

test('Nhóm thủ đoạn và kênh', () => {
  assert.equal(tacticOf('Chiếm tài khoản qua OTP, link giả'), 5)
  assert.equal(tacticOf('Giả danh cơ quan nhà nước'), 2)
  assert.equal(tacticOf('Lừa tình'), 4)
  assert.equal(tacticOf('x', 'domain'), 6)
  assert.equal(channelOf({ channel: 'Messenger' }), 'Mạng xã hội')
  assert.equal(channelOf({ kind: 'call' }), 'Cuộc gọi')
})

test('ước lượng tham số BKT tìm lại gần đúng bộ đã sinh dữ liệu', async () => {
  const { fitBkt } = await import('../app/utils/bkt.js')
  let a = 7; const rand = () => ((a = (a * 1103515245 + 12345) % 2147483648) / 2147483648)
  const truth = { L0: 0.2, T: 0.15, S: 0.08, G: 0.3 }
  const seqs = Array.from({ length: 300 }, () => {
    let known = rand() < truth.L0
    return Array.from({ length: 8 }, () => { const ok = known ? rand() >= truth.S : rand() < truth.G; if (!known && rand() < truth.T) known = true; return ok })
  })
  const p = fitBkt(seqs)
  assert.ok(p.fitted)
  for (const k of ['L0', 'T', 'S', 'G'] as const) assert.ok(Math.abs(p[k] - truth[k]) < 0.1, `${k}: ${p[k]} so với ${truth[k]}`)
  assert.equal(fitBkt([[true, false]]).fitted, false) // ít dữ liệu: giữ bộ khởi đầu
})
