// Nhật ký lưu qua kho "data" của Nitro: mặc định là file trong .data/kv của dự án.
// shortcut: mỗi lô gửi lên là một khóa, đọc lại toàn bộ khi thống kê; đủ cho vài nghìn người chơi. Lên Vercel thì khai báo driver KV/Redis cho kho "data" trong nuxt.config, không phải sửa mã.
export async function appendEvents(rows: object[]) {
  await useStorage('data').setItem(`events:${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, rows)
}
export async function readEvents(): Promise<any[]> {
  const st = useStorage('data')
  const keys = (await st.getKeys('events')).sort()
  // Đọc 1.000 khóa mỗi lệnh (Redis MGET); đọc từng khóa thì mỗi lần mở trang admin tốn cả trăm nghìn lệnh Upstash.
  const vals: unknown[] = []
  for (let i = 0; i < keys.length; i += 1000) vals.push(...(await st.getItems(keys.slice(i, i + 1000))).map(r => r.value))
  return vals.flatMap(v => Array.isArray(v) ? v : [])
    // dữ liệu cũ: câu soi màn hình chưa ghi scam, mà dạng này luôn là tin lừa
    .map(r => (r.kind === 'hotspot' && r.scam == null ? { ...r, scam: true } : r))
}
export const adminSession = (event: any) => useSession<{ admin?: boolean }>(event, { password: useRuntimeConfig().sessionPassword, name: 'tt-admin', maxAge: 60 * 60 * 8, cookie: { httpOnly: true, sameSite: 'strict', secure: !import.meta.dev, path: '/' } })
export async function requireAdmin(event: any) {
  const s = await adminSession(event)
  if (!s.data.admin) throw createError({ statusCode: 401, statusMessage: 'Chưa đăng nhập' })
}
