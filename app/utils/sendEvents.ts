// Gửi nhật ký theo lô 200. Lỗi (mất mạng, bị giới hạn) thì dừng, lần flush sau gửi tiếp: gọi lại ngay sẽ dội máy chủ.
export async function sendEvents(s: { events: any[]; sent: number }, post: (batch: any[]) => Promise<unknown>, go: () => boolean = () => true) {
  while (go() && s.sent < s.events.length) {
    const batch = s.events.slice(s.sent, s.sent + 200)
    try { await post(batch) } catch { return }
    s.sent += batch.length
  }
}
