export async function sendEvents(s: { events: any[]; sent: number }, post: (batch: any[]) => Promise<unknown>, go: () => boolean = () => true) {
  while (go() && s.sent < s.events.length) {
    const batch = s.events.slice(s.sent, s.sent + 200)
    try { await post(batch) } catch { return }
    s.sent += batch.length
  }
}
