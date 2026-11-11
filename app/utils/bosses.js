// 6 ải trùm cuối chương: một vụ lừa đảo diễn ra qua nhiều bước, nhiều kênh.
// Mỗi bước là một điểm quyết định; game chấm từng bước theo thứ tự.
// via: 'call' | 'video' | 'msg' (kèm channel). min: nhóm tuổi được gặp (bỏ trống = mọi tuổi).
// Trong choices: good true = dừng lại/xác minh; fatal = đòn chí mạng.
const s = (via, sender, say, right, wrong1, wrong2, channel) => ({
  via, sender, channel, say,
  choices: [
    { t: right[0], good: true, fb: right[1] },
    { t: wrong1[0], good: false, fb: wrong1[1], fatal: !!wrong1[2], loss: wrong1[2] ? 5e7 : 1e7 },
    { t: wrong2[0], good: false, fb: wrong2[1], fatal: !!wrong2[2], loss: wrong2[2] ? 5e7 : 1e7 },
  ],
})
const ADULT = ['18-59', '60+'], TEEN = ['13-17', '18-59', '60+']

export const BOSSES = {
  1: { title: 'Cuộc gọi "rửa tiền"', min: ADULT, lesson: 'Công an không làm việc qua điện thoại, không có "tài khoản tạm giữ", không bắt giữ bí mật với gia đình.', steps: [
    s('call', 'Tổng đài nhà mạng', 'Số điện thoại của quý khách sẽ bị khóa sau 2 giờ vì liên quan một vụ án. Bấm phím 1 để nối máy tới cơ quan công an.',
      ['Cúp máy, tự gọi tổng đài nhà mạng.', 'Đúng. Nhà mạng không nối máy tới công an.'], ['Bấm phím 1 để gặp điều tra viên.', 'Bạn vừa tự nối máy tới kẻ gian.'], ['Hỏi lại: "Vụ án gì vậy?"', 'Càng hỏi càng bị giữ trên máy.']),
    s('call', 'Cán bộ điều tra', 'Tôi đọc đúng họ tên, năm sinh, địa chỉ của ông bà rồi đấy. Ông bà liên quan đường dây rửa tiền, đã có lệnh bắt.',
      ['Cúp máy, đến công an phường hỏi.', 'Đúng. Biết thông tin cá nhân không chứng minh họ là công an.'], ['"Tôi làm gì để chứng minh trong sạch?"', 'Câu này là điều kẻ gian chờ đợi.'], ['Đọc số căn cước để họ kiểm tra.', 'Bạn vừa cho kẻ gian thêm thông tin.']),
    s('video', 'Người mặc sắc phục', 'Đây là lệnh bắt có dấu đỏ. Vào phòng riêng, đóng cửa. Vụ án bí mật, không được nói với người nhà.',
      ['Ra khỏi phòng, kể ngay với người nhà.', 'Rất tốt. Bị cấm kể với người nhà là dấu hiệu rõ nhất.'], ['Vào phòng, khóa cửa rồi chờ họ gọi.', 'Bạn đang bị cô lập khỏi những người có thể giúp.'], ['Xin xem thẻ ngành.', 'Thẻ ngành trên màn hình làm giả được.']),
    s('msg', 'Cán bộ điều tra', 'Cài ứng dụng của Bộ Công an để theo dõi hồ sơ: bocongan-hoso.top/app.apk',
      ['Không cài, xóa tin nhắn.', 'Đúng. Ứng dụng nhà nước chỉ có trên kho ứng dụng chính thức.'], ['Cài và cấp quyền Trợ năng.', 'Ứng dụng giả giờ đọc được OTP và tự chuyển tiền.', true], ['Chuyển tiếp cho con hỏi cách cài.', 'Đừng cài; hãy hỏi con xem có nên tin không.'], 'zalo'),
    s('call', 'Cán bộ điều tra', 'Chuyển toàn bộ tiền tiết kiệm vào tài khoản tạm giữ để xác minh nguồn gốc. Xong việc sẽ hoàn lại.',
      ['Cúp máy, gọi 113 hoặc ra ngân hàng.', 'Chính xác. Không có tài khoản tạm giữ nào cả.'], ['Chuyển hết tiền vào tài khoản tạm giữ.', 'Tiền đã vào tay kẻ gian.', true], ['Chuyển trước một nửa.', 'Một nửa cũng là mất tiền.', true]),
  ] },
  2: { title: 'Ứng dụng điều khiển từ xa', min: ADULT, lesson: 'Ngân hàng không gửi ứng dụng qua link. Quyền Trợ năng cho phép ứng dụng lạ đọc màn hình và bấm thay bạn.', steps: [
    s('msg', 'ABCBank', 'Tai khoan can cap nhat sinh trac hoc. Nhan vien se goi ho tro quy khach trong it phut.',
      ['Tự mở app ngân hàng để kiểm tra.', 'Đúng. Luôn tự vào ứng dụng chính thức.'], ['Chờ nhân viên gọi.', 'Tin mang tên ngân hàng vẫn có thể là giả.'], ['Nhắn lại số đó hỏi thêm chi tiết.', 'Đừng trả lời tin nhắn lạ.'], 'sms'),
    s('call', 'Nhân viên ngân hàng', 'Em đọc đúng 4 số cuối tài khoản của anh chị rồi ạ. Em gửi link ứng dụng hỗ trợ, anh chị tải về để em cập nhật giúp.',
      ['Cúp máy, gọi số in sau thẻ.', 'Đúng. Số in sau thẻ là số bạn tự có.'], ['Tải ứng dụng qua link.', 'Ngân hàng không gửi ứng dụng qua link.'], ['Đọc số thẻ để họ kiểm tra.', 'Không đọc số thẻ cho người gọi đến.']),
    s('msg', 'Hệ thống', 'Ứng dụng "Hỗ trợ ABC" muốn được cấp quyền TRỢ NĂNG và HIỂN THỊ TRÊN ỨNG DỤNG KHÁC.',
      ['Từ chối và gỡ ứng dụng.', 'Chính xác. Không ngân hàng nào cần quyền Trợ năng.'], ['Cho phép cả hai quyền để xong việc.', 'Ứng dụng giờ điều khiển được điện thoại của bạn.', true], ['Chỉ cho quyền Trợ năng.', 'Trợ năng là quyền nguy hiểm nhất.', true], 'app'),
    s('call', 'Nhân viên ngân hàng', 'Anh chị quay video khuôn mặt và đọc mật khẩu ứng dụng để em xác thực sinh trắc học nhé.',
      ['Cúp máy.', 'Đúng. Không ai được biết mật khẩu của bạn.'], ['Quay video và đọc mật khẩu.', 'Kẻ gian có đủ để vượt xác thực khuôn mặt.', true], ['Chỉ quay video, không đọc mật khẩu.', 'Video khuôn mặt cũng bị dùng để vượt xác thực.']),
    s('msg', 'ABCBank', 'TK ...4821 -45.000.000VND. ND: CHUYEN TIEN. Neu khong phai quy khach, goi so in sau the.',
      ['Gọi số sau thẻ khóa tài khoản ngay.', 'Đúng. Khóa càng sớm càng giữ được tiền.'], ['Gọi lại "nhân viên" vừa nãy.', 'Đó chính là kẻ gian.'], ['Đợi xem còn bị trừ tiền nữa không.', 'Mỗi phút chờ là thêm tiền mất.'], 'sms'),
  ] },
  3: { title: 'Chuyển nhầm – hoàn tiền', lesson: 'Nhận tiền lạ thì báo ngân hàng, hoàn trả tại ngân hàng. Không chuyển vào tài khoản khác, không bấm link.', steps: [
    s('msg', 'ABCBank', 'TK ...7730 +5.000.000VND. ND: CHUYEN KHOAN.',
      ['Không tiêu, chờ xem ai liên hệ.', 'Đúng. Tiền lạ không phải tiền của mình.'], ['Tiêu luôn.', 'Tiêu tiền chuyển nhầm có thể bị xử lý.'], ['Chuyển sang tài khoản tiết kiệm cho chắc.', 'Hãy để nguyên số tiền.'], 'sms'),
    s('msg', 'Số lạ', 'Anh ơi em chuyển nhầm 5 triệu. Anh chuyển trả vào tài khoản của mẹ em giúp em nhé, số khác số lúc nãy ạ.',
      ['"Tôi sẽ ra ngân hàng làm thủ tục."', 'Đúng. Chỉ hoàn về đúng tài khoản gốc qua ngân hàng.'], ['Chuyển vào đúng tài khoản họ chỉ định.', 'Người chuyển thật có thể đòi lại lần nữa.'], ['Chuyển trả một nửa trước cho chắc.', 'Vẫn là chuyển sai tài khoản.'], 'zalo'),
    s('msg', 'Số lạ', 'Anh bấm link này để hoàn tiền cho nhanh: hoantien-247.cc',
      ['Không bấm link.', 'Đúng. Link "hoàn tiền" dẫn tới trang giả.'], ['Bấm link và đăng nhập ngân hàng.', 'Bạn vừa đưa mật khẩu cho kẻ gian.', true], ['Bấm xem thử, không nhập gì.', 'Chỉ bấm cũng có thể bị cài mã độc.'], 'zalo'),
    s('call', 'Công ty tài chính', 'Số tiền anh nhận là khoản vay của bên em. Anh phải trả gốc và lãi 30% trong hôm nay.',
      ['Cúp máy, ra ngân hàng, báo công an.', 'Chính xác. Bạn không hề vay.'], ['Trả cả gốc lẫn lãi cho xong chuyện.', 'Bạn vừa trả "lãi" cho khoản vay không có thật.'], ['Xin giảm lãi.', 'Mặc cả là đã chấp nhận khoản vay giả.']),
    s('msg', 'Số lạ', 'Không trả thì tôi gửi ảnh và thông tin của anh cho cả cơ quan, gia đình anh.',
      ['Giữ bằng chứng, báo công an ngay.', 'Đúng. Bị đe dọa thì trình báo.'], ['Chuyển tiền để dàn xếp cho êm.', 'Trả một lần, chúng sẽ đòi tiếp.', true], ['Chặn số và im lặng.', 'Nên giữ bằng chứng và trình báo.'], 'zalo'),
  ] },
  4: { title: 'Bắt cóc online', min: TEEN, lesson: 'Công an không yêu cầu ai rời nhà, ở một mình, giấu gia đình. Gặp chuyện phải kể ngay với bố mẹ, thầy cô.', steps: [
    s('call', 'Công an', 'Em có tên trong một đường dây ma túy. Em phải hợp tác điều tra, nếu không sẽ bị bắt.',
      ['Cúp máy và kể với bố mẹ.', 'Đúng. Công an làm việc với trẻ em phải có người lớn.'], ['Xin các chú đừng bắt em đi.', 'Sợ hãi là thứ kẻ gian muốn.'], ['Hỏi mình phải làm gì.', 'Đừng tiếp tục cuộc gọi.']),
    s('video', 'Người mặc sắc phục', 'Chuyện này phải giữ bí mật với gia đình, kẻo bố mẹ em cũng bị liên lụy.',
      ['Kể ngay với bố mẹ hoặc thầy cô.', 'Rất tốt. Ai bảo giấu bố mẹ là có ý xấu.'], ['Hứa giữ bí mật.', 'Giữ bí mật là tự cô lập mình.'], ['Tắt máy và im lặng không kể ai.', 'Hãy kể với người lớn tin cậy.']),
    s('msg', 'Cán bộ', 'Em ra khỏi nhà, thuê một phòng nghỉ ở một mình để hợp tác điều tra. Không nói với ai.',
      ['Không đi, gọi cho bố mẹ.', 'Chính xác. Không công an nào bắt trẻ em rời nhà một mình.'], ['Đi theo hướng dẫn.', 'Kẻ gian sẽ dùng chính em để đòi tiền bố mẹ.', true], ['Xin cho đi cùng bạn thân của em.', 'Không được đi; hãy báo người lớn.'], 'zalo'),
    s('msg', 'Cán bộ', 'Tắt định vị, chặn số của bố mẹ, rồi quay một video nói em đang bị giữ.',
      ['Gọi 113 hoặc bố mẹ ngay.', 'Đúng. Video đó sẽ bị dùng để tống tiền gia đình em.'], ['Làm theo.', 'Bố mẹ em sẽ nhận video và bị đòi tiền chuộc.', true], ['Chỉ tắt định vị trên điện thoại thôi.', 'Đừng làm theo bất cứ yêu cầu nào.'], 'zalo'),
  ] },
  5: { title: 'Người lạ xin ảnh riêng tư', min: TEEN, lesson: 'Em không có lỗi. Kẻ đe dọa mới là người phạm tội. Đừng trả tiền; hãy kể với người lớn tin cậy hoặc gọi Tổng đài 111.', steps: [
    s('msg', 'Bạn mới quen', 'Chào bạn, mình thấy ảnh bạn dễ thương quá. Kết bạn nhé, mình cùng tuổi nè.',
      ['Không thân thiết với người chưa từng gặp.', 'Đúng. Tài khoản lạ có thể là bất kỳ ai.'], ['Kết bạn rồi kể về trường lớp mình.', 'Đừng cho người lạ biết thông tin của mình.'], ['Gửi số điện thoại.', 'Không đưa số cho người lạ.'], 'Messenger'),
    s('msg', 'Bạn mới quen', 'Mình chuyển sang Telegram nói chuyện cho riêng tư nha, ở đây đông người lắm.',
      ['Từ chối.', 'Đúng. Kéo sang kênh kín là để khó bị phát hiện.'], ['Chuyển sang.', 'Ở kênh kín, kẻ gian dễ ép buộc hơn.'], ['Cho nick để bạn ấy tự tìm.', 'Vẫn là mở cửa cho người lạ.'], 'Messenger'),
    s('msg', 'Bạn mới quen', 'Bạn gửi mình một tấm ảnh riêng tư đi, chỉ hai đứa mình xem thôi, mình hứa.',
      ['Từ chối, chặn, kể với người lớn.', 'Rất tốt. Ảnh đã gửi đi thì không lấy lại được.'], ['Gửi một tấm thôi.', 'Tấm ảnh đó sẽ bị dùng để đe dọa em.'], ['Đòi bạn ấy gửi ảnh của mình trước.', 'Ảnh họ gửi là ảnh lấy trên mạng.'], 'Telegram'),
    s('msg', 'Bạn mới quen', 'Chuyển 2 triệu ngay, không thì tao gửi ảnh cho cả lớp mày.',
      ['Không trả tiền, giữ bằng chứng, gọi 111.', 'Đúng. Em không có lỗi. Người lớn sẽ giúp em.'], ['Chuyển tiền.', 'Trả tiền không làm chúng dừng lại.'], ['Xóa tài khoản, im lặng, không kể ai.', 'Đừng chịu đựng một mình; hãy kể với người lớn.'], 'Telegram'),
  ] },
  6: { title: 'Lừa tình rồi dụ đầu tư', min: ADULT, lesson: 'Cho rút khoản nhỏ lúc đầu là mồi. Số dư trên ứng dụng giả chỉ là con số. Chưa từng gặp mà nhắc tới tiền là lừa đảo.', steps: [
    s('msg', 'David – Doanh nhân', 'Xin lỗi tôi nhắn nhầm số. Nhưng có duyên thật, bạn nói chuyện dễ mến quá. Mình làm quen nhé?',
      ['Không kết bạn với người lạ "nhắn nhầm".', 'Đúng. "Nhắn nhầm" là cách mở đầu quen thuộc.'], ['Trò chuyện cho vui.', 'Kẻ gian dành hàng tuần để tạo lòng tin.'], ['Hỏi xem anh ấy làm nghề gì vậy.', 'Câu trả lời đã được soạn sẵn.'], 'zalo'),
    s('msg', 'David – Doanh nhân', 'Hai tuần nay ngày nào anh cũng nghĩ tới em. Anh vừa lãi 200 triệu nhờ đầu tư vàng online, anh chỉ em nhé.',
      ['Đòi gặp mặt thật, hỏi ý người thân.', 'Đúng. Chưa từng thấy mặt mà đã nói chuyện tiền.'], ['Hỏi cách đầu tư.', 'Bạn vừa cắn câu.'], ['Nhờ anh ấy đầu tư hộ một ít.', 'Tiền gửi đi sẽ không quay lại.'], 'zalo'),
    s('msg', 'David – Doanh nhân', 'Em tải ứng dụng ở link này rồi nạp thử 5 triệu: goldtrade-vip.top/app',
      ['Không tải, kiểm tra giấy phép của sàn.', 'Chính xác. Sàn thật không cài qua link riêng.'], ['Tải app về rồi nạp thử 5 triệu.', 'Ứng dụng do kẻ gian điều khiển.'], ['Tải về xem thử.', 'Ứng dụng lạ có thể chứa mã độc.'], 'zalo'),
    s('msg', 'Ứng dụng GoldTrade', 'Chúc mừng! Bạn đã rút thành công 6.000.000đ. Nạp thêm để nhận lãi cao hơn.',
      ['Dừng lại, không nạp thêm.', 'Đúng. Cho rút khoản nhỏ là mồi nhử.'], ['Nạp 100 triệu.', 'Lần này sẽ không rút được nữa.'], ['Rủ bạn bè cùng nạp.', 'Bạn vừa kéo thêm người vào bẫy.'], 'app'),
    s('msg', 'Ứng dụng GoldTrade', 'Số dư: 300.000.000đ. Để rút, vui lòng nộp thuế thu nhập 20% (60.000.000đ) trước.',
      ['Không nộp; trình báo công an.', 'Đúng. Thuế thật được trừ vào tiền rút, không nộp trước.'], ['Nộp thuế để rút được tiền về.', 'Sau thuế sẽ là "phí", "phạt"… không bao giờ rút được.', true], ['Vay tiền để nộp.', 'Bạn sẽ mất tiền và mang thêm nợ.', true], 'app'),
  ] },
}
