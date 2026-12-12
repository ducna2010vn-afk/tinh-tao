const CHANNELS = ['sms', 'zalo', 'messenger', 'email', 'call', 'app']
const str = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined)
export default defineEventHandler(async event => {
  await rateLimit(event, 'help', 100, 10 * 60_000, 'Tạo link nhanh quá, đợi ít phút nhé')
  await rateLimit(event, 'help-day', 300, 864e5, 'Hôm nay máy này đã tạo nhiều link rồi, mai thử lại nhé')
  await rateLimit(event, 'help-all', 5000, 864e5, 'Hôm nay đã tạo quá nhiều link, mai thử lại nhé', 'all')
  const now = Date.now()
  const b = await readBody(event).catch(() => null)
  const m = str(b?.m, 1500)
  if (!b || !m) throw createError({ statusCode: 400, message: 'Thiếu nội dung' })
  const h: HelpCase = { k: b.k === 'call' ? 'call' : 'msg', c: CHANNELS.includes(b.c) ? b.c : undefined, s: str(b.s, 60), m, x: str(b.x, 300), t: now }
  let id = newHelpId()
  for (let i = 0; i < 3 && await getHelp(id); i++) id = newHelpId()
  await useStorage('data').setItem(`help:${id}`, h, { ttl: HELP_DAYS * 86400 })
  return { id }
})
