// Mã xác minh 6 số gửi qua email: chỉ lưu băm có salt, sống 10 phút, sai 5 lần thì hủy. Redis tự xóa bản ghi sau 1 giờ (TTL).
// Nhập đúng thì nhận vé dùng một lần (15 phút) để tạo tài khoản hoặc đặt lại mật khẩu.
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { takeKey } from './runs.ts'
const TTL = 10 * 60_000, RESEND = 60_000, MAX_TRIES = 5, PER_HOUR = 5, TICKET_TTL = 15 * 60_000
type Rec = { salt: string; hash: string; exp: number; tries: number; sends: number[] }
const sha = (s: string) => createHash('sha256').update(s).digest()
const key = (email: string) => 'otp:' + sha(email).toString('hex').slice(0, 32)

export function normalizeEmail(raw: unknown) {
  const e = String(raw ?? '').trim().toLowerCase()
  return e.length <= 254 && /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(e) ? e : null
}
export const emailUid = (email: string) => 'e_' + sha('u:' + email).toString('hex').slice(0, 20)

// Trả về số giây phải chờ nếu chưa được gửi lại, hoặc mã mới.
export async function issueCode(email: string): Promise<{ wait: number } | { code: string }> {
  const s = useStorage('data'), now = Date.now()
  const sends = ((await s.getItem<Rec>(key(email)))?.sends ?? []).filter(t => now - t < 3600_000)
  const last = sends.at(-1) ?? 0
  if (now - last < RESEND) return { wait: Math.ceil((RESEND - (now - last)) / 1000) }
  if (sends.length >= PER_HOUR) return { wait: Math.ceil((sends[0]! + 3600_000 - now) / 1000) }
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0'), salt = randomBytes(8).toString('hex')
  await s.setItem<Rec>(key(email), { salt, hash: sha(salt + code).toString('hex'), exp: now + TTL, tries: 0, sends: [...sends, now] }, { ttl: 3600 })
  return { code }
}

export async function checkCode(email: string, code: string): Promise<{ ticket: string } | { left: number }> {
  const s = useStorage('data'), r = await s.getItem<Rec>(key(email))
  if (!r || r.exp < Date.now() || r.tries >= MAX_TRIES) return { left: 0 }
  if (!/^\d{6}$/.test(code) || !timingSafeEqual(sha(r.salt + code), Buffer.from(r.hash, 'hex'))) {
    r.tries++
    await s.setItem(key(email), r, { ttl: 3600 }) // giữ lại để vẫn tính giới hạn gửi theo giờ
    return { left: MAX_TRIES - r.tries }
  }
  await s.setItem(key(email), { ...r, exp: 0 }, { ttl: 3600 })
  const ticket = randomBytes(18).toString('base64url')
  await s.setItem('ticket:' + ticket, { email, exp: Date.now() + TICKET_TTL }, { ttl: TICKET_TTL / 1000 })
  return { ticket }
}

// Vé chỉ dùng được một lần.
export async function takeTicket(ticket: unknown) {
  const t = String(ticket ?? '')
  if (!/^[\w-]{24}$/.test(t)) return null
  const v = await takeKey<{ email: string; exp: number }>('ticket:' + t) // lấy-và-xoá một lệnh: hai yêu cầu cùng lúc không dùng chung một vé
  return v && v.exp > Date.now() ? v.email : null
}

export async function sendCode(email: string, code: string, reset = false) {
  const { resendKey, mailFrom, siteUrl } = useRuntimeConfig()
  if (!resendKey) {
    if (import.meta.dev) { console.log('[otp]', email, code); return true }
    return false
  }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${resendKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: mailFrom, to: email, ...codeMail(code, reset, siteUrl) }),
  }).catch(() => null)
  return !!r?.ok
}
// shortcut: chưa có gửi mã qua số điện thoại; thêm sendSms khi chọn xong Firebase Phone Auth hoặc Zalo ZNS (docs/_archive/dot-3/plan.md mục 3).
