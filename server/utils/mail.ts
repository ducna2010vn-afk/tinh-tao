// Thư mã xác minh: tạo tài khoản (email chưa có) hoặc đặt lại mật khẩu (email đã có).
// HTML dạng bảng, style viết thẳng vào thẻ để Gmail/Outlook hiển thị đúng; ảnh PNG đặt trên tên miền thật (thư không hiện SVG).
const INK = '#013c58', MUTED = '#3f6a80', BRAND = '#00537a', BG = '#f3fbfe', LINE = '#cbe8f2'

export function codeMail(code: string, reset: boolean, site: string) {
  const spaced = `${code.slice(0, 3)} ${code.slice(3)}`
  const t = reset
    ? { subject: `${code} là mã đặt lại mật khẩu CyberSafe`, pre: 'Nhập mã này trong game để chọn mật khẩu mới. Mã dùng được 10 phút.', img: 'vet-khoa', title: 'Đặt lại mật khẩu',
        lead: 'Có người vừa yêu cầu đặt lại mật khẩu cho tài khoản CyberSafe của email này. Nhập mã dưới đây để chọn mật khẩu mới.',
        foot: 'Không phải bạn? Bỏ qua thư này, mật khẩu cũ vẫn giữ nguyên.' }
    : { subject: `${code} là mã tạo tài khoản CyberSafe`, pre: 'Nhập mã này trong game để tạo tài khoản. Mã dùng được 10 phút.', img: 'vet-chao', title: 'Chào bạn, mình là Ớt!',
        lead: 'Nhập mã dưới đây để tạo tài khoản CyberSafe. Tiến độ chơi của bạn sẽ được lưu lại, đổi máy vẫn chơi tiếp được.',
        foot: 'Không phải bạn yêu cầu? Cứ bỏ qua thư này, sẽ không có tài khoản nào được tạo.' }
  const warn = 'CyberSafe không bao giờ hỏi mã này qua tin nhắn hay cuộc gọi. Ai xin mã, người đó đang lừa bạn.'
  const host = site.replace(/^https?:\/\//, '')
  const font = `font-family:Nunito,'Segoe UI',Roboto,Helvetica,Arial,sans-serif`
  const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${t.subject}</title></head>
<body style="margin:0;padding:0;background:${BG};${font}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${t.pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BG}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
<tr><td style="padding:0 8px 16px"><a href="${site}" style="text-decoration:none;color:${BRAND};font-size:24px;font-weight:900"><img src="${site}/email/logo.png" width="32" height="32" alt="" style="vertical-align:middle;border:0;margin-right:6px">CyberSafe</a></td></tr>
<tr><td style="background:#ffffff;border:2px solid ${LINE};border-radius:24px;padding:28px 28px 24px;text-align:center">
<img src="${site}/email/${t.img}.png" width="150" height="150" alt="Vẹt Ớt" style="display:block;margin:0 auto 4px;border:0">
<h1 style="margin:0 0 10px;color:${INK};font-size:24px;line-height:1.3;font-weight:900">${t.title}</h1>
<p style="margin:0 0 22px;color:${MUTED};font-size:16px;line-height:1.55">${t.lead}</p>
<div style="display:inline-block;padding:14px 26px;border-radius:16px;background:#d7f2fb;border-bottom:4px solid #a8dcee;color:${BRAND};font-size:36px;font-weight:900;letter-spacing:6px;font-family:'SF Mono',Menlo,Consolas,monospace">${spaced}</div>
<p style="margin:12px 0 22px;color:${MUTED};font-size:14px">Mã dùng được trong 10 phút.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="background:#fff6dd;border-radius:14px;padding:12px 14px;color:#7a5200;font-size:14px;line-height:1.5;text-align:left"><b>Lưu ý:</b> ${warn}</td></tr></table>
<p style="margin:20px 0 0;color:${MUTED};font-size:13px;line-height:1.5">${t.foot}</p>
</td></tr>
<tr><td style="padding:18px 8px 0;text-align:center;color:#8eb0c0;font-size:12px;line-height:1.6">CyberSafe · Trò chơi luyện nhận diện lừa đảo trực tuyến<br><a href="${site}" style="color:#8eb0c0">${host}</a> · Đề tài KHKT 2026</td></tr>
</table></td></tr></table></body></html>`
  const text = `${t.title}\n\n${t.lead}\n\nMã: ${code}\nMã dùng được trong 10 phút.\n\nLưu ý: ${warn}\n\n${t.foot}\n\nCyberSafe · ${host}`
  return { subject: t.subject, html, text }
}
