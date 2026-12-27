import { test } from 'node:test'
import assert from 'node:assert'
import { fill } from '../app/utils/i18n.ts'

test('fill: có bản dịch, thiếu bản dịch, tham số', () => {
  assert.equal(fill('Bắt đầu', undefined, { 'Bắt đầu': 'Start' }), 'Start')
  assert.equal(fill('Bắt đầu', undefined, { 'Bắt đầu': '' }), 'Bắt đầu')
  assert.equal(fill('Bài {n}', { n: 3 }, { 'Bài {n}': 'Lesson {n}' }), 'Lesson 3')
  assert.equal(fill('Bài {n} {x}', { n: 3 }), 'Bài 3 {x}')
})

test('keyOf gom số và khoảng trắng; lookup trả số đúng thứ tự, giữ khoảng trắng đầu cuối', async () => {
  const { keyOf, lookup } = await import('../app/utils/i18n.ts')
  assert.equal(keyOf('  Còn  3 mạng\n'), 'Còn {#} mạng')
  assert.equal(keyOf('Chuyển 25.000.000đ'), 'Chuyển {#}đ')
  const d = { 'Còn {#} mạng': '{#} lives left', 'Đúng {#}/{#}': 'Correct {#}/{#}' }
  assert.equal(lookup(' Còn 3 mạng ', d), ' 3 lives left ')
  assert.equal(lookup('Đúng 4/5', d), 'Correct 4/5')
  assert.equal(lookup('Không có', d), null)
})

test('lookup: tên và chữ lấp vào {#}, đổi trật tự, số kiểu Anh, số ít', async () => {
  const { lookup } = await import('../app/utils/i18n.ts')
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
