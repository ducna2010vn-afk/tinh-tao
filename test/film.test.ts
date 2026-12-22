import { test } from 'node:test'
import assert from 'node:assert/strict'
import { beatAt, beatLen, pctOf, timeline, validateFilm, type Film } from '../app/utils/film.ts'

const say = 'Don hang cua ban bi giu. Thanh toan phi 25.000d tai giaohang24-vn.top de nhan hang hom nay.'
const ok = (): Film => ({
  id: 'c3', v: 1, chapter: 3, src: ['KQ 5.1'], cast: { who: 'nguoi-lon', name: 'Chị Lan' }, scene: 'cart',
  beats: [
    { id: 'mo', dur: 10000, say: 'Chị Lan vừa đặt một đôi giày trên mạng.' },
    { id: 'toi', dur: 16000, say: 'Một tin nhắn báo đơn hàng cần thêm phí.', phone: { type: 'msg', channel: 'SMS', sender: 'GiaoHang24', say } },
    { id: 'soi', dur: 22000, say: 'Soi kỹ: link lạ, đòi tiền gấp.', stop: true, marks: [{ start: 25, end: 47, why: "Đòi phí" }, { start: 52, end: 69, why: "Tên miền lạ" }] },
    { id: 'chon', dur: 12000, say: 'Bấm link thì mất tiền.', outcomes: { bad: 'Bấm link, nhập thẻ', good: 'Mở app mua sắm kiểm đơn' } },
    { id: 'nho', dur: 8000, say: 'Đối chiếu đơn trong ứng dụng trước khi trả tiền.' },
  ],
  nho: 'Kiểm đơn trong app, không bấm link lạ',
})
const has = (f: Film, re: RegExp) => assert.ok(validateFilm(f).some(x => re.test(x)), validateFilm(f).join(' | '))

test('nhịp dài theo lời đọc và hành động, không có khoảng chết', () => {
  const f = ok()
  assert.equal(beatLen(f.beats[0]!), 9 * 330 + 500)
  assert.equal(beatLen(f.beats[2]!), 2 * 1500 + 1400)
  assert.equal(beatLen({ id: 'chon', say: 'Ngắn.' }), 4000)
  const tl = timeline(f)
  assert.equal(tl[1]!.start, tl[0]!.end)
  assert.ok(tl.at(-1)!.end < 40_000)
})
test('beatAt ở mép nhịp, pctOf 0 và 100', () => {
  const tl = timeline(ok())
  assert.equal(beatAt(tl, 0), 0)
  assert.equal(beatAt(tl, tl[0]!.end - 1), 0)
  assert.equal(beatAt(tl, tl[0]!.end), 1)
  assert.equal(beatAt(tl, 999999), 4)
  assert.equal(pctOf(tl, 0), 0)
  assert.equal(pctOf(tl, tl.at(-1)!.end), 100)
  assert.equal(pctOf(tl, 10 ** 9), 100)
})
test('validateFilm: kịch bản đúng không lỗi', () => assert.deepEqual(validateFilm(ok()), []))
test('validateFilm bắt từng lỗi', () => {
  let f = ok(); f.beats.pop(); has(f, /nhịp phải đúng/)
  f = ok(); [f.beats[1], f.beats[2]] = [f.beats[2]!, f.beats[1]!]; has(f, /nhịp phải đúng/)
  f = ok(); f.beats[2]!.marks = [{ start: 52, end: 70, why: 'a' }, { start: 60, end: 80, why: 'b' }]; has(f, /chồng/)
  f = ok(); f.beats[2]!.marks![1]!.end = say.length + 5; has(f, /ngoài phone.say/)
  f = ok(); f.beats[0]!.say = Array(31).fill('chữ').join(' '); has(f, /31 chữ/)
  f = ok(); f.nho = Array(15).fill('chữ').join(' '); has(f, /15 chữ/)
  f = ok(); f.src = []; has(f, /src rỗng/)
  f = ok(); f.id = 'c7'; f.chapter = 7; has(f, /phải dùng nhân vật be/)
})
