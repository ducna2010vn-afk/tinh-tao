// Trò Lướt thông báo từ 11/11/2026 tới trước v1.1.2 chấm ngược khi chạm (HANDOVER.md). Tính lại lúc đọc, không ghi gì vào kho.
// Giờ v1.1.2 bắt đầu chạy trên máy chủ (ISO, UTC). Để trống: coi mọi dòng là cũ.
export const NOTIFY_FIXED_AT = '2026-12-23T08:25:47Z'

export const NOTIFY_FIX = { 0: 'Không cần sửa', 1: 'Sửa, chắc chắn', 2: 'Sửa, suy theo thứ tự tin', 3: 'Loại: dưới 150 ms', 4: 'Loại: quá giờ trôi', 5: 'Loại: không rõ thứ tự tin' }
const driftMs = (i: number) => Math.max(4000, 6500 - i * 250)

function judge(rt: number, i: number): { fix: number; tap?: boolean } {
  if (!(rt >= 150)) return { fix: 3 }
  if (rt < 4000) return { fix: 1, tap: true }
  if (i < 0) return { fix: 5 }
  if (rt > driftMs(i) + 300) return { fix: 4 }
  return { fix: rt >= 6500 ? 1 : 2, tap: rt < driftMs(i) }
}

// Sự kiện không ghi phiên bản, nhưng `correct` tự lộ ra. Bản cũ luôn ghi `!scam`. Bản mới chạm thì ghi `scam`, chỉ ghi `!scam` khi tin
// trôi hết, không bao giờ sớm hơn 4000 ms (máy bật giảm chuyển động thì trôi ngay trong khoảng 50 ms, nên chỉ tin từ 1000 ms).
const fromNew = (r: any) => r.correct === r.scam
const fromOld = (r: any) => r.correct !== r.scam && r.rtMs >= 1000 && r.rtMs < 4000

// Trả bản sao: `correct` đã sửa (null nếu loại, isDecision tự bỏ qua), `correctRaw` giá trị gốc, `fix` mã ở NOTIFY_FIX.
// Theo giờ máy chủ nhận (recv), không theo giờ máy người chơi. Từ mốc trở đi chỉ sửa lượt có bằng chứng là bản cũ.
export function fixNotify(all: any[], until = NOTIFY_FIXED_AT) {
  const before = (r: any) => !until || Date.parse(r.recv ?? r.t) < Date.parse(until)
  const by = new Map<string, any[]>(), out = new Map<any, any>()
  for (const r of all) if (r.mode === 'mini-thongbao' && r.kind === 'notify' && typeof r.scam === 'boolean' && typeof r.correct === 'boolean') by.set(r.player, [...by.get(r.player) ?? [], r])
  for (const rows of by.values()) {
    // i: thứ tự tin trong lượt, -1 là không rõ. Tin sau hiện 1600 ms sau khi trả lời tin trước; lượt cũ hết ở tin lừa thứ ba
    const runs: { r: any; i: number }[][] = []
    let i = 0, scams = 0, prev: any
    for (const r of rows.sort((a, b) => String(a.t).localeCompare(String(b.t)))) {
      if (!prev) { runs.push([]); scams = +r.scam }
      else if (!(prev.t === r.t && prev.item === r.item)) { // trùng t và item: lô gửi lại
        const gap = Date.parse(r.t) - r.rtMs - Date.parse(prev.t)
        if (gap > 1500 && gap < 1900) i = i < 0 ? -1 : i + 1
        else { i = scams >= 3 || gap > 70_000 ? 0 : -1; scams = 0; runs.push([]) } // lượt dở mà nối lại sớm: có thể mất sự kiện ở giữa
        scams += +r.scam
      }
      runs.at(-1)!.push({ r, i })
      prev = r
    }
    for (const run of runs) {
      if (run.some(x => fromNew(x.r))) continue
      const old = run.some(x => fromOld(x.r))
      for (const { r, i } of run) if (old || before(r)) {
        const { fix, tap } = judge(r.rtMs, i)
        out.set(r, { ...r, correctRaw: r.correct, correct: tap == null ? null : tap === r.scam, fix })
      }
    }
  }
  return all.map(r => out.get(r) ?? r)
}
