import { test } from 'node:test'
import assert from 'node:assert'
import { readFileSync } from 'node:fs'
import { HEAD_EN, headEn } from '../server/utils/head-en.ts'
import { fill, lookup } from '../app/utils/i18n.ts'

test('fill: có bản dịch, thiếu bản dịch, tham số', () => {
  assert.equal(fill('Bắt đầu', undefined, { 'Bắt đầu': 'Start' }), 'Start')
  assert.equal(fill('Bắt đầu', undefined, { 'Bắt đầu': '' }), 'Bắt đầu')
  assert.equal(fill('Bài {n}', { n: 3 }, { 'Bài {n}': 'Lesson {n}' }), 'Lesson 3')
  assert.equal(fill('Bài {n} {x}', { n: 3 }), 'Bài 3 {x}')
})

test('keyOf gom số và khoảng trắng; lookup trả số đúng thứ tự, giữ khoảng trắng đầu cuối', async () => {
  const { keyOf } = await import('../app/utils/i18n.ts')
  assert.equal(keyOf('  Còn  3 mạng\n'), 'Còn {#} mạng')
  assert.equal(keyOf('Chuyển 25.000.000đ'), 'Chuyển {#}đ')
  const d = { 'Còn {#} mạng': '{#} lives left', 'Đúng {#}/{#}': 'Correct {#}/{#}' }
  assert.equal(lookup(' Còn 3 mạng ', d), ' 3 lives left ')
  assert.equal(lookup('Đúng 4/5', d), 'Correct 4/5')
  assert.equal(lookup('Không có', d), null)
})

test('lookup: tên và chữ lấp vào {#}, đổi trật tự, số kiểu Anh, số ít', async () => {
  
  const d = { 'Chào {#}!': 'Hi {#}!', 'nợ {#} của {#}': "{#2}'s debt of {#1}", 'bà {#}': 'Mrs. {#}', 'Giá {#}đ': '{#} VND', 'Chơi {#} lượt': 'Play {#} rounds' }
  assert.equal(lookup('Chào Hùng!', d), 'Hi Hung!')
  assert.equal(lookup('Chào bà Hòa!', d), 'Hi Mrs. Hoa!')
  assert.equal(lookup('nợ 1,5 của Lan', d), "Lan's debt of 1.5")
  assert.equal(lookup('Giá 5.500.000đ', d), '5,500,000 VND')
  assert.equal(lookup('Chơi 1 lượt', d), 'Play 1 round')
  assert.equal(lookup('Chào người lạ!', d), null)
  assert.equal(lookup('2. Chào', { 'Chào': 'Hi' }), '2. Hi')
  assert.equal(lookup('8. Kiến thức (KT1–KT4)', { 'Kiến thức (KT{#}–KT{#})': 'Knowledge (KT{#}–KT{#})' }), '8. Knowledge (KT1–KT4)')
})

test('giá trị điền vào mẫu không làm sai ngữ pháp và trật tự từ tiếng Anh', () => {
  const d = {
    'khoa sau {#}': 'locked in {#}', '{#} giờ': '{#}:00', '{#}h hom nay': '{#}:00 today', 'thu {#}': 'on day {#} of the week', 'thang {#}': 'expires in month {#}', '{#} buu pham': '{#} parcel(s)',
  }
  const doi: [string, string][] = [
    ['khoa sau 2 giờ', 'locked in 2 hours'], ['khoa sau 24h', 'locked in 24 hours'], ['khoa sau 17h hom nay', 'locked at 17:00 today'], ['thu 5', 'on Thursday'],
    ['thang 12', 'expires in December'], ['1 buu pham', '1 parcel'], ['3 buu pham', '3 parcels'],
  ]
  for (const [vi, en] of doi) assert.equal(lookup(vi, d), en)
})
test('tiêu đề và mô tả trong HTML gốc khớp nuxt.config và từ điển', () => {
  const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8')
  const en = JSON.parse(read('../app/locales/en.json')), cfg = read('../nuxt.config.ts')
  for (const [vi, v] of Object.entries(HEAD_EN)) { assert.ok(cfg.includes(vi)); assert.equal(en[vi], v) }
  assert.equal(headEn(' lang="vi"'), ' lang="en"')
})

test('<html lang> đặt qua useHead để htmlAttrs của nuxt.config không đè lại', () => {
  const src = readFileSync(new URL('../app/plugins/lang.client.ts', import.meta.url), 'utf8')
  assert.match(src, /useHead\(\{ htmlAttrs: \{ lang \} \}\)/)
  assert.doesNotMatch(src, /documentElement\.lang\s*=/)
})
