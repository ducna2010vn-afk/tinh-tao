// Nguồn của 7 kịch bản rẽ nhánh (nhanh-Q7.1 viết thẳng trong JSON). c(t, good, fb, extra): good true/false = kết thúc, null = đi tiếp (extra.to).
// Ghi đè các kịch bản này vào app/data/scenarios.json (giữ nguyên kịch bản khác): node scripts/scenarios-src.mjs
const c = (t, good, fb, x = {}) => ({ t, good, ...x, fb })
const go = (t, to, fb, say) => c(t, null, fb, say ? { to, say } : { to })
const msg = (sender, say, choices) => ({ via: 'msg', channel: 'Zalo', sender, say, choices })
const call = (say, choices, sender) => ({ ...(sender ? { sender } : {}), say, choices })
const base = (id, chapter, cat, intro, caller, feedback, steps) => ({ id, kind: 'branch', chapter, cat, diff: 2, scam: true, intro, avatar: '/avatars/nguoi-trong.png', caller, feedback, steps })

export default [
base('nhanh-Q1.1', 1, 'Giả danh cơ quan nhà nước', 'Ông Bình, 68 tuổi. Điện thoại đổ chuông từ một số lạ.', { name: 'Di động', num: '0692 345 678' },
  'Công an làm việc bằng giấy mời hoặc gặp trực tiếp, không nhận tiền qua điện thoại và không bắt giấu người nhà.', [
  call('Tôi là cán bộ công an quận. Tài khoản của ông liên quan đến một đường dây rửa tiền. Đây là bí mật điều tra, ông không được nói với ai.', [
    go('Trời ơi, tôi phải làm gì bây giờ?', 1, 'Giọng bên kia dịu lại, như đã chờ sẵn câu này.'),
    c('Cúp máy, gọi ngay cho con trai.', true, 'Con ông xác nhận công an không làm việc qua điện thoại. Cúp máy là đúng.'),
    go('Anh đọc số hiệu cán bộ đi.', 2, 'Người gọi đọc vanh vách một dãy số.'),
    go('Tôi không làm gì sai cả!', 1, 'Người gọi gằn giọng, dọa bắt tạm giam.')]),
  call('Ông phải chuyển 300 triệu vào tài khoản tạm giữ để chứng minh trong sạch. Điều tra xong sẽ hoàn lại. Ông làm ngay trong hôm nay.', [
    c('Ra ngân hàng chuyển ngay cho xong.', false, 'Không có tài khoản tạm giữ nào. Công an không nhận tiền qua điện thoại.', { loss: 300000000 }),
    c('Hẹn lên trụ sở công an làm việc.', true, 'Người gọi lảng đi rồi cúp máy. Công an thật luôn mời lên trụ sở.'),
    c('Chuyển trước một nửa được không anh?', false, 'Chuyển một nửa vẫn mất tiền, kẻ gian sẽ đòi nốt phần còn lại.', { loss: 150000000 }),
    go('Xin anh gửi giấy triệu tập qua Zalo.', 3, 'Vài phút sau, một tin Zalo gửi đến.')]),
  call('Số hiệu của tôi là 274-519. Ông cứ kiểm tra, nhưng phải giữ máy, không được cúp, không thì hồ sơ chuyển sang truy nã.', [
    go('Giữ máy, nghe theo hướng dẫn tiếp.', 1, 'Ông giữ máy. Người gọi chuyển sang chuyện tiền.'),
    c('Cúp máy, tự gọi công an phường.', true, 'Công an phường xác nhận không có ai tên đó. Tự gọi số chính thức là cách kiểm tra đúng.'),
    go('Ghi số hiệu lại rồi tin luôn.', 1, 'Số hiệu đọc trơn tru cũng có thể bịa ra. Người gọi chuyển sang chuyện tiền.'),
    c('Đọc số căn cước để anh kiểm tra.', false, 'Số căn cước giúp kẻ gian làm giả hồ sơ, mở tài khoản đứng tên ông.')]),
  msg('Công an quận', 'Giấy triệu tập số 125/QĐ-CA. Ông chuyển 300 triệu vào tài khoản NGUYEN VAN TUAN trước 17h. Không được báo cho người nhà.', [
    c('Chuyển 300 triệu theo giấy triệu tập.', false, 'Giấy tờ qua Zalo rất dễ làm giả. Không cơ quan nào thu tiền vào tài khoản cá nhân.', { loss: 300000000 }),
    c('Mang giấy này lên công an phường hỏi.', true, 'Công an phường xác nhận giấy giả. Mang giấy tờ đến trụ sở là cách kiểm tra chắc chắn.'),
    c('Gọi con trai, kể hết mọi chuyện.', true, 'Con ông giúp ông trình báo. Lời dặn giấu người nhà là dấu hiệu rõ nhất.'),
    c('Nghe họ giải thích hợp lý rồi chuyển.', false, 'Tài khoản mang tên người lạ thì giải thích thế nào cũng là lừa.', { loss: 300000000 })])]),

base('nhanh-Q2.3', 2, 'Giả mạo ngân hàng', 'Cô Lan đang cần vay 50 triệu. Tin nhắn mới về hồ sơ vay.', { name: 'Hỗ trợ vay', num: '' },
  'Bên cho vay thật không thu phí trước khi giải ngân và không xin ảnh chân dung cầm CCCD qua tin nhắn.', [
  msg('Hỗ trợ Vay Tín Chấp', 'Chào chị, hồ sơ vay 50 triệu của chị đã duyệt. Nhưng số CCCD chị điền bị sai một số, chị nộp 3 triệu phí sửa lỗi thì bên em giải ngân ngay ạ.', [
    c('Nộp 3 triệu cho kịp giải ngân.', false, 'Bên cho vay thật trừ phí vào khoản vay, không bắt nộp trước.', { loss: 3000000 }),
    go('Hỏi sao phí không trừ vào tiền vay.', 1, 'Tư vấn viên trả lời rất nhanh.', 'Sao phí không trừ luôn vào tiền vay hả em?'),
    c('Gọi tổng đài ngân hàng để hỏi.', true, 'Ngân hàng không có hồ sơ nào của cô. Gọi số chính thức là cách kiểm tra đúng.'),
    go('Gửi lại ảnh CCCD cho đúng số.', 2, 'Bên kia gửi ngay một yêu cầu mới.', 'Chị gửi lại ảnh CCCD em xem nhé.')]),
  msg('Hỗ trợ Vay Tín Chấp', 'Dạ quy định bên em phải nộp trước chị ạ. Hôm nay là hạn cuối, quá hạn hồ sơ bị hủy và chị bị ghi nợ xấu.', [
    c('Sợ nợ xấu, nộp luôn 3 triệu.', false, 'Dọa nợ xấu để ép nộp nhanh. Chưa vay thì không thể bị ghi nợ xấu.', { loss: 3000000 }),
    c('Dừng lại, không nộp, chặn số này.', true, 'Đòi phí trước khi giải ngân là dấu hiệu lừa đảo vay tiền.'),
    c('Xin nộp trước một nửa thôi.', false, 'Nộp một nửa thì bên kia sẽ bày thêm phí khác.', { loss: 1500000 }),
    go('Xin hợp đồng vay có dấu đỏ.', 3, 'Vài phút sau, một tấm ảnh hợp đồng hiện lên.', 'Em gửi chị hợp đồng có dấu đỏ nhé.')]),
  msg('Hỗ trợ Vay Tín Chấp', 'Chị gửi thêm ảnh chân dung cầm CCCD giúp em để xác minh chính chủ nhé.', [
    c('Chụp ảnh cầm CCCD gửi ngay.', false, 'Bộ ảnh CCCD và chân dung đủ để kẻ gian vay tiền, mở tài khoản đứng tên cô.', { loss: 5000000 }),
    c('Không gửi, hỏi thẳng ngân hàng.', true, 'Không gửi thêm giấy tờ là đúng. Ảnh CCCD đã gửi thì nên báo ngân hàng để đề phòng.'),
    c('Gửi ảnh hơi mờ cho an toàn.', false, 'Ảnh mờ vẫn đủ để lợi dụng. Không gửi giấy tờ cho người lạ.', { loss: 5000000 }),
    go('Hỏi văn phòng bên em ở đâu.', 1, 'Tư vấn viên lảng sang chuyện phí.', 'Bên em có văn phòng ở đâu?')]),
  msg('Hỗ trợ Vay Tín Chấp', 'Hợp đồng đây chị ạ, có dấu đỏ đầy đủ. Chị nộp phí là bên em giải ngân trong 5 phút.', [
    c('Có dấu đỏ rồi, nộp phí thôi.', false, 'Dấu đỏ trên ảnh làm giả rất dễ. Hợp đồng không thay được việc hỏi ngân hàng.', { loss: 3000000 }),
    c('Mang hợp đồng ra ngân hàng hỏi.', true, 'Ngân hàng xác nhận hợp đồng giả. Kiểm tra trực tiếp là cách chắc nhất.'),
    c('Nộp một ít, giữ lại phần còn lại.', false, 'Nộp ít hay nhiều đều mất, rồi sẽ có thêm phí khác.', { loss: 1500000 }),
    c('Kể với chồng rồi báo công an.', true, 'Báo công an giúp ngăn kẻ gian lừa thêm người khác.')])]),

base('nhanh-Q9.3', 2, 'Cài mã độc', 'Bác Tư, 70 tuổi, vừa cài một ứng dụng theo lời người gọi.', { name: 'Di động', num: '0889 456 123' },
  'Cơ quan nhà nước không gửi ứng dụng qua link và không bao giờ cần quyền Trợ năng. Lỡ cài thì tắt mạng và khóa tài khoản ngay.', [
  call('Bác cài xong ứng dụng Dịch Vụ Công rồi đúng không? Giờ bác bật quyền Trợ năng để hệ thống cập nhật hồ sơ thuế cho bác nhé.', [
    go('Bật quyền Trợ năng theo hướng dẫn họ.', 1, 'Màn hình điện thoại tự sáng, tự chuyển trang.'),
    c('Cúp máy, gỡ ngay ứng dụng lạ.', true, 'Chưa cấp quyền thì gỡ app là kịp. Cơ quan nhà nước không gửi app qua link.'),
    go('Hỏi sao phải bật quyền này.', 2, 'Người gọi giải thích một tràng thuật ngữ.'),
    go('Nhờ cháu bật giúp quyền này.', 1, 'Cháu bật giúp. Màn hình bắt đầu tự thao tác.')]),
  call('Bác để yên máy, đừng bấm gì, hệ thống đang chạy. Có tin nhắn mã số gửi về thì bác cứ để đấy.', [
    c('Để yên máy cho họ làm tiếp.', false, 'Quyền Trợ năng cho kẻ gian điều khiển máy, đọc OTP và chuyển tiền.', { loss: 80000000 }),
    c('Tắt mạng, tắt nguồn điện thoại ngay.', true, 'Cắt kết nối là chặn kẻ gian điều khiển máy. Sau đó dùng máy khác gọi ngân hàng.'),
    c('Gỡ app rồi dùng máy tiếp.', false, 'Gỡ app chưa đủ, kẻ gian có thể đã cài thêm. Phải tắt mạng và khóa tài khoản.', { loss: 30000000 }),
    c('Mượn máy khác gọi ngân hàng khóa.', true, 'Khóa tài khoản sớm thì giữ được tiền. Sau đó mang máy đi kiểm tra.')]),
  call('Đây là quy trình mới bác ạ, bật để hệ thống tự điền tờ khai. Không bật thì hồ sơ của bác bị phạt 5 triệu.', [
    go('Sợ bị phạt, bật quyền ngay đi.', 1, 'Màn hình điện thoại tự sáng, tự chuyển trang.'),
    c('Cúp máy, gọi cho con hỏi.', true, 'Con bác bảo gỡ app ngay. Dọa phạt là cách ép làm nhanh.'),
    c('Ra phường hỏi trực tiếp.', true, 'Cán bộ phường xác nhận không có quy trình nào như vậy.'),
    go('Hỏi số điện thoại cơ quan.', 1, 'Người gọi đọc một số rồi giục mãi. Bác đành bật quyền.')])]),

base('nhanh-Q5.1', 3, 'Mua bán trực tuyến', 'Chị Hằng, 35 tuổi, đang ở cơ quan. Có cuộc gọi từ số lạ.', { name: 'Di động', num: '0912 678 345' },
  'Chỉ trả tiền cho đơn có trong ứng dụng, khi đã nhận hàng. Muốn nhận tiền không bao giờ phải quét QR hay đọc OTP.', [
  call('Chị ơi, chị có đơn hàng 350 nghìn, em để ở chỗ bảo vệ rồi. Chị chuyển khoản giúp em vào số này nhé.', [
    go('Chuyển luôn, có 350 nghìn thôi.', 1, 'Ít phút sau, shipper gọi lại.'),
    c('Mở app mua sắm kiểm tra đơn.', true, 'App không có đơn nào. Chỉ trả tiền cho đơn có trong app, khi đã nhận hàng.'),
    go('Hỏi đơn hàng gồm những món gì.', 2, 'Shipper ngập ngừng rồi nói chung chung.'),
    c('Nhờ bảo vệ trả hộ tiền.', false, 'Trả cho món hàng chị chưa đặt là mất tiền.', { loss: 350000 })]),
  call('Chị ơi em xin lỗi, em lỡ thu chị hai lần. Em gửi mã QR qua Zalo, chị quét bằng app ngân hàng để em hoàn tiền nhé.', [
    c('Quét mã QR để nhận lại tiền.', false, 'Quét QR trong app ngân hàng là tạo lệnh chuyển tiền đi, không phải nhận về.', { loss: 20000000 }),
    c('Đưa số tài khoản để em chuyển.', true, 'Muốn nhận tiền chỉ cần số tài khoản. Không bao giờ phải quét QR hay đọc OTP.'),
    c('Đọc mã OTP để em hoàn.', false, 'OTP là chìa khóa của giao dịch. Ai xin OTP cũng là lừa đảo.', { loss: 20000000 }),
    go('Mở Zalo xem mã QR em gửi.', 3, 'Tin Zalo hiện lên.')]),
  call('Dạ... đồ gia dụng ạ. Chị chuyển nhanh giúp em, em còn đi giao đơn khác.', [
    go('Thôi chuyển cho xong việc.', 1, 'Ít phút sau, shipper gọi lại.'),
    c('Không chuyển, xem lại app trước.', true, 'App không có đơn nào. Không nhớ đã đặt thì không trả tiền.'),
    c('Bảo em để đó, tối nhận.', true, 'Nhận hàng, kiểm tra rồi mới trả tiền là an toàn.'),
    c('Chuyển một nửa giữ chỗ.', false, 'Không có chuyện giữ chỗ cho món hàng mình chưa đặt.', { loss: 175000 })]),
  msg('Shipper Giao Nhanh', 'Chị quét mã này trong app ngân hàng, nhập 350.000đ rồi nhập OTP giúp em nhé. Nếu báo lỗi thì chị quét lại.', [
    c('Quét mã và nhập OTP.', false, 'Quét QR và nhập OTP là tự chuyển tiền cho kẻ gian.', { loss: 20000000 }),
    c('Không quét, chặn số này.', true, 'Đúng. Muốn hoàn tiền thì chỉ cần số tài khoản của chị.'),
    c('Quét thử một lần xem có sao không.', false, 'Một lần quét là một lệnh chuyển tiền. "Báo lỗi" là cớ để bắt quét tiếp.', { loss: 20000000 }),
    c('Báo ngân hàng số tài khoản này.', true, 'Báo ngân hàng giúp chặn tài khoản nhận tiền của kẻ gian.')])]),

base('nhanh-Q8.2', 5, 'Lừa đảo tình cảm', 'Ông Hùng, 66 tuổi. Tin nhắn mới từ người bạn quen qua mạng.', { name: 'Di động', num: '0283 456 789' },
  'Hải quan không thu thuế vào tài khoản cá nhân. Người chưa từng gặp mà gửi quà lớn rồi đòi phí là kịch bản lừa tình cảm.', [
  msg('Emily Tran', 'Anh Hùng ơi, em gửi anh món quà 5.000 USD rồi đó. Hải quan sẽ gọi anh, anh nộp giúp em ít thuế nhé. Em thương anh nhiều.', [
    go('Cảm ơn em, anh chờ hải quan gọi.', 1, 'Hôm sau, có cuộc gọi tự xưng hải quan.'),
    go('Hỏi sao chưa gặp đã gửi quà.', 2, 'Cô trả lời ngay, giọng đầy tình cảm.', 'Mình chưa gặp nhau, sao em gửi quà lớn vậy?'),
    c('Kể với con cháu chuyện này.', true, 'Con ông nhận ra kịch bản quen: quà lớn từ người chưa gặp, rồi đòi thuế.'),
    c('Chặn tài khoản, không nhắn nữa.', true, 'Chặn sớm là cách tốt nhất trước khi bị đòi tiền.')]),
  call('Bưu kiện của ông có ngoại tệ và trang sức, phải nộp 15 triệu thuế vào tài khoản cán bộ phụ trách trong hôm nay, nếu không sẽ bị phạt.', [
    c('Nộp 15 triệu thuế cho nhận quà.', false, 'Hải quan không thu thuế vào tài khoản cá nhân. Nộp rồi sẽ có thêm phí khác.', { loss: 15000000 }),
    c('Cúp máy, tự gọi số hải quan.', true, 'Hải quan xác nhận không có bưu kiện nào. Tự gọi số chính thức là đúng.'),
    c('Vay tạm người quen để nộp.', false, 'Vay để nộp thì mất cả tiền lẫn nợ.', { loss: 15000000 }),
    go('Xin gửi giấy tờ qua Zalo.', 3, 'Một tin Zalo gửi đến ngay.')]),
  msg('Emily Tran', 'Vì em tin anh là người tốt. Anh nộp thuế giúp em, quà về anh bán đi cũng được gấp mấy lần.', [
    go('Nghe cũng hợp lý, chờ hải quan.', 1, 'Hôm sau, có cuộc gọi tự xưng hải quan.'),
    c('Đề nghị gọi video gặp mặt.', true, 'Cô viện đủ cớ để không gọi. Né gặp mặt là dấu hiệu rõ.'),
    c('Kể con cháu, chặn tài khoản.', true, 'Con cháu giúp ông nhìn ra kịch bản. Chặn sớm là đúng.'),
    c('Gửi trước tiền thuế cho em.', false, 'Người yêu qua mạng đòi tiền là dấu hiệu lừa đảo rõ nhất.', { loss: 15000000 })]),
  msg('Hải quan sân bay', 'Giấy báo thuế số 0921/HQ. Ông chuyển 15.000.000đ vào tài khoản LE VAN BINH trước 16h.', [
    c('Giấy có số hiệu, chuyển luôn.', false, 'Giấy tờ qua Zalo làm giả rất dễ. Tài khoản cá nhân là dấu hiệu lừa.', { loss: 15000000 }),
    c('Ra bưu điện hỏi trực tiếp.', true, 'Bưu điện xác nhận không có bưu kiện nào gửi ông.'),
    c('Gọi đường dây nóng hải quan.', true, 'Hải quan xác nhận không thu thuế qua tài khoản cá nhân.'),
    c('Chuyển một nửa, nhận quà rồi nộp tiếp.', false, 'Không có quà nào cả. Nộp bao nhiêu cũng mất.', { loss: 7500000 })])]),

base('nhanh-Q3.3', 6, 'Tuyển dụng, việc làm', 'Hà, 16 tuổi. Vừa nhận 100 nghìn tiền làm nhiệm vụ like video.', { name: 'Chị Linh', num: '' },
  'Việc thật không bắt nạp tiền. Khoản thưởng nhỏ lúc đầu là mồi để nạp khoản lớn, rồi bị báo "thao tác sai" để không cho rút.', [
  msg('Chị Linh tuyển CTV', 'Em làm tốt lắm! Giờ có đơn combo hoa hồng 30%: em nạp 2 triệu, xong nhiệm vụ nhận về 2,6 triệu nhé.', [
    c('Nạp 2 triệu, lãi những 600 nghìn.', false, 'Từ lúc phải nạp tiền, mọi khoản nạp gần như không rút lại được.', { loss: 2000000 }),
    go('Hỏi sao làm việc lại phải nạp tiền.', 1, 'Chị Linh trả lời ngay.', 'Sao làm việc mà lại phải nạp tiền ạ?'),
    c('Dừng lại, kể với bố mẹ.', true, 'Việc thật không bắt nạp tiền. Kể với người lớn là đúng.'),
    go('Nạp thử 200 nghìn trước.', 2, 'Mấy phút sau, 260 nghìn về tài khoản.')]),
  msg('Chị Linh tuyển CTV', 'Đây là quy định chống gian lận em ạ. Cả nhóm ai cũng nạp, em xem ảnh rút tiền của mọi người đây.', [
    c('Mọi người làm được thì mình cũng nạp.', false, 'Ảnh rút tiền và thành viên khen thường là tài khoản ảo.', { loss: 2000000 }),
    c('Thoát nhóm, chụp tin nhắn, kể bố mẹ.', true, 'Giữ bằng chứng và kể với người lớn là cách xử lý đúng.'),
    c('Hỏi bạn trong nhóm cho chắc.', false, 'Người trong nhóm thường là người của kẻ gian. Hà vẫn bị dụ nạp.', { loss: 2000000 }),
    go('Nạp thử 200 nghìn trước.', 2, 'Mấy phút sau, 260 nghìn về tài khoản.')]),
  msg('Chị Linh tuyển CTV', 'Thấy chưa, uy tín mà! Giờ em vào đơn combo 5 triệu, hoa hồng 40% nhé. Làm sai thao tác là bị khóa tiền đấy.', [
    go('Nạp 5 triệu theo hướng dẫn chị.', 3, 'Hà nạp xong. Màn hình báo lỗi thao tác.'),
    c('Dừng ở đây, kể với bố mẹ.', true, 'Được trả lần đầu là mồi nhử. Dừng lúc này là kịp.'),
    c('Rủ bạn cùng nạp chia rủi ro.', false, 'Rủ bạn chỉ kéo thêm người thành nạn nhân.', { loss: 5000000 }),
    c('Mượn tiền bố mẹ để nạp.', false, 'Khoản lớn sẽ bị giữ lại với lý do thao tác sai.', { loss: 5000000 })]),
  msg('Chị Linh tuyển CTV', 'Em thao tác sai rồi, tiền đang bị treo. Em nạp thêm 5 triệu để mở khóa thì rút được cả gốc lẫn lãi.', [
    c('Nạp thêm 5 triệu để mở khóa.', false, 'Mở khóa là cớ để nạp tiếp. Nạp bao nhiêu cũng không rút được.', { loss: 10000000 }),
    c('Dừng nạp, kể với bố mẹ ngay.', true, 'Dừng ngay để không mất thêm. Bố mẹ giúp em trình báo.'),
    c('Năn nỉ chị cho rút tiền.', false, 'Năn nỉ không lấy lại được tiền, chỉ kéo dài thời gian.', { loss: 5000000 }),
    c('Vay bạn bè nạp cho đủ.', false, 'Vay để nạp thì mất tiền và mắc nợ bạn bè.', { loss: 10000000 })])]),

base('nhanh-Q4.3', 6, 'Đầu tư, làm giàu nhanh', 'Bạn, 17 tuổi. Bà nội nhắn hỏi ý kiến.', { name: 'Bà nội', num: '' },
  'Lãi cao bất thường, sàn không giấy phép, app tải qua link và lời khen trong nhóm kín là dấu hiệu sàn lừa đảo. Cho rút ít lúc đầu là để lấy niềm tin.', [
  msg('Bà nội', 'Cháu ơi, cô bạn bà giới thiệu sàn đầu tư vàng online, lãi 5% mỗi tuần. Bà định bỏ vào 100 triệu, cháu thấy sao?', [
    c('Bà cứ đầu tư, lãi cao mà.', false, 'Lãi 5% mỗi tuần là hơn 250% một năm, không kênh đầu tư thật nào có.', { loss: 100000000 }),
    go('Bảo bà gửi tên sàn để kiểm tra.', 1, 'Bà gửi ngay.', 'Bà gửi cháu tên sàn để cháu xem nhé.'),
    go('Bảo bà nạp thử ít xem sao.', 2, 'Một tuần sau, bà nhắn lại.', 'Bà nạp thử ít thôi xem rút được không.'),
    c('Nói lãi 5% mỗi tuần là lừa.', true, 'Lãi cao bất thường là dấu hiệu đầu tiên. Bà nghe cháu, dừng lại.')]),
  msg('Bà nội', 'Sàn tên VangViet Gold, có app riêng tải qua link, nhóm Zalo 500 người ai cũng khen.', [
    c('Tra giấy phép, thấy không có.', true, 'Sàn không giấy phép, app không có trên kho chính thức. Bà dừng lại.'),
    c('Nhiều người khen chắc là uy tín.', false, 'Lời khen trong nhóm kín có thể đến từ tài khoản ảo.', { loss: 100000000 }),
    go('Vào nhóm đọc bình luận cho chắc.', 3, 'Nhóm toàn lời khen và ảnh chuyển khoản.'),
    c('Để bà tự quyết, cháu không rõ.', false, 'Người lớn tuổi cần người cùng kiểm tra. Bà nạp và mất tiền.', { loss: 100000000 })]),
  msg('Bà nội', 'Bà nạp 5 triệu, tuần sau rút được 5,25 triệu thật cháu ạ! Giờ bà nạp 100 triệu luôn nhé.', [
    c('Rút được thật thì bà nạp thêm.', false, 'Sàn lừa thường cho rút khoản nhỏ để lấy niềm tin, rồi ôm khoản lớn.', { loss: 100000000 }),
    c('Rút được ít chưa chứng minh gì.', true, 'Đúng. Cho rút ít lúc đầu là mồi để bà nạp khoản lớn.'),
    c('Bảo bà nạp thêm vừa phải thôi.', false, 'Nạp ít hay nhiều đều có thể mất trắng.', { loss: 30000000 }),
    go('Tra giấy phép của sàn trước.', 1, 'Cháu tìm tên sàn trên mạng.')]),
  msg('Bà nội', 'Nhóm ai cũng khen, có cả ảnh rút tiền trăm triệu. Cô bạn bà cũng lãi lắm rồi.', [
    c('Thấy nhiều người lãi, bà cứ nạp.', false, 'Ảnh rút tiền làm giả rất dễ. Người quen cũng có thể đang bị lừa.', { loss: 100000000 }),
    c('Bình luận khen có thể là ảo.', true, 'Đúng. Cháu cùng bà tra giấy phép và thấy sàn không có.'),
    c('Gọi bố mẹ cùng nói với bà.', true, 'Cả nhà cùng giải thích, bà dừng lại kịp.'),
    c('Nạp ít thôi, theo dõi thêm.', false, 'Nạp thử vẫn mất tiền, và dễ bị dụ nạp tiếp.', { loss: 10000000 })])]),
]

if (import.meta.url === `file://${process.argv[1]}`) {
  const fs = await import('node:fs'), S = (await import(import.meta.url)).default, f = new URL('../app/data/scenarios.json', import.meta.url)
  const keep = JSON.parse(fs.readFileSync(f, 'utf8')).filter(s => !S.some(x => x.id === s.id))
  fs.writeFileSync(f, JSON.stringify([...keep, ...S], null, 2) + '\n')
}
