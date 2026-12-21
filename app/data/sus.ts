// Thang SUS (Brooke, 1996), bản tiếng Việt của tác giả: câu lẻ thuận, câu chẵn nghịch.
export const SUS_ITEMS = [
  'Tôi nghĩ mình muốn dùng CyberSafe thường xuyên.',
  'Tôi thấy CyberSafe phức tạp một cách không cần thiết.',
  'Tôi thấy CyberSafe dễ sử dụng.',
  'Tôi nghĩ mình cần người am hiểu kỹ thuật hỗ trợ mới dùng được CyberSafe.',
  'Tôi thấy các chức năng của CyberSafe gắn kết tốt với nhau.',
  'Tôi thấy CyberSafe có quá nhiều điểm không nhất quán.',
  'Tôi nghĩ phần lớn mọi người sẽ học cách dùng CyberSafe rất nhanh.',
  'Tôi thấy CyberSafe rất rườm rà khi sử dụng.',
  'Tôi cảm thấy rất tự tin khi dùng CyberSafe.',
  'Tôi cần học nhiều thứ trước khi có thể dùng CyberSafe.',
]
export const SUS_SCALE = ['Hoàn toàn không đồng ý', 'Không đồng ý', 'Trung lập', 'Đồng ý', 'Hoàn toàn đồng ý']

/** Điểm SUS 0–100; ném lỗi nếu không đủ 10 câu trả lời 1–5. */
export function susScore(a: unknown): number {
  if (!Array.isArray(a) || a.length !== 10 || !a.every(v => Number.isInteger(v) && v >= 1 && v <= 5)) throw new Error('Cần trả lời đủ 10 câu, mỗi câu 1–5')
  return a.reduce((s: number, v: number, i: number) => s + (i % 2 === 0 ? v - 1 : 5 - v), 0) * 2.5
}

export type SusAsk = { plays: number; asks: number; next: number; done?: boolean }
export const SUS_MIN_PLAYS = 3, SUS_MAX_ASKS = 3, SUS_GAP_MS = 3 * 864e5
/** Hỏi kiểu iOS: sau lượt chơi thứ 3, mỗi lần cách 3 ngày, tối đa 3 lần, làm xong thì thôi. */
export const shouldAskSus = (s: SusAsk | undefined, now: number) =>
  !!s && !s.done && s.plays >= SUS_MIN_PLAYS && s.asks < SUS_MAX_ASKS && now >= s.next
