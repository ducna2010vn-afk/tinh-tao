// Link ngắn /h/<mã>: trả HTML có thẻ Open Graph để Zalo, Messenger, Facebook hiện thẻ xem trước, rồi chuyển sang trang /hoi.
import { getHelp } from '../../utils/help'
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
export default defineEventHandler(async event => {
  localLimit(event, 'help-read', 60, 60_000)
  const id = getRouterParam(event, 'id') ?? ''
  const h = await getHelp(id)
  const origin = getRequestURL(event).origin
  const to = h ? `/hoi?id=${encodeURIComponent(id)}` : '/hoi?id=het-han'
  const who = h?.s ? (h.k === 'call' ? `Cuộc gọi từ ${h.s}` : `Tin nhắn từ ${h.s}`) : h?.k === 'call' ? 'Một cuộc gọi lạ' : 'Một tin nhắn lạ'
  const snippet = h ? (h.m.length > 110 ? h.m.slice(0, 107) + '…' : h.m) : ''
  const title = 'Người thân nhờ bạn xem giúp: có phải lừa đảo không?'
  const desc = h ? `${who}: “${snippet}” Bấm để xem và trả lời.` : 'Link đã hết hạn. Nhờ người gửi tạo link mới nhé.'
  setHeader(event, 'Content-Type', 'text/html; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=300')
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="CyberSafe">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(origin + '/h/' + id)}">
<meta property="og:image" content="${esc(origin)}/og-hoi.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Vẹt Ớt cầm kính lúp: Người thân nhờ bạn xem giúp">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#00537a">
<meta http-equiv="refresh" content="0; url=${esc(to)}">
</head><body><a href="${esc(to)}">Mở tình huống</a><script>location.replace(${JSON.stringify(to)})</script></body></html>`
})
