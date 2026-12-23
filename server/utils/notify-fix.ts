// Trò Lướt thông báo từ 11/11/2026 tới trước v1.1.2 chấm ngược khi chạm (HANDOVER.md). Tính lại lúc đọc, không ghi gì vào kho.
// Giờ v1.1.2 bắt đầu chạy trên máy chủ (ISO, UTC). Để trống: chưa phát hành, coi mọi dòng là cũ.
export const NOTIFY_FIXED_AT = ''

export const NOTIFY_FIX = { 0: 'Không cần sửa', 1: 'Sửa, chắc chắn', 2: 'Sửa, suy theo thứ tự tin', 3: 'Loại: dưới 150 ms', 4: 'Loại: quá giờ trôi', 5: 'Loại: không rõ thứ tự tin' }
const driftMs = (i: number) => Math.max(4000, 6500 - i * 250)

function judge(rt: number, i: number): { fix: number; tap?: boolean } {
  if (!(rt >= 150)) return { fix: 3 }
  if (rt < 4000) return { fix: 1, tap: true }
  if (i < 0) return { fix: 5 }
  if (rt > driftMs(i) + 300) return { fix: 4 }
  return { fix: rt >= 6500 ? 1 : 2, tap: rt < driftMs(i) }
}

// Trả bản sao: `correct` đã sửa (null nếu loại, isDecision tự bỏ qua), `correctRaw` giá trị gốc, `fix` mã ở NOTIFY_FIX
export function fixNotify(all: any[], until = NOTIFY_FIXED_AT) {
  const old = (r: any) => !until || r.t < until || r.recv < until
  const by = new Map<string, any[]>(), out = new Map<any, any>()
  for (const r of all) if (r.mode === 'mini-thongbao' && r.kind === 'notify' && typeof r.scam === 'boolean' && typeof r.correct === 'boolean') by.set(r.player, [...by.get(r.player) ?? [], r])
  for (const rows of by.values()) {
    // i: thứ tự tin trong lượt, -1 là không rõ. Tin sau hiện 1600 ms sau khi trả lời tin trước; lượt cũ hết ở tin lừa thứ ba
    let i = 0, scams = 0, prev: any
    for (const r of rows.sort((a, b) => String(a.t).localeCompare(String(b.t)))) {
      if (prev && !(prev.t === r.t && prev.item === r.item)) { // trùng t và item: lô gửi lại
        const gap = Date.parse(r.t) - r.rtMs - Date.parse(prev.t)
        if (scams >= 3) { i = 0; scams = 0 }
        else if (gap > 1500 && gap < 1900) i = i < 0 ? -1 : i + 1
        else { i = gap > 70_000 ? 0 : -1; scams = 0 } // lượt dở mà nối lại sớm: có thể mất sự kiện ở giữa
        scams += +r.scam
      } else if (!prev) scams = +r.scam
      prev = r
      if (!old(r)) continue
      const { fix, tap } = judge(r.rtMs, i)
      out.set(r, { ...r, correctRaw: r.correct, correct: tap == null ? null : tap === r.scam, fix })
    }
  }
  return all.map(r => out.get(r) ?? r)
}
