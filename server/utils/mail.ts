const INK = '#17242f', MUTED = '#566573', BRAND = '#1a6bee', BG = '#e3f2ff', LINE = '#dbe5f0'

export function codeMail(code: string, reset: boolean, site: string, en = false) {
  const spaced = `${code.slice(0, 3)} ${code.slice(3)}`
  const t = en
    ? reset
      ? { subject: `${code} is your CyberSafe password reset code`, pre: 'Enter this code in the game to choose a new password. It works for 10 minutes.', img: 'vet-khoa', title: 'Reset your password',
          lead: 'Someone asked to reset the password of the CyberSafe account for this email. Enter the code below to choose a new password.',
          foot: "Wasn't you? Ignore this email and your old password stays the same." }
      : { subject: `${code} is your CyberSafe sign-up code`, pre: 'Enter this code in the game to create your account. It works for 10 minutes.', img: 'vet-chao', title: "Hi, I'm Chili!",
          lead: 'Enter the code below to create your CyberSafe account. Your progress will be saved, so you can keep playing on another device.',
          foot: "Didn't ask for this? Just ignore this email and no account will be created." }
    : reset
    ? { subject: `${code} là mã đặt lại mật khẩu CyberSafe`, pre: 'Nhập mã này trong game để chọn mật khẩu mới. Mã dùng được 10 phút.', img: 'vet-khoa', title: 'Đặt lại mật khẩu',
        lead: 'Có người vừa yêu cầu đặt lại mật khẩu cho tài khoản CyberSafe của email này. Nhập mã dưới đây để chọn mật khẩu mới.',
        foot: 'Không phải bạn? Bỏ qua thư này, mật khẩu cũ vẫn giữ nguyên.' }
    : { subject: `${code} là mã tạo tài khoản CyberSafe`, pre: 'Nhập mã này trong game để tạo tài khoản. Mã dùng được 10 phút.', img: 'vet-chao', title: 'Chào bạn, mình là Ớt!',
        lead: 'Nhập mã dưới đây để tạo tài khoản CyberSafe. Tiến độ chơi của bạn sẽ được lưu lại, đổi máy vẫn chơi tiếp được.',
        foot: 'Không phải bạn yêu cầu? Cứ bỏ qua thư này, sẽ không có tài khoản nào được tạo.' }
  const warn = en ? 'CyberSafe never asks for this code by message or phone call. Anyone who asks for it is scamming you.' : 'CyberSafe không bao giờ hỏi mã này qua tin nhắn hay cuộc gọi. Ai xin mã, người đó đang lừa bạn.'
  const w = en
    ? { code: 'Code', ttl: 'The code works for 10 minutes.', note: 'Note:', alt: 'Chili the parrot', about: 'CyberSafe, a game that trains you to spot online scams', by: 'Science and Engineering Fair project 2026' }
    : { code: 'Mã', ttl: 'Mã dùng được trong 10 phút.', note: 'Lưu ý:', alt: 'Vẹt Ớt', about: 'CyberSafe, trò chơi luyện nhận diện lừa đảo trực tuyến', by: 'Đề tài KHKT 2026' }
  const host = site.replace(/^https?:\/\//, '')
  const font = `font-family:'M PLUS Rounded 1c',Nunito,'Segoe UI',Roboto,Helvetica,Arial,sans-serif`
  const html = `<!DOCTYPE html><html lang="${en ? 'en' : 'vi'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${t.subject}</title></head>
<body style="margin:0;padding:0;background:${BG};${font}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${t.pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BG}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
<tr><td style="padding:0 8px 16px"><a href="${site}" style="text-decoration:none;color:${BRAND};font-size:24px;font-weight:900"><img src="${site}/email/logo.png" width="32" height="32" alt="" style="vertical-align:middle;border:0;margin-right:6px">CyberSafe</a></td></tr>
<tr><td style="background:#ffffff;border:2px solid ${LINE};border-radius:24px;padding:28px 28px 24px;text-align:center">
<img src="${site}/email/${t.img}.png" width="150" height="150" alt="${w.alt}" style="display:block;margin:0 auto 4px;border:0">
<h1 style="margin:0 0 10px;color:${INK};font-size:24px;line-height:1.3;font-weight:900">${t.title}</h1>
<p style="margin:0 0 22px;color:${MUTED};font-size:16px;line-height:1.55">${t.lead}</p>
<div style="display:inline-block;padding:14px 26px;border-radius:16px;background:#e8f0fd;color:#1556be;font-size:36px;font-weight:900;letter-spacing:6px;font-family:'SF Mono',Menlo,Consolas,monospace">${spaced}</div>
<p style="margin:12px 0 22px;color:${MUTED};font-size:16px">${w.ttl}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="background:#fff3cc;border-radius:16px;padding:14px 16px;color:#805200;font-size:16px;line-height:1.5;text-align:left"><b>${w.note}</b> ${warn}</td></tr></table>
<p style="margin:20px 0 0;color:${MUTED};font-size:15px;line-height:1.5">${t.foot}</p>
</td></tr>
<tr><td style="padding:18px 8px 0;text-align:center;color:#566573;font-size:14px;line-height:1.6">${w.about}<br>${w.by}<br><a href="${site}" style="color:#566573">${host}</a></td></tr>
</table></td></tr></table></body></html>`
  const text = `${t.title}\n\n${t.lead}\n\n${w.code}: ${code}\n${w.ttl}\n\n${w.note} ${warn}\n\n${t.foot}\n\nCyberSafe\n${host}`
  return { subject: t.subject, html, text }
}
