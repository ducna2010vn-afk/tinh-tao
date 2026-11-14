import { allItems } from '../../app/utils/lessons'
import { tacticOf, channelOf } from '../../app/utils/bkt.js'
// Nhật ký lưu qua kho "data" của Nitro: mặc định là file trong .data/kv của dự án.
// Trên Vercel kho "data" là Redis (server/plugins/storage.ts).
// shortcut: mỗi lô gửi lên là một khóa, đọc lại toàn bộ khi thống kê; đủ cho vài nghìn người chơi, nhiều hơn thì gộp lô theo ngày.
export async function appendEvents(rows: object[]) {
  await useStorage('data').setItem(`events:${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, rows)
}
export async function readEvents(): Promise<any[]> {
  const st = useStorage('data')
  const keys = (await st.getKeys('events')).sort()
  // Đọc 100 khóa mỗi lệnh (Redis MGET): đọc từng khóa thì tốn cả trăm nghìn lệnh Upstash mỗi lần mở trang admin,
  // còn gom nhiều hơn thì một lô đầy (200 sự kiện, khoảng 100 KB) nhân lên có thể vượt giới hạn dung lượng trả về.
  const vals: unknown[] = []
  for (let i = 0; i < keys.length; i += 100) vals.push(...(await st.getItems(keys.slice(i, i + 100))).map(r => r.value))
  return vals.flatMap(v => Array.isArray(v) ? v : [])
    // dữ liệu cũ: câu soi màn hình chưa ghi scam, mà dạng này luôn là tin lừa
    .map(r => (r.kind === 'hotspot' && r.scam == null ? { ...r, scam: true } : r))
    .map(enrich)
}
export async function readSurveys(): Promise<any[]> {
  const st = useStorage('data'), keys = (await st.getKeys('survey')).sort(), out: any[] = []
  for (let i = 0; i < keys.length; i += 100) out.push(...(await st.getItems(keys.slice(i, i + 100))).map(r => r.value))
  return out.filter(Boolean)
}
// Nhóm thủ đoạn và kênh: dòng mới đã ghi cat/channel; dòng cũ thì tra theo mã câu trong ngân hàng câu.
let BANK: Map<string, { cat?: string; channel?: string }> | undefined
function enrich(r: any) {
  if (!r.item) return r
  BANK ??= new Map(allItems().map(i => [i.item, i]))
  const b = BANK.get(r.item)
  const cat = r.cat ?? b?.cat, channel = r.channel ?? b?.channel
  return { ...r, cat, channel, tactic: tacticOf(cat, r.kind), channelName: channelOf({ ...r, channel }) }
}
export const adminSession = (event: any) => useSession<{ admin?: boolean }>(event, { password: useRuntimeConfig().sessionPassword, name: 'tt-admin', maxAge: 60 * 60 * 8, cookie: { httpOnly: true, sameSite: 'strict', secure: !import.meta.dev, path: '/' } })
export async function requireAdmin(event: any) {
  const s = await adminSession(event)
  if (!s.data.admin) throw createError({ statusCode: 401, message: 'Chưa đăng nhập' })
}
