import { test } from 'node:test'
import assert from 'node:assert'
import { readFileSync, readdirSync } from 'node:fs'

// "nội bộ", "kiểm tra lại" cũng là lời thoại thật nên chỉ bắt khi nằm trong ngoặc
const ASIDE = /[([][^()[\]\n"|]*(kiểm tra lại|kiểm lại|soát lại|rà lại|xác minh lại|cần (kiểm|xác minh|nguồn|bổ sung)|chưa (kiểm|xác minh)|khi phát hành|cập nhật sau|bổ sung sau|ghi chú|bản nháp|re-?check|(up)?on release|before release|needs? review)[^()[\]\n"|]*[)\]]/iu
const MARK = /\b(TODO|FIXME|TBD)\b|lorem ipsum|ghi chú nội bộ|trước khi phát hành/u
const leak = (s: string) => (s.normalize('NFC').match(ASIDE) ?? s.normalize('NFC').match(MARK))?.[0]

test('nội dung: không lộ ghi chú nội bộ của người soạn', () => {
  for (const s of ['là dấu hiệu giả. (Kiểm tra lại quy định khi phát hành.)', 'false sign. (Recheck regulations upon release.)', 'TODO: thêm nguồn', '[cần nguồn]']) assert.ok(leak(s), s)
  for (const s of ['Mã "nội bộ" lãi 30%', 'Mua ở nhà phát hành', 'nhớ kiểm tra lại tài khoản']) assert.equal(leak(s), undefined, s)
  let n = 0
  for (const root of ['app', 'server']) for (const f of readdirSync(new URL(`../${root}`, import.meta.url), { recursive: true }) as string[]) {
    if (!/\.(ts|js|json|vue)$/.test(f)) continue
    n++
    readFileSync(new URL(`../${root}/${f}`, import.meta.url), 'utf8').split('\n').forEach((line, i) => assert.equal(leak(line), undefined, `${root}/${f}:${i + 1}`))
  }
  assert.ok(n > 50)
})
