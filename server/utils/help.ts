// Tình huống nhờ người thân xem giúp: lưu ngắn hạn theo mã 6 ký tự để link gửi qua Zalo/Messenger thật gọn.
import { randomBytes } from 'node:crypto'
export type HelpCase = { k: 'msg' | 'call'; c?: string; s?: string; m: string; x?: string; t: number }
export const HELP_DAYS = 30
const ABC = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789' // bỏ ký tự dễ nhầm (l, 1, o, 0, I, O)
export const newHelpId = () => [...randomBytes(6)].map(b => ABC[b % ABC.length]).join('')
export const HELP_ID = /^[a-zA-Z2-9]{6}$/
export async function getHelp(id: string): Promise<HelpCase | null> {
  if (!HELP_ID.test(id)) return null
  const h = await useStorage('data').getItem<HelpCase>(`help:${id}`)
  // shortcut: hết hạn chỉ kiểm khi đọc, chưa dọn file cũ; khi lên máy chủ thật dùng driver có TTL (Redis/KV)
  return h && Date.now() - h.t < HELP_DAYS * 864e5 ? h : null
}
