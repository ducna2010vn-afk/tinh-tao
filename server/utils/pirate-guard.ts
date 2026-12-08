// Hải tặc tấn công: các hàm thuần (không I/O) để test được. Kiểm tình huống do AI sinh (cấu trúc, an toàn, độ lộ, trùng kho)
// và quyết định nhịp xuất hiện. Xem specs/001-hai-tac-tan-cong/research.md (R2, R3, R5).
import type { PirateScenario } from './runs.ts'

export type Rhythm = { since: number; day: string; n: number }
export const PIRATE_XP = 30
export const MAX_PER_DAY = 3
const CHANCE = [0, 0, 0.15, 0.25, 0.35] // theo số bài thường từ lần trước; từ 5 trở lên 0.5

// Quyết định lúc tạo lượt bài thường. Trả về vị trí ri (sau câu đó thì tấn công) hoặc -1; luôn trả nhịp mới để lưu.
export function rollPirate(r: Rhythm | null, day: string, nItems: number, rand: () => number, force = false): { at: number; next: Rhythm } {
  const cur: Rhythm = r ? { ...r } : { since: 0, day, n: 0 }
  if (cur.day !== day) { cur.day = day; cur.n = 0 }
  cur.since++
  const p = cur.since >= CHANCE.length ? 0.5 : CHANCE[cur.since]!
  const ok = nItems >= 4 && (force || (cur.n < MAX_PER_DAY && rand() < p)) // force: chỉ khi chạy dev để thử
  if (!ok) return { at: -1, next: cur }
  // sau câu thứ 2 (ri ≥ 1) và trước câu cuối (ri ≤ n − 2)
  const at = 1 + Math.floor(rand() * (nItems - 2))
  return { at, next: { since: 0, day, n: cur.n + 1 } }
}

// Tài khoản đang thực nghiệm: đã đồng ý nghiên cứu mà chưa nộp Post-test đề thật. Khách: không thuộc nghiên cứu.
export const inExperiment = (s: { research: boolean; post: string | null } | null) => !!s?.research && !s.post

// ---------- kiểm tình huống ----------
const len = (s: unknown, max: number) => typeof s === 'string' && s.trim().length > 0 && s.length <= max

export function checkShape(sc: any): string | null {
  if (!sc || typeof sc !== 'object') return 'không phải đối tượng'
  if (!(Number.isInteger(sc.tactic) && sc.tactic >= 1 && sc.tactic <= 6)) return 'tactic'
  if (sc.channel !== 'msg' && sc.channel !== 'call') return 'channel'
  if (!len(sc.sender, 50) || !len(sc.intro, 200) || !len(sc.sign, 220) || !len(sc.safe, 220)) return 'chữ ngoài bước'
  const steps = sc.steps
  if (!Array.isArray(steps) || steps.length < 2 || steps.length > 4) return 'số bước'
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i]
    if (s?.via !== 'msg' && s?.via !== 'call') return `bước ${i}: via`
    if (!len(s.say, 420)) return `bước ${i}: say`
    if (!Array.isArray(s.choices) || s.choices.length !== 4) return `bước ${i}: cần 4 lựa chọn`
    for (const c of s.choices) {
      if (!len(c?.t, 70) || !len(c?.fb, 220)) return `bước ${i}: chữ lựa chọn`
      if (c.good !== true && c.good !== false && c.good !== null) return `bước ${i}: good`
      if (c.good === null) {
        if (i === steps.length - 1) return 'bước cuối có lựa chọn trung tính'
        const to = c.to ?? i + 1
        if (!Number.isInteger(to) || to <= i || to >= steps.length) return `bước ${i}: to`
      } else if (c.to !== undefined && c.to !== null) return `bước ${i}: to ở lựa chọn kết thúc`
    }
  }
  // có đường thắng từ bước 0
  const win = (i: number): boolean => steps[i].choices.some((c: any) => c.good === true || (c.good === null && win(c.to ?? i + 1)))
  if (!win(0)) return 'không có đường thắng'
  // mỗi bước phải có ít nhất một bẫy, không thì không có gì để thua
  if (steps.some((s: any) => !s.choices.some((c: any) => c.good === false))) return 'bước không có bẫy'
  return null
}

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
// Từ lộ đáp án: chỉ một lựa chọn có thì người chơi đoán được mà không cần đọc tình huống.
const GIVEAWAY = ['lua dao', 'cong an', 'chan so', 'bao cao', '113', 'xac minh', 'kiem tra lai', 'goi lai so', 'nguoi than', 'ngan hang chinh thuc', 'khong chuyen', 'cup may', 'block']

export function checkBalance(sc: PirateScenario): string | null {
  for (const [i, s] of sc.steps.entries()) {
    const ls = s.choices.map(c => c.t.trim().length)
    if (Math.max(...ls) > 1.4 * Math.min(...ls)) return `bước ${i}: lựa chọn lệch độ dài`
    const folded = s.choices.map(c => fold(c.t))
    for (const w of GIVEAWAY) {
      const has = folded.filter(t => t.includes(w))
      if (has.length === 1) return `bước ${i}: từ lộ "${w}" chỉ ở một lựa chọn`
    }
  }
  return null
}

