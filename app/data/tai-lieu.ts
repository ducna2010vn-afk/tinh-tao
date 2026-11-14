// Tài liệu cảnh báo cho nhóm đối chứng (đề cương pha 2): dạng tờ rơi chỉ có chữ, không tương tác.
// Cùng nội dung với trò chơi: sáu nhóm thủ đoạn và cách nhận ra tin nhắn thật, để hai nhóm chỉ khác nhau ở cách học.
// Dài khoảng 2.500 chữ, đọc kỹ mất chừng 15 phút, bằng thời gian can thiệp tối thiểu của nhóm trò chơi.
export type DocSection = { t: string; intro: string; ex?: { from: string; text: string }[]; signs: string[]; do: string[] }

export const DOC_LEAD = 'Mỗi năm, hàng nghìn người ở Việt Nam mất tiền vì tin nhắn, cuộc gọi và đường dẫn giả. Kẻ gian không cần phá mật khẩu của bạn: chúng chỉ cần bạn tự tay chuyển tiền, đọc mã OTP hoặc cài một ứng dụng. Tài liệu này tóm tắt các thủ đoạn hay gặp nhất, kèm ví dụ, dấu hiệu nhận biết và cách xử lý. Hãy đọc chậm, đọc cả phần ví dụ.'

export const DOC_SECTIONS: DocSection[] = [
  {
    t: 'Giả danh cơ quan, tổ chức',
    intro: 'Kẻ gian tự xưng là công an, viện kiểm sát, tòa án, cán bộ thuế, nhân viên ngân hàng, nhà mạng, bưu điện hoặc nhà trường. Chúng dùng giọng nghiêm khắc, đọc đúng họ tên và số căn cước của bạn (thông tin này thường đã bị lộ từ trước) để bạn tin là thật. Mục tiêu cuối cùng luôn là tiền hoặc quyền điều khiển điện thoại của bạn.',
    ex: [
      { from: 'Cuộc gọi từ số lạ', text: '"Tôi là Thượng úy Trần Văn Hùng, Công an quận. Số căn cước của anh có liên quan đến một đường dây rửa tiền. Để chứng minh vô tội, anh phải chuyển toàn bộ số dư vào tài khoản tạm giữ của cơ quan điều tra. Không được nói với ai, nếu không sẽ bị bắt tạm giam."' },
      { from: 'Tin nhắn SMS', text: 'BHXH thong bao: ho so dinh danh cua ban bi loi, tai khoan an sinh se bi khoa trong 24h. Cap nhat tai: vneid-capnhat.top' },
    ],
    signs: [
      'Gọi điện, nhắn Zalo hoặc gọi video để "làm việc", đọc lệnh bắt, gửi ảnh giấy triệu tập qua mạng.',
      'Báo bạn liên quan vụ án, tài khoản bị khóa, hồ sơ có lỗi, có bưu phẩm vi phạm pháp luật.',
      'Yêu cầu chuyển tiền vào "tài khoản tạm giữ", "tài khoản an toàn", hoặc nộp phí để giải quyết hồ sơ.',
      'Bắt cài ứng dụng "Bộ Công an", "Dịch vụ công", "VNeID" từ một đường dẫn gửi kèm, không phải từ kho ứng dụng.',
      'Đe dọa bắt giữ, dặn giữ bí mật, không cho cúp máy, không cho hỏi người nhà.',
    ],
    do: [
      'Cơ quan nhà nước không làm việc qua điện thoại hay Zalo, không bao giờ yêu cầu chuyển tiền vào tài khoản cá nhân. Giấy triệu tập thật được gửi trực tiếp, bạn đến trụ sở làm việc.',
      'Cúp máy. Nếu lo lắng, tự gọi tổng đài chính thức hoặc đến công an phường, xã nơi mình ở để hỏi.',
      'Ứng dụng VNeID và các ứng dụng của cơ quan nhà nước chỉ tải từ CH Play hoặc App Store. Thông báo thật nằm ngay trong ứng dụng, không kèm đường dẫn lạ.',
      'Kể với bố mẹ, thầy cô ngay cả khi bị dặn giữ bí mật. Lời dặn "không được nói với ai" là dấu hiệu lừa đảo rõ nhất.',
    ],
  },
  {
    t: 'Hứa lợi nhuận, quà tặng, việc làm',
    intro: 'Thủ đoạn này đánh vào mong muốn kiếm tiền nhanh. Kẻ gian mời làm "cộng tác viên online", "chốt đơn", "thả tim video nhận tiền", đầu tư tiền ảo lãi cao, hoặc báo bạn trúng thưởng. Lúc đầu chúng thường trả cho bạn một khoản nhỏ để tạo lòng tin, sau đó đòi nạp số tiền lớn hơn rồi chiếm luôn.',
    ex: [
      { from: 'Tin nhắn Zalo từ người lạ', text: '"Chào bạn, bên mình tuyển CTV làm nhiệm vụ trên điện thoại, mỗi nhiệm vụ 50.000đ, làm 30 phút/ngày. Bạn chỉ cần nạp trước 300.000đ để kích hoạt tài khoản, hoàn lại ngay kèm hoa hồng 30%."' },
      { from: 'Tin nhắn SMS', text: 'Chuc mung so thue bao cua ban da trung thuong iPhone 17 tu chuong trinh tri an khach hang. Vui long nop phi van chuyen 250.000d va nhan qua tai nhanqua-vip.top' },
      { from: 'Người bán trên mạng xã hội', text: '"Hàng xách tay giá chỉ bằng nửa ngoài cửa hàng, số lượng có hạn. Bạn chuyển khoản cọc 50% để giữ hàng, mai bên mình gửi luôn."' },
    ],
    signs: [
      'Việc nhẹ lương cao, không cần kinh nghiệm, không gặp mặt, không có hợp đồng.',
      'Phải nạp tiền, đóng phí, mua hàng trước thì mới nhận được việc hoặc nhận thưởng.',
      'Được rút lãi nhỏ vài lần đầu, sau đó bị yêu cầu nạp thêm để "mở khóa", "nâng cấp", "hoàn thành chuỗi nhiệm vụ".',
      'Trúng thưởng một chương trình mà mình chưa từng tham gia.',
      'Hàng giá rẻ bất thường, người bán giục chuyển khoản cọc, không cho nhận hàng rồi mới trả tiền.',
    ],
    do: [
      'Nhớ một quy tắc: công việc thật trả lương cho bạn, không bao giờ bắt bạn trả tiền trước. Giải thưởng thật không bắt nộp phí qua chuyển khoản.',
      'Không có khoản đầu tư nào lãi cao mà không rủi ro. Thấy hứa lãi vài phần trăm mỗi ngày là lừa.',
      'Mua hàng trên mạng nên chọn sàn thương mại điện tử có chính sách hoàn tiền và thanh toán khi nhận hàng.',
      'Đã lỡ nạp tiền thì dừng lại, không nạp thêm để "rút lại tiền cũ". Báo ngay cho người lớn và công an.',
    ],
  },
  {
    t: 'Đánh vào tình cảm, lòng tin',
    intro: 'Kẻ gian chiếm tài khoản Facebook, Zalo của người quen rồi nhắn tin vay tiền bạn bè trong danh sách. Có kẻ dùng ảnh, giọng nói, thậm chí video giả bằng trí tuệ nhân tạo (deepfake) để giống người thân. Có kẻ làm quen, nói chuyện tình cảm nhiều tuần rồi mới nhắc đến tiền. Có kẻ gọi báo người nhà bị tai nạn, cần tiền cấp cứu gấp.',
    ex: [
      { from: 'Tin nhắn Messenger từ tài khoản của bạn thân', text: '"Ê mày, tao đang kẹt, chuyển giúp tao 2 triệu vào số này nhé, tối tao trả. Đang bận không nghe máy được."' },
      { from: 'Cuộc gọi từ số lạ', text: '"Có phải người nhà của em Minh không? Em Minh bị tai nạn ở trường, đang cấp cứu, cần đóng ngay 20 triệu viện phí để mổ. Chị chuyển vào tài khoản của bác sĩ trực nhé."' },
    ],
    signs: [
      'Người quen nhắn vay tiền gấp nhưng lại né gọi điện, hoặc gọi video rất ngắn, hình mờ, giật, rồi tắt.',
      'Số tài khoản nhận tiền mang tên người khác, không phải tên người đang nhắn.',
      'Cách xưng hô, cách viết khác thường ngày.',
      'Người quen trên mạng chưa từng gặp ngoài đời, nói chuyện tình cảm rồi xin tiền, nhờ nhận hộ quà, hoặc rủ đầu tư.',
      'Báo người thân gặp nạn, yêu cầu chuyển tiền ngay, không cho thời gian kiểm tra.',
    ],
    do: [
      'Luôn gọi lại cho người thân bằng số điện thoại mình đã lưu từ trước (không gọi vào số vừa nhắn tới) để hỏi trực tiếp.',
      'Đặt câu hỏi chỉ người thật mới biết, ví dụ một kỷ niệm chung.',
      'Bệnh viện không yêu cầu chuyển khoản viện phí cho "bác sĩ" qua điện thoại. Gọi cho người nhà khác hoặc nhà trường để xác minh.',
      'Không gửi ảnh, video riêng tư cho người quen qua mạng. Nếu bị đe dọa tung ảnh, không chuyển tiền, báo ngay cho bố mẹ và công an.',
    ],
  },
  {
    t: 'Đòi mã OTP, mật khẩu, giấy tờ',
    intro: 'Mã OTP là mật khẩu dùng một lần mà ngân hàng hoặc ứng dụng gửi về điện thoại của bạn. Ai có mã OTP thì có thể chuyển tiền, đổi mật khẩu, chiếm tài khoản của bạn. Vì vậy kẻ gian tìm mọi cách để bạn đọc mã cho chúng: giả nhân viên ngân hàng, giả bạn bè "gửi nhầm mã", giả nhà mạng hỗ trợ nâng cấp SIM.',
    ex: [
      { from: 'Tin nhắn Zalo từ tài khoản bạn cùng lớp', text: '"Bạn ơi mình lỡ đăng ký nhầm số điện thoại của bạn, có mã 6 số vừa gửi tới máy bạn, đọc giúp mình với, cảm ơn nha."' },
      { from: 'Cuộc gọi tự xưng nhà mạng', text: '"SIM của quý khách sắp bị khóa vì chưa chuẩn hóa thông tin. Quý khách bấm **21* theo số tổng đài em đọc rồi bấm gọi để giữ số."' },
    ],
    signs: [
      'Ai đó xin mã OTP, mật khẩu, mã PIN, dù tự xưng là ngân hàng, nhà mạng hay bạn thân.',
      'Nhờ "đọc giúp" mã vừa gửi tới điện thoại của bạn.',
      'Yêu cầu chụp căn cước hai mặt, chụp ảnh chân dung cầm căn cước, quay video khuôn mặt.',
      'Hướng dẫn bấm một chuỗi ký tự lạ (bắt đầu bằng ** hoặc *#) rồi bấm gọi: đây có thể là lệnh chuyển hướng cuộc gọi sang máy kẻ gian.',
    ],
    do: [
      'Không đưa mã OTP, mật khẩu cho bất kỳ ai. Ngân hàng và nhà mạng thật không bao giờ hỏi mã này.',
      'Đọc kỹ nội dung tin nhắn chứa OTP: nó thường ghi rõ mã dùng để làm gì. Nếu bạn không tự làm thao tác đó, đừng dùng mã.',
      'Không gửi ảnh giấy tờ, ảnh khuôn mặt cho người lạ. Thông tin này có thể bị dùng để mở tài khoản đứng tên bạn.',
      'Bật xác thực hai lớp cho Facebook, Zalo, email để kẻ gian khó chiếm tài khoản hơn.',
    ],
  },
  {
    t: 'Đường dẫn, ứng dụng, chứng từ giả',
    intro: 'Một đường dẫn giả có thể dẫn tới trang web giống hệt trang của ngân hàng, mạng xã hội hay cơ quan nhà nước. Bạn nhập tài khoản, mật khẩu, mã OTP vào đó thì kẻ gian nhận được ngay. Ứng dụng giả (thường là file có đuôi .apk) khi cài vào sẽ xin quyền đọc tin nhắn, điều khiển màn hình, rồi tự chuyển tiền đi. Kẻ gian cũng hay gửi ảnh "bill chuyển khoản" giả để chứng minh đã trả tiền.',
    ex: [
      { from: 'Tin nhắn SMS', text: 'Vietcombank: Tai khoan cua quy khach dang bi tam khoa do dang nhap bat thuong. Vui long xac thuc tai vietcombank-xacthuc.com de mo khoa.' },
      { from: 'Người mua hàng trên mạng', text: '"Mình chuyển khoản rồi nhé, bạn xem ảnh bill đây. Bạn gửi hàng luôn giúp mình, ngân hàng báo tiền về chậm 1–2 tiếng."' },
    ],
    signs: [
      'Tên miền lạ hoặc nhái tên thật: thêm chữ (-xacthuc, -hotro, -khuyenmai), đổi chữ (0 thay cho o), đuôi lạ như .top, .xyz, .click, .app.',
      'Trang web đòi nhập mật khẩu, mã OTP ngay sau khi bạn bấm từ tin nhắn.',
      'Gửi file .apk, yêu cầu bật "Cài ứng dụng không rõ nguồn gốc", bật quyền Trợ năng, hoặc cài ứng dụng điều khiển từ xa.',
      'Ảnh chụp màn hình chuyển khoản trong khi số dư trong ứng dụng ngân hàng của bạn chưa tăng.',
    ],
    do: [
      'Không bấm đường dẫn trong tin nhắn lạ. Muốn vào ngân hàng thì mở ứng dụng ngân hàng đã cài sẵn hoặc tự gõ địa chỉ.',
      'Chỉ cài ứng dụng từ CH Play hoặc App Store, xem kỹ tên nhà phát triển.',
      'Có thể kiểm tra trang web đáng ngờ tại tinnhiemmang.vn hoặc chongluadao.vn.',
      'Chỉ tin số dư trong ứng dụng ngân hàng của chính mình, không tin ảnh bill.',
      'Lỡ cài ứng dụng lạ: tắt mạng (Wi-Fi và dữ liệu di động), gọi ngay số tổng đài in trên thẻ ngân hàng để khóa tài khoản, nhờ người lớn giúp.',
    ],
  },
  {
    t: 'Hối thúc, ép thời gian',
    intro: 'Gần như mọi kịch bản lừa đảo đều có chung một bước: ép bạn quyết định thật nhanh. Khi sợ hãi hoặc vội vàng, con người ít kiểm tra lại thông tin. Kẻ gian biết điều đó nên luôn đặt hạn chót, đe dọa hậu quả, hoặc nói rằng cơ hội sắp hết.',
    ex: [
      { from: 'Tin nhắn SMS', text: 'KHAN: Ho so xet tuyen cua em co sai sot. Neu khong xac nhan truoc 17h hom nay, ho so se bi HUY. Xac nhan tai tuyensinh-xacnhan.top' },
    ],
    signs: [
      'Có hạn chót rất gần: "trong 30 phút", "trước 17h hôm nay", "chỉ còn 3 suất".',
      'Đe dọa: bị khóa tài khoản, bị bắt, mất học bổng, người thân gặp nguy.',
      'Không cho cúp máy, không cho hỏi người khác, bắt giữ bí mật.',
      'Chữ viết hoa, nhiều dấu chấm than, từ "KHẨN", "GẤP".',
    ],
    do: [
      'Càng bị giục, càng phải dừng lại. Không có việc thật nào mất đi chỉ vì bạn dành 10 phút để hỏi người lớn.',
      'Cúp máy, đặt điện thoại xuống, hít thở rồi tự kiểm tra lại bằng kênh chính thức.',
    ],
  },
  {
    t: 'Nhận ra tin nhắn thật',
    intro: 'Không phải tin nhắn nào từ ngân hàng, nhà trường hay cơ quan nhà nước cũng là lừa đảo. Nghi ngờ mọi thứ cũng có hại: bạn có thể bỏ lỡ thông báo quan trọng, hoặc làm người thân lo lắng. Mục tiêu là phân biệt đúng, không phải sợ hết tất cả.',
    ex: [
      { from: 'Nhóm Zalo của lớp, do cô thủ thư nhắn', text: 'Các em mượn sách từ đầu tháng nhớ mang trả tại quầy thư viện trước thứ Sáu tuần này. Em nào cần mượn thêm thì gặp cô trực tiếp ở thư viện.' },
      { from: 'Tin nhắn từ tên hiển thị của nhà mạng', text: 'Gói cước tháng của quý khách đã được gia hạn thành công, cước đã trừ vào tài khoản chính. Chi tiết xem trong ứng dụng của nhà mạng hoặc gọi tổng đài miễn phí in trên vỏ SIM.' },
    ],
    signs: [
      'Tin thật thường chỉ thông báo, không đòi tiền, không xin mã OTP hay mật khẩu.',
      'Nằm trong ứng dụng chính thức, hoặc đến từ đầu số, tài khoản, nhóm mà bạn đã biết từ lâu.',
      'Không kèm đường dẫn lạ; nếu có thì là tên miền chính thức (ví dụ đuôi .gov.vn của cơ quan nhà nước).',
      'Hướng dẫn bạn tự đến trụ sở, tự mở ứng dụng, hoặc gọi số tổng đài chính thức.',
      'Tin biến động số dư thật khớp với giao dịch bạn vừa làm, và số dư trong ứng dụng cũng thay đổi đúng như vậy.',
    ],
    do: [
      'Với tin thật, bạn cứ làm theo hướng dẫn qua kênh chính thức.',
      'Còn phân vân thì kiểm tra lại bằng kênh khác: mở ứng dụng, gọi tổng đài in trên thẻ, hỏi thầy cô hoặc bố mẹ.',
    ],
  },
]

export const DOC_RULES = [
  'Dừng lại: không chuyển tiền, không đọc mã, không bấm đường dẫn ngay khi nhận được yêu cầu.',
  'Kiểm tra: gọi lại bằng số đã lưu hoặc số chính thức, mở ứng dụng chính thức, hỏi người lớn.',
  'Báo cáo: chặn và báo cáo tài khoản lừa đảo trên mạng xã hội; báo tin nhắn rác về tổng đài 5656; báo trang web giả tại chongluadao.vn.',
]

export const DOC_HOTLINE = 'Lỡ bị lừa: gọi ngay số tổng đài in trên thẻ ngân hàng để khóa tài khoản, báo Công an nơi gần nhất hoặc gọi 113. Trẻ em cần giúp đỡ gọi Tổng đài 111 (miễn phí).'
