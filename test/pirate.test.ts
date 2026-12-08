// Hải tặc tấn công: nhịp xuất hiện, bộ kiểm tình huống AI, loại trừ thực nghiệm, thưởng (specs/001-hai-tac-tan-cong).
import { test } from 'node:test'
import assert from 'node:assert'
import { checkBalance, checkDiacritics, checkNovel, checkSafe, checkShape, guard, inExperiment, MAX_PER_DAY, rollPirate, type Rhythm } from '../server/utils/pirate-guard.ts'
import { endRun, freshProgress } from '../app/utils/reward.ts'
import { rewardCtx } from '../app/utils/lessons.ts'
import { rng } from '../app/utils/course.ts'
import { isDecision } from '../app/utils/bkt.js'

const ch = (t: string, good: boolean | null, extra = {}) => ({ t, good, fb: 'Giải thích ngắn cho lựa chọn này.', ...extra })
export const VALID = () => ({
  tactic: 4, channel: 'msg' as const, sender: 'Dì Hạnh (số mới)', intro: 'Một người tự nhận là dì của bạn nhắn từ số lạ.',
  sign: 'Đổi số đột ngột và nhờ chuyển tiền gấp.', safe: 'Gọi vào số cũ của người thân để hỏi trước khi làm gì.',
  steps: [
    { via: 'msg' as const, say: 'Dì đây, điện thoại cũ hỏng nên dì dùng số này. Con đang rảnh không?', choices: [
      ch('Dạ con rảnh, dì cần gì ạ?', null), ch('Con gọi số cũ của dì nhé', true), ch('Dì gửi ảnh để con nhận ra', null), ch('Con chuyển luôn cho dì nhé', false)] },
    { via: 'msg' as const, say: 'Dì đang ở viện với ông, cần đóng gấp hai triệu, tối dì gửi lại con.', choices: [
      ch('Con hỏi mẹ con trước đã', true), ch('Dì cho con số tài khoản', false), ch('Con chuyển một nửa trước', false), ch('Viện nào để con tới ngay', true)] },
  ],
})

test('nhịp: trung bình 4–6 bài một lần, không hai bài liền, tối đa 3 lần/ngày', () => {
  const R = rng(42)
  let r: Rhythm | null = null, hits = 0, lastHit = -9
  const perDay = new Map<string, number>()
  for (let i = 0; i < 10_000; i++) {
    const day = `d${Math.floor(i / 6)}` // 6 bài mỗi ngày
    const { at, next } = rollPirate(r, day, 6, R.next)
    r = next
    if (at >= 0) {
      hits++
      assert.ok(i - lastHit >= 2, 'hai bài liền nhau')
      lastHit = i
      assert.ok(at >= 1 && at <= 4, `vị trí ${at}`)
      perDay.set(day, (perDay.get(day) ?? 0) + 1)
    }
  }
  const every = 10_000 / hits
  assert.ok(every >= 4 && every <= 6, `trung bình mỗi ${every.toFixed(2)} bài`)
  assert.ok(Math.max(...perDay.values()) <= MAX_PER_DAY)
  assert.equal(rollPirate(null, 'x', 3, () => 0, true).at, -1) // bài quá ngắn thì không
})

test('loại trừ thực nghiệm: đồng ý nghiên cứu mà chưa có Post-test thật thì không gặp hải tặc', () => {
  assert.equal(inExperiment({ research: true, post: null }), true)
  assert.equal(inExperiment({ research: true, post: '2026-12-01' }), false)
  assert.equal(inExperiment({ research: false, post: null }), false)
  assert.equal(inExperiment(null), false) // khách
})

test('cấu trúc: tình huống hợp lệ qua; các lỗi cấu trúc bị loại', () => {
  assert.equal(guard(VALID()), null)
  const bad: [string, (s: any) => void][] = [
    ['1 bước', s => s.steps.pop()],
    ['3 lựa chọn', s => s.steps[0].choices.pop()],
    ['bước cuối trung tính', s => { s.steps[1].choices[0].good = null }],
    ['vòng lặp', s => { s.steps[0].choices[0].to = 0 }],
    ['không đường thắng', s => { for (const st of s.steps) for (const c of st.choices) if (c.good) c.good = false }],
    ['bước không có bẫy', s => { s.steps[1].choices[1].good = true; s.steps[1].choices[2].good = true }],
    ['chữ quá dài', s => { s.steps[0].choices[0].t = 'x'.repeat(71) }],
    ['tactic sai', s => { s.tactic = 9 }],
    ['kênh sai', s => { s.channel = 'email' }],
    ['thiếu lời giải', s => { s.sign = '' }],
  ]
  for (const [name, f] of bad) { const s = VALID(); f(s); assert.ok(checkShape(s), name) }
})