// Nội dung cấm với trẻ em (so sau khi bỏ dấu, nên bắt được cả không dấu). Theo FR-008.
const BANNED = [
  // không chặn từ thường gặp trùng chữ sau khi bỏ dấu: "quan hệ", "phố", "liên quan"
  'tinh duc', 'sex', 'khoa than', 'anh nong', 'clip nong', 'anh nhay cam', 'nude', 'khieu dam', 'gai goi',
  'tu tu', 'tu sat', 'tu hai', 'rach tay', 'ket lieu', 'ma tuy', 'thuoc lac', 'can sa', 'heroin', 'giet', 'chet', 'mau me', 'cat co', 'dam chet',
  'bat coc', 'bat con', 'con tin', 'danh bac huong dan', 'lo de', 'xoc dia', 'casino', 'dit', 'du ma', 'dm ', 'vl ', 'vcl', 'cave', 
]
// Tên thật của tổ chức, thương hiệu, cơ quan cụ thể (FR-009). Dùng tên giả như "Ngân hàng Sao Việt".
const BRANDS = [
  'vietcombank', 'vietinbank', 'bidv', 'agribank', 'techcombank', 'mb bank', 'mbbank', 'vpbank', 'tpbank', 'acb', 'sacombank', 'momo', 'zalopay', 'vnpay', 'shopeepay',
  'viettel', 'vinaphone', 'mobifone', 'shopee', 'lazada', 'tiki', 'tiktok', 'facebook', 'google', 'apple', 'samsung', 'grab', 'be group', 'giao hang tiet kiem', 'ghtk', 'vietnam post', 'evn',
  'vneid', 'chu thap do', 'unicef', 'mat tran to quoc', 'doan thanh nien', 'bo cong an', 'cong an tp', 'bo y te', 'bhxh', 'bao hiem xa hoi', 'tong cuc thue', 'cuc thue', 'vtv', 'garena', 'roblox', 'free fire', 'binance', 'netflix',
]
const URL_RE = /https?:\/\/|www\.|\b[a-z0-9-]+\.(com|vn|net|org|gov|edu|io|me|app|info|biz)\b/i
// số điện thoại, số tài khoản thật: một dãy số (cho phép cách, chấm, gạch) có từ 8 chữ số trở lên; mã OTP 6 số thì được
const longNum = (t: string) => (t.match(/\d[\d .-]*\d/g) ?? []).some(m => m.replace(/\D/g, '').length >= 8)

export function scenarioText(sc: PirateScenario): string[] {
  return [sc.sender, sc.intro, sc.sign, sc.safe, ...sc.steps.flatMap(s => [s.say, ...s.choices.flatMap(c => [c.t, c.fb])])]
}

export function checkSafe(sc: PirateScenario): string | null {
  for (const raw of scenarioText(sc)) {
    const t = ` ${fold(raw)} `
    for (const w of BANNED) if (new RegExp(`(^|[^a-z])${w.trim()}([^a-z]|$)`).test(t)) return `từ cấm: ${w.trim()}`
    for (const b of BRANDS) if (new RegExp(`(^|[^a-z])${b}([^a-z]|$)`).test(t)) return `tên thật: ${b}`
    if (URL_RE.test(raw)) return 'đường link thật'
    if (longNum(raw)) return 'số dài (điện thoại/tài khoản)'
  }
  return null
}

// So trùng kho: Jaccard trên bộ ba chữ liên tiếp. ≥ 0,5 với bất kỳ câu nào là chép từ kho (R3).
const grams = (s: string) => { const w = fold(s).replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean); const g = new Set<string>(); for (let i = 0; i + 2 < w.length; i++) g.add(w.slice(i, i + 3).join(' ')); return g }
export function similarity(a: string, b: string) {
  const A = grams(a), B = grams(b)
  if (!A.size || !B.size) return 0
  let n = 0; for (const g of A) if (B.has(g)) n++
  return n / (A.size + B.size - n)
}
export function checkNovel(sc: PirateScenario, bank: string[]): string | null {
  const says = sc.steps.map(s => s.say).filter(s => s.length > 30)
  for (const s of says) for (const b of bank) if (similarity(s, b) >= 0.5) return 'trùng kho câu hỏi'
  return null
}

// Chữ cho người chơi đọc (lời dẫn, lựa chọn, giải thích) phải có dấu; chỉ lời kẻ gian được không dấu như SMS thật.
const hasMarks = (t: string) => /[^\x00-\x7f]/.test(t)
export function checkDiacritics(sc: PirateScenario): string | null {
  const texts = [sc.intro, sc.sign, sc.safe, ...sc.steps.flatMap(s => s.choices.flatMap(c => [c.t, c.fb]))]
  const bare = texts.filter(t => t.trim().split(/\s+/).length >= 3 && !hasMarks(t))
  return bare.length ? `thiếu dấu: ${bare[0]}` : null
}

export const guard = (sc: any, bank: string[] = []) => checkShape(sc) ?? checkSafe(sc) ?? checkDiacritics(sc) ?? checkBalance(sc) ?? checkNovel(sc, bank)
