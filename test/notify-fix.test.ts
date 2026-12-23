import { test } from 'node:test'
import assert from 'node:assert'
import { fixNotify } from '../server/utils/notify-fix.ts'
import { DATASETS } from '../server/utils/datasets.js'
import { overview } from '../server/utils/analysis.js'

const T0 = Date.parse('2026-12-01T08:00:00Z')
// một lượt chơi bản cũ: [lừa?, rtMs]; correct ghi theo lỗi cũ (luôn bằng !scam)
function run(list: [boolean, number][], at = T0, player = 'p_aaaa') {
  let shown = at
  return list.map(([scam, rtMs], k) => {
    const t = new Date(shown + rtMs).toISOString(); shown += rtMs + 1600
    return { player, age: '18-59', t, recv: t, mode: 'mini-thongbao', item: 'notify:' + k, kind: 'notify', scam, correct: !scam, rtMs }
  })
}
const got = (rows: any[]) => rows.map(r => [r.correct, r.fix])

test('sửa đúng lần chạm và lần để trôi, kể cả khi phải dựa vào thứ tự tin', () => {
  // tin 0 hạn 6500, tin 2 hạn 6000, tin 3 hạn 5750: cùng 5900 ms nhưng tin 2 là chạm, tin 3 là trôi
  const ev = run([[true, 1200], [false, 1500], [true, 5900], [false, 5900], [true, 5520]])
  const before = structuredClone(ev), out = fixNotify(ev, '')
  assert.deepEqual(got(out), [[true, 1], [false, 1], [true, 2], [true, 2], [false, 2]])
  assert.deepEqual(out.map(r => r.correctRaw), ev.map(r => r.correct))
  assert.deepEqual(ev, before, 'không được sửa dữ liệu gốc')
})

test('loại dòng không tin được', () => {
  assert.deepEqual(got(fixNotify(run([[true, 40], [false, 9000]]), '')), [[null, 3], [null, 4]])
  const lost = run([[false, 1000], [false, 1000], [false, 5900], [true, 1000]]); lost.splice(1, 1)
  assert.deepEqual(got(fixNotify(lost, '')), [[false, 1], [null, 5], [true, 1]], 'mất sự kiện giữa lượt')
})

test('lượt mới đếm lại từ đầu, lô gửi trùng không làm lệch', () => {
  const a = run([[true, 1000], [true, 1000], [true, 1000]]), b = run([[false, 6400]], T0 + 20_000)
  assert.deepEqual(got(fixNotify([...a, ...a, ...b], '')).at(-1), [false, 2])
})

test('chỉ sửa dòng trước mốc v1.1.2, không đụng trò khác', () => {
  const ev = run([[true, 1000], [true, 1000]]), other = { ...ev[0], mode: 'gac-cong', kind: 'domain' }
  const out = fixNotify([...ev, other], ev[1].t)
  assert.equal(out[0].fix, 1); assert.equal(out[1], ev[1]); assert.equal(out[2], other)
  const late = { ...ev[0], t: '2027-06-01T00:00:00Z' } // đồng hồ máy người chơi chạy nhanh
  assert.equal(fixNotify([late], '2026-12-31T00:00:00Z')[0].fix, 1)
})

test('file xuất giữ correct gốc cạnh giá trị đã sửa; thống kê dùng giá trị đã sửa và bỏ dòng loại', () => {
  const all = fixNotify(run([[true, 1000], [false, 1000], [true, 40]]), '')
  const { vars, rows } = DATASETS['quyet-dinh'].build(all), col = (n: string) => rows.map((r: any[]) => r[vars.findIndex((v: any) => v.name === n)])
  assert.deepEqual(col('correct'), [0, 1, 0])
  assert.deepEqual(col('correct_fix'), [1, 0, null])
  assert.deepEqual(col('sdt'), [1, 3, null])
  assert.deepEqual(col('fix'), [1, 1, 3])
  const o = overview(all)
  assert.deepEqual([o.decisions, o.overall.hits, o.overall.fas, o.notifyFix], [2, 1, 1, { fixed: 2, excluded: 1 }])
})