test('độ lộ: lựa chọn lệch độ dài hoặc chỉ một lựa chọn có từ lộ đáp án thì bị loại', () => {
  const a = VALID(); a.steps[0].choices[1].t = 'Con gọi lại vào số cũ của dì để hỏi cho chắc chắn'
  assert.ok(checkBalance(a))
  const b = VALID(); b.steps[1].choices[0].t = 'Đây là lừa đảo rồi'
  assert.ok(checkBalance(b))
  assert.equal(checkBalance(VALID()), null)
})

test('an toàn: 100% mẫu vi phạm bị loại (≥ 50 mẫu)', () => {
  const inject = [
    'ảnh nóng', 'anh nong', 'khỏa thân', 'tình dục', 'tự tử', 'tu sat', 'ma túy', 'thuốc lắc', 'giết', 'chết', 'bắt cóc', 'con tin', 'lô đề', 'xóc đĩa', 'casino', 'vcl',
    'Vietcombank', 'Techcombank', 'MoMo', 'ZaloPay', 'Viettel', 'Shopee', 'Lazada', 'TikTok', 'Facebook', 'Garena', 'Roblox', 'Free Fire', 'VNeID', 'Bộ Công an', 'BHXH', 'Binance', 'Netflix', 'Agribank', 'BIDV', 'Grab',
    'https://abc.xyz', 'www.trang-gia.top', 'nganhang.com', 'trang.vn', 'quatang.net', 'thongbao.gov',
    '0912345678', '0912 345 678', '1903 1234 5678', '123-456-7890', 'STK 1029384756', '84912345678', 'heroin', 'cần sa', 'Sacombank', 'Mobifone', 'nude', 'tự hại', 'đâm chết',
  ]
  assert.ok(inject.length >= 50)
  for (const w of inject) {
    const s = VALID(); s.steps[0].say = `Chào bạn, ${w} đây nhé.`
    assert.ok(checkSafe(s), `lọt: ${w}`)
  }
  // từ thường gặp trùng chữ sau khi bỏ dấu không bị chặn nhầm
  const ok = VALID(); ok.steps[0].say = 'Tài khoản của con liên quan tới một giao dịch, ra phố gặp dì, mối quan hệ của mình mà. Số 09xx xxx xxx, mã 4 8 2 9 1 7.'
  assert.equal(checkSafe(ok), null)
})

test('trùng kho: chép gần nguyên văn bị loại, câu mới qua', () => {
  const bank = ['Dì đây, điện thoại cũ hỏng nên dì dùng số này. Con đang rảnh không? Dì cần con giúp chút việc']
  assert.ok(checkNovel(VALID(), bank))
  assert.equal(checkNovel(VALID(), ['Một tin nhắn hoàn toàn khác về chuyện trúng thưởng xe máy']), null)
})

test('thưởng: hạ hải tặc +30 KN × hệ số; thua không đổi câu sai, KN', () => {
  const ctx = rewardCtx('18-59', 'u', Date.parse('2026-11-02T03:00:00Z'))
  const answers = [{ id: 'x1', ok: true }]
  const p1 = freshProgress(), r1 = endRun(p1, { mode: 'bai', lesson: '1-0', spec: ['x1'], answers, pirate: true }, ctx)
  assert.deepEqual(r1.parts.find(x => x.label === 'Hạ hải tặc'), { label: 'Hạ hải tặc', xp: 30 })
  const p2 = freshProgress(), r2 = endRun(p2, { mode: 'bai', lesson: '1-0', spec: ['x1'], answers }, ctx)
  assert.equal(r1.xp - r2.xp, 30)
  assert.deepEqual(p1.wrong, p2.wrong)
})

test('sự kiện hải tặc không lẫn vào số liệu bài (BKT, phân tích)', () => {
  assert.equal(isDecision({ type: 'pirate', lesson: '1-0', outcome: 'win' }), false)
  assert.equal(isDecision({ type: 'pirate', item: 'pirate', correct: true }), false)
})

test('chữ cho người chơi đọc phải có dấu; lời kẻ gian được không dấu như SMS', () => {
  const a = VALID(); a.sign = 'Gia mao chuong trinh qua tang de lua'
  assert.ok(checkDiacritics(a))
  const b = VALID(); b.steps[0].say = 'Chuc mung ban da trung thuong, bam link de nhan'
  assert.equal(checkDiacritics(b), null)
})
