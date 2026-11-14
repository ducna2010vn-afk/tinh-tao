import { BANKS, SHOP, tld, fakeDomain } from './links.js'
/* =========================================================================
 * NỘI DUNG KỊCH BẢN – "khuôn" sinh tình huống ngẫu nhiên
 * Mọi tên ngân hàng, cửa hàng, tên miền, số điện thoại, số tài khoản đều là
 * HƯ CẤU (số điện thoại bị che giữa). Thủ đoạn và quy định dựa trên Cẩm nang
 * của Cục ATTT (2023), cảnh báo của Bộ Công an và báo chí 2023–2026.
 * Các chi tiết quy định (vd. bỏ công an cấp huyện, xác thực sinh trắc học)
 * cần kiểm tra lại trước khi phát hành chính thức.
 *
 * Mỗi khuôn tin nhắn (kind "msg") sinh ra:
 *   { ch, sender, senderDecoy?, ctx?, parts[], explain, loss, facts[] }
 *   parts: chuỗi thường | {cue, why} (chi tiết đáng ngờ) | {decoy, why} (chi tiết gây nhiễu)
 * Mỗi khuôn cuộc gọi (kind "call") sinh ra:
 *   { caller:{name,num}, steps:[{say, choices:[{t, good, to?, loss?, fatal?, trust?, fb}]}], explain, facts }
 * ========================================================================= */

  const ELDERS = [
    { n: "Bình", g: "ông" }, { n: "Hoa", g: "bà" }, { n: "Tâm", g: "ông" },
    { n: "Lan", g: "bà" }, { n: "Sơn", g: "ông" }, { n: "Mai", g: "bà" },
  ];
  const KIDS = ["Nam", "Minh", "Hà", "Linh", "Tuấn", "Ngọc", "Huy", "Trang"];
  const WARDS = ["phường Hòa Bình", "phường Thành Công", "xã Tân Lập", "phường Đông Hải", "xã An Phú", "phường Quang Trung"];
  const SURN = ["NGUYEN", "TRAN", "LE", "PHAM", "HOANG", "VU", "DO", "BUI"];
  const MID = ["VAN", "THI", "DUC", "MINH", "THANH", "NGOC"];
  const GIVEN = ["TUAN", "HUNG", "LINH", "HAI", "DUNG", "PHUONG", "QUAN", "THAO"];
  const PREFIX = ["86", "96", "97", "98", "32", "33", "34", "35", "37", "38", "39", "70", "77", "78", "81", "83", "85", "88", "91", "94"];

  const money = (n) => n.toLocaleString("vi-VN") + "đ";
  const phone = (R) => `0${R.pick(PREFIX)}${R.int(0, 9)} ••• ${R.int(100, 999)}`;
  const acct = (R) => String(R.int(1000, 9999)) + String(R.int(100000, 999999)) + String(R.int(10, 99));
  const person = (R) => `${R.pick(SURN)} ${R.pick(MID)} ${R.pick(GIVEN)}`;

  const domainWhy = (b) => `Không phải tên miền chính thức (${b.domain}). Đọc phần trước dấu "/" từ PHẢI sang TRÁI: tên miền thật là phần cuối cùng.`;

  /* ----------------------------- TIN NHẮN ------------------------------ */
  const MSG = [
    /* ===== Ngân hàng ===== */
    {
      id: "bank_lock", cat: "Giả mạo ngân hàng", scam: true, w: 3, diff: 1,
      gen(R) {
        const b = R.pick(BANKS), fd = fakeDomain(R, b), h = R.pick(["24h", "2 giờ", "17h hôm nay"]);
        const reason = R.pick(["chua cap nhat sinh trac hoc", "thong tin CCCD het han", "phat hien dang nhap bat thuong"]);
        return {
          ch: "sms", sender: b.sms,
          senderDecoy: "Tên hiển thị đúng tên ngân hàng không chứng minh tin là thật: kẻ gian dùng trạm phát sóng giả để gửi tin mang tên ngân hàng, nằm chung luồng với tin thật.",
          parts: ["Tai khoan cua quy khach ", { cue: `se bi tam khoa sau ${h}`, why: "Đe dọa và ép thời gian." }, ` do ${reason}. `,
            { cue: "Vui long cap nhat ngay", why: "Giục làm ngay, không cho thời gian suy nghĩ." }, " tai: ", { cue: fd, why: domainWhy(b) }],
          explain: `Ngân hàng không gửi đường link yêu cầu cập nhật thông tin. Muốn kiểm tra, hãy tự mở ứng dụng ${b.sms} hoặc gọi số tổng đài in sau thẻ.`,
          loss: R.pick([12, 18, 25]) * 1e6,
          facts: [
            { tool: "Tra tên miền", q: fd, a: `⚠️ Không phải tên miền của ${b.name}. Trang chính thức: ${b.domain}`, bad: true },
            { tool: "Hỏi tổng đài (số in sau thẻ)", q: b.sms, a: "Ngân hàng không gửi link yêu cầu cập nhật qua tin nhắn.", bad: true },
          ],
        };
      },
    },
    {
      id: "bank_otp_own", cat: "Giả mạo ngân hàng", scam: false, w: 2, diff: 2,
      gen(R) {
        const b = R.pick(BANKS), amt = R.pick([500, 1200, 2000, 3500]) * 1000, otp = R.int(100000, 999999);
        return {
          ch: "sms", sender: b.sms,
          ctx: `Bạn vừa tự bấm chuyển ${money(amt)} trên ứng dụng ${b.sms} để trả tiền điện.`,
          parts: [`Ma OTP cua quy khach la ${otp}, dung de xac thuc giao dich ${amt.toLocaleString("vi-VN")} VND. KHONG chia se ma nay cho bat ky ai, ke ca nhan vien ngan hang.`],
          explain: "Đây là OTP cho giao dịch chính bạn vừa làm, tin không có link và nhắc không chia sẻ mã. Hãy tự nhập OTP vào ứng dụng, không đọc cho ai.",
          loss: 0,
          facts: [{ tool: "Đối chiếu giao dịch", q: money(amt), a: "✅ Khớp với giao dịch bạn vừa thực hiện trên app.", bad: false }],
        };
      },
    },
    {
      id: "bank_balance", cat: "Giả mạo ngân hàng", scam: false, w: 1, diff: 1,
      gen(R) {
        const b = R.pick(BANKS), amt = R.pick([186, 245, 320, 1250]) * 1000;
        return {
          ch: "sms", sender: b.sms, ctx: `Bạn vừa thanh toán ${money(amt)} ở siêu thị bằng thẻ.`,
          parts: [`TK ...${R.int(1000, 9999)} -${amt.toLocaleString("vi-VN")}VND luc ${R.int(8, 20)}:${String(R.int(10, 59))}. ND: THANH TOAN THE TAI SIEU THI. SD: ${(R.int(3, 40) * 1e6 + R.int(1, 999) * 1000).toLocaleString("vi-VN")}VND`],
          explain: "Thông báo biến động số dư bình thường: khớp với giao dịch bạn vừa làm, không có link, không yêu cầu gì.",
          loss: 0, facts: [{ tool: "Đối chiếu giao dịch", q: money(amt), a: "✅ Khớp với lần thanh toán ở siêu thị.", bad: false }],
        };
      },
    },
    {
      id: "bank_fraud_alert", cat: "Giả mạo ngân hàng", scam: false, w: 1, diff: 3,
      gen(R) {
        const b = R.pick(BANKS), amt = R.pick([2450, 3890, 5200]) * 1000;
        return {
          ch: "sms", sender: b.sms,
          parts: [`The ...${R.int(1000, 9999)} vua giao dich ${amt.toLocaleString("vi-VN")}VND tai ONLINE STORE. Neu khong phai quy khach thuc hien, vui long goi so tong dai IN SAU THE de khoa the. ${b.sms} khong bao gio yeu cau cung cap OTP.`],
          explain: "Tin cảnh báo thật: không có link, hướng dẫn gọi số in sau thẻ (số bạn tự có), nhắc không cung cấp OTP. Kẻ gian thường kèm link hoặc tự đưa số điện thoại lạ.",
          loss: 0, facts: [{ tool: "Hỏi tổng đài (số in sau thẻ)", q: b.sms, a: "✅ Tổng đài xác nhận có giao dịch lạ, đã khóa thẻ giúp bạn.", bad: false }],
        };
      },
    },
    /* ===== Công an, VNeID ===== */
    {
      id: "vneid_apk", cat: "Giả danh cơ quan nhà nước", scam: true, w: 3, diff: 2,
      gen(R) {
        const e = R.pick(ELDERS), w = R.pick(WARDS), quan = R.chance(0.5);
        const fd = `vneid-${R.pick(["capnhat", "dinhdanh", "hotro"])}.${tld(R)}/app.apk`;
        const unit = quan ? { cue: `Công an quận ${R.pick(["Đông Hải", "Tân Lập", "An Phú"])}`, why: "Công an cấp huyện (quận/huyện) đã bỏ từ 2025 – xưng như vậy là dấu hiệu giả. (Kiểm tra lại quy định khi phát hành.)" }
          : { decoy: `Công an ${w}`, why: "Đúng tên xã/phường không chứng minh gì: kẻ gian dễ dàng biết thông tin này." };
        return {
          ch: "zalo", sender: `Cán bộ ${R.pick(["Hùng", "Dũng", "Quân"])} – Công an`,
          senderDecoy: "Ảnh đại diện mặc sắc phục và tên 'Công an' trên Zalo ai cũng tự đặt được.",
          parts: [unit, ` thông báo: do sắp xếp đơn vị hành chính, ${e.g} cần cập nhật định danh điện tử `,
            { cue: "trước 17h hôm nay, nếu không tài khoản VNeID sẽ bị khóa", why: "Ép thời gian và đe dọa." },
            ". Tải ứng dụng cập nhật tại: ", { cue: fd, why: "File .apk tải qua link: ứng dụng ngoài CH Play/App Store. VNeID chỉ tải từ kho ứng dụng chính thức." }],
          explain: "Cơ quan nhà nước không nhắn Zalo cá nhân bắt cài ứng dụng qua link. Ứng dụng giả thường xin quyền Trợ năng để đọc OTP và tự chuyển tiền. Muốn cập nhật, đến trực tiếp công an xã/phường.",
          loss: R.pick([40, 80, 150]) * 1e6,
          facts: [
            { tool: "Tra tên miền", q: fd, a: "⚠️ Không phải kênh chính thức. VNeID chỉ có trên CH Play/App Store.", bad: true },
            { tool: "Gọi công an xã/phường (số niêm yết)", q: w, a: "Công an phường không yêu cầu cài ứng dụng qua link Zalo.", bad: true },
          ],
        };
      },
    },
    {
      id: "vneid_official", cat: "Giả danh cơ quan nhà nước", scam: false, w: 2, diff: 2,
      gen(R) {
        return {
          ch: "app", sender: "VNeID",
          parts: [`Thông báo: Hồ sơ của công dân đã được cập nhật địa chỉ theo đơn vị hành chính mới (${R.pick(WARDS)}). Công dân có thể kiểm tra trong mục Thông tin cá nhân. Mọi thắc mắc vui lòng liên hệ Công an xã/phường nơi cư trú.`],
          explain: "Thông báo nằm TRONG ứng dụng VNeID chính thức, không có link, không đòi tiền hay cài thêm gì, hướng dẫn liên hệ trực tiếp công an xã/phường.",
          loss: 0, facts: [{ tool: "Kiểm tra nguồn", q: "VNeID", a: "✅ Thông báo hiển thị trong ứng dụng chính thức đã cài từ kho ứng dụng.", bad: false }],
        };
      },
    },
    /* ===== Mua bán, shipper ===== */
    {
      id: "shipper_fake", cat: "Mua bán trực tuyến", scam: true, w: 3, diff: 2,
      gen(R) {
        const amt = R.pick([185, 250, 350, 420]) * 1000, nm = person(R);
        return {
          ch: "zalo", sender: `Shipper ${R.pick(["Tuấn", "Hải", "Long"])} ${SHOP.ship}`,
          ctx: `Trong ứng dụng ${SHOP.app} của bạn KHÔNG có đơn hàng nào đang giao.`,
          parts: [`Chị ơi em giao đơn ${money(amt)}, em gửi bảo vệ rồi nhé. `,
            { cue: `Chị chuyển khoản giúp em vào STK ${acct(R)} – ${nm}`, why: "Đòi chuyển tiền cho một đơn hàng không có trong ứng dụng." },
            ". Nếu ", { cue: "chuyển nhầm thì chị quét mã QR em gửi để được hoàn tiền", why: "Quét QR trong app ngân hàng là tạo lệnh CHUYỂN TIỀN ĐI, không phải nhận tiền." }, " ạ."],
          explain: "Dấu hiệu then chốt: không có đơn trong ứng dụng mua sắm. Muốn nhận tiền thì chỉ cần đưa số tài khoản – không bao giờ phải quét QR hay nhập OTP.",
          loss: R.pick([5, 30, 90]) * 1e6,
          facts: [
            { tool: "Kiểm tra đơn trong app", q: SHOP.app, a: "⚠️ Không có đơn hàng nào đang giao.", bad: true },
            { tool: "Tra số tài khoản", q: nm, a: "⚠️ Có nhiều lượt cảnh báo lừa đảo (dữ liệu mô phỏng).", bad: true },
          ],
        };
      },
    },
    {
      id: "shipper_cod_real", cat: "Mua bán trực tuyến", scam: false, w: 2, diff: 3,
      gen(R) {
        const amt = R.pick([185, 250, 350, 420]) * 1000, code = `#SV${R.int(10000, 99999)}`, sh = R.pick(["Tuấn", "Hải", "Long"]);
        return {
          ch: "zalo", sender: `Shipper ${sh} ${SHOP.ship}`,
          ctx: `Ứng dụng ${SHOP.app}: đơn ${code} đang giao, thanh toán khi nhận hàng ${money(amt)}, shipper ${sh}.`,
          parts: [`Chị ơi em giao đơn ${SHOP.app} ${code}, ${money(amt)}. Chị vắng nhà nên em gửi bảo vệ, chị kiểm tra hàng rồi chuyển khoản giúp em nhé, em cảm ơn.`],
          explain: "Shipper giao hàng thu tiền (COD) nhận chuyển khoản khi khách vắng nhà là chuyện thường. Ở đây mã đơn, số tiền, tên shipper KHỚP với ứng dụng và bạn được kiểm tra hàng trước.",
          loss: 0, facts: [{ tool: "Kiểm tra đơn trong app", q: code, a: `✅ Đơn có thật, đang giao, COD ${money(amt)}, shipper ${sh}.`, bad: false }],
        };
      },
    },
    /* ===== Trúng thưởng ===== */
    {
      id: "prize_tv", cat: "Trúng thưởng, quà tặng", scam: true, w: 2, diff: 1,
      gen(R) {
        const e = R.pick(ELDERS), gift = R.pick(["tủ lạnh Inverter", "tivi 55 inch", "xe máy tay ga"]), fee = R.pick([900, 1500, 2900]) * 1000;
        return {
          ch: "sms", sender: R.pick(["DAI-TRUYEN-HINH", "QUA-TANG-TRI-AN"]),
          parts: [{ cue: `Chuc mung quy khach da trung thuong 01 ${gift}`, why: "Bạn không tham gia chương trình nào mà vẫn 'trúng'." },
            ` trong chuong trinh tri an. `, { cue: `De nhan qua, quy khach vui long mua 01 hop san pham gia ${fee.toLocaleString("vi-VN")}d`, why: "Phải trả tiền mới được nhận quà." },
            `. `, { cue: "Han chot hom nay", why: "Ép thời gian." }, "."],
          explain: "Không ai trúng thưởng khi không tham gia, và giải thưởng thật không bắt mua hàng hay nộp phí. Đơn đầu tiên chỉ là mở đầu: có người bị gọi giục mua tới 28 đơn.",
          loss: R.pick([3, 20, 60]) * 1e6,
          facts: [{ tool: "Tra số/brandname", q: "DAI-TRUYEN-HINH", a: "⚠️ Không phải số chính thức của đài.", bad: true }],
        };
      },
    },
    {
      id: "promo_real", cat: "Trúng thưởng, quà tặng", scam: false, w: 1, diff: 2,
      gen(R) {
        const b = R.pick(BANKS);
        return {
          ch: "app", sender: `Ứng dụng ${b.sms} (mục Ưu đãi)`,
          parts: [`Ưu đãi tháng này: hoàn ${R.pick([3, 5, 10])}% tối đa ${R.pick([50, 100])}.000đ khi thanh toán bằng mã QR tại siêu thị. Ưu đãi áp dụng tự động, không cần đăng ký, không cần cung cấp thông tin.`],
          explain: "Ưu đãi nằm trong ứng dụng chính thức, áp dụng tự động, không đòi thông tin hay phí. Đó là khác biệt với 'trúng thưởng' qua tin nhắn lạ.",
          loss: 0, facts: [{ tool: "Kiểm tra nguồn", q: b.sms, a: "✅ Hiển thị trong ứng dụng ngân hàng chính thức.", bad: false }],
        };
      },
    },
    /* ===== Việc làm, đầu tư ===== */
    {
      id: "job_task", cat: "Tuyển dụng, việc làm", scam: true, w: 2, diff: 1,
      gen(R) {
        const pay = R.pick([50, 80, 120]);
        return {
          ch: "zalo", sender: R.pick(["Tuyển CTV Online", "HR Tuyển Dụng 24/7"]),
          parts: [{ cue: `Tuyển CTV làm tại nhà, chỉ cần like video, ${pay}.000đ/nhiệm vụ, không cần kinh nghiệm`, why: "Việc quá dễ mà thu nhập quá cao – mồi nhử điển hình." },
            ". ", { cue: "Nhắn Telegram để nhận việc", why: "Kéo sang kênh kín, khó truy vết." }, ". ",
            { cue: "Nhiệm vụ VIP hoa hồng 30% chỉ cần nạp trước 500k", why: "Bắt người làm nộp tiền trước – việc thật không bao giờ như vậy." }, "."],
          explain: "Kịch bản 'làm nhiệm vụ': trả thưởng thật vài lần nhỏ để tạo lòng tin, rồi bắt nạp tiền lớn và báo 'thao tác sai' để không cho rút.",
          loss: R.pick([2, 15, 45]) * 1e6, facts: [{ tool: "Tra doanh nghiệp", q: "Tuyển CTV Online", a: "⚠️ Không có thông tin doanh nghiệp, không hợp đồng.", bad: true }],
        };
      },
    },
    {
      id: "invest_stock", cat: "Đầu tư, làm giàu nhanh", scam: true, w: 2, diff: 2,
      gen(R) {
        const pct = R.pick([300, 500, 777]);
        return {
          ch: "zalo", sender: "Trợ lý Chuyên gia",
          parts: ["Mã cổ phiếu ", { cue: `"nội bộ" dự kiến lãi ${pct}% trong 2 tuần`, why: "Hứa lợi nhuận phi thực tế, thông tin 'nội bộ' chỉ nhóm biết." },
            ". Cả nhóm đã có lãi. ", { cue: `Tải ứng dụng giao dịch riêng tại link: ${R.pick(["vn-invest", "ajb-pro", "stockvip"])}.${tld(R)}`, why: "Ứng dụng tải qua link riêng, không phải công ty chứng khoán được cấp phép." }, "."],
          explain: "Ứng dụng giả hiển thị số dư tăng vọt nhưng không rút được; khi rút bị đòi 'phí thuế'. Một phụ nữ ở Hà Nội mất 4 tỷ theo đúng kịch bản này.",
          loss: R.pick([50, 120, 300]) * 1e6, facts: [{ tool: "Tra công ty chứng khoán", q: "ứng dụng", a: "⚠️ Không thuộc công ty chứng khoán được cấp phép.", bad: true }],
        };
      },
    },
    /* ===== Người thân, nhà trường ===== */
    {
      id: "relative_borrow", cat: "Giả danh người thân", scam: true, w: 3, diff: 2,
      gen(R) {
        const k = R.pick(KIDS), amt = R.pick([10, 15, 20, 30]) * 1e6, nm = person(R);
        return {
          ch: "zalo", sender: `${k} (cháu)`,
          senderDecoy: "Tên và ảnh giống cháu không chứng minh gì: tài khoản có thể bị chiếm hoặc là tài khoản giả.",
          parts: [`Bà ơi cháu cần gấp ${money(amt)} đóng viện phí cho bạn, `,
            { cue: `bà chuyển vào STK ${acct(R)} – ${nm}`, why: "Tài khoản nhận tiền mang tên người lạ." }, " giúp cháu, ",
            { cue: "đừng nói với bố mẹ cháu nhé", why: "Dặn giữ bí mật để cô lập người nghe." }, ". ",
            { cue: "Cháu đang không nghe máy được", why: "Tránh gọi điện – vì gọi là lộ." }, "."],
          explain: "Chắc nhất là liên lạc qua một kênh khác đã có từ trước: gọi số điện thoại đã lưu của cháu, hoặc hỏi bố mẹ cháu. Gọi video lại chính tài khoản đó vẫn có thể gặp deepfake.",
          loss: amt, facts: [
            { tool: "Gọi số đã lưu của cháu", q: k, a: `⚠️ ${k} bắt máy: "Cháu có nhắn gì đâu! Zalo cháu bị hack rồi."`, bad: true },
            { tool: "Tra số tài khoản", q: nm, a: "⚠️ Tên chủ tài khoản không phải người nhà.", bad: true },
          ],
        };
      },
    },
    {
      id: "relative_real", cat: "Giả danh người thân", scam: false, w: 1, diff: 2,
      gen(R) {
        const k = R.pick(KIDS);
        return {
          ch: "zalo", sender: `${k} (cháu)`, ctx: `Sáng nay ${k} đã gọi điện cho bà, nói chiều sẽ ghé biếu bà ít quà.`,
          parts: [`Bà ơi chiều nay khoảng 5h cháu qua nhà bà nhé, cháu mang cho bà ít hoa quả. Bà có cần cháu mua gì thêm không ạ?`],
          explain: "Tin nhắn bình thường, khớp với cuộc gọi trước đó, không đòi tiền, không có link. Không phải tin nào từ người thân cũng đáng ngờ.",
          loss: 0, facts: [{ tool: "Gọi số đã lưu của cháu", q: k, a: `✅ ${k}: "Vâng, chiều cháu qua bà ạ."`, bad: false }],
        };
      },
    },
    {
      id: "school_fee_fake", cat: "Giả danh nhà trường", scam: true, w: 2, diff: 2,
      gen(R) {
        const amt = R.pick([850, 1250, 1600]) * 1000, nm = person(R);
        return {
          ch: "zalo", sender: `Cô ${R.pick(["Hương", "Thủy", "Nga"])} – GVCN (nhóm lớp)`,
          senderDecoy: "Ảnh và tên giống cô chủ nhiệm có thể bị sao chép; kẻ gian lập nhóm chat giả hoặc trà trộn vào nhóm lớp.",
          parts: [`Kính gửi phụ huynh: đóng ${money(amt)} tiền bảo hiểm và đồng phục `,
            { cue: "trước 20h hôm nay", why: "Hạn gấp trong ngày." }, " vào ",
            { cue: `STK cá nhân ${acct(R)} – ${nm}`, why: "Tài khoản cá nhân, không phải tài khoản đứng tên trường." }, " hoặc quét mã QR đính kèm."],
          explain: "Đối chiếu với thông báo chính thức của trường (giấy, sổ liên lạc điện tử) và gọi cho giáo viên qua số đã có từ trước.",
          loss: amt, facts: [{ tool: "Gọi giáo viên (số đã lưu)", q: "GVCN", a: "⚠️ Cô giáo: 'Trường chưa thu khoản nào qua nhóm Zalo.'", bad: true }],
        };
      },
    },
    {
      id: "school_fee_real", cat: "Giả danh nhà trường", scam: false, w: 1, diff: 3,
      gen(R) {
        const amt = R.pick([850, 1250]) * 1000;
        return {
          ch: "app", sender: "Sổ liên lạc điện tử của trường",
          ctx: "Tuần trước, ở buổi họp phụ huynh, cô chủ nhiệm đã phát thông báo giấy về khoản này.",
          parts: [`Thông báo thu bảo hiểm y tế học sinh: ${money(amt)}. Nộp vào tài khoản đứng tên TRƯỜNG THCS ${R.pick(["HÒA BÌNH", "TÂN LẬP", "AN PHÚ"])} tại kho bạc/ngân hàng như thông báo giấy đã phát. Hạn nộp: hết tháng.`],
          explain: "Thông báo qua kênh chính thức, khớp với thông báo giấy, tài khoản đứng tên trường, hạn hợp lý.",
          loss: 0, facts: [{ tool: "Đối chiếu thông báo giấy", q: "BHYT", a: "✅ Khớp số tiền và tài khoản đứng tên trường.", bad: false }],
        };
      },
    },
    /* ===== Khác ===== */
    {
      id: "sim_lock", cat: "Giả danh cơ quan nhà nước", scam: true, w: 1, diff: 2,
      gen(R) {
        return {
          ch: "sms", sender: R.pick(["Nha mang", "THONG-BAO"]),
          parts: [{ cue: "Thue bao cua quy khach se bi khoa 2 chieu sau 2 gio", why: "Đe dọa, ép thời gian." },
            " do sai thong tin chuan hoa. De giu so, ", { cue: `bam **21*${R.int(10, 99)}${R.int(1000000, 9999999)}# roi bam goi`, why: "Cú pháp này CHUYỂN HƯỚNG cuộc gọi sang số của kẻ gian – chúng sẽ nhận OTP qua cuộc gọi." }, "."],
          explain: "Kẻ gian dụ bạn bấm cú pháp chuyển hướng cuộc gọi, rồi nhận OTP gửi bằng cuộc gọi để chiếm ví điện tử, tài khoản mạng xã hội. Muốn hỏi, gọi tổng đài nhà mạng hoặc ra cửa hàng.",
          loss: R.pick([5, 20]) * 1e6, facts: [{ tool: "Hỏi tổng đài nhà mạng", q: "khóa SIM", a: "⚠️ Nhà mạng không yêu cầu bấm cú pháp **21*.", bad: true }],
        };
      },
    },
    {
      id: "wrong_transfer", cat: "Lừa đảo lần hai", scam: true, w: 1, diff: 3,
      gen(R) {
        const amt = R.pick([3, 5, 8]) * 1e6;
        return {
          ch: "zalo", sender: "Số lạ", ctx: `Tài khoản của bạn vừa nhận ${money(amt)} từ một người lạ.`,
          parts: [`Anh ơi em chuyển nhầm ${money(amt)}, `, { cue: "anh bấm link này để hoàn tiền giúp em", why: "Link 'hoàn tiền' dẫn tới trang giả hoặc cài ứng dụng độc." },
            `: hoantien-${R.pick(["nhanh", "247"])}.${tld(R)}. `, { cue: "Nếu không em báo công an", why: "Đe dọa để ép làm theo." }, "."],
          explain: "Không tiêu số tiền lạ, không bấm link. Đến ngân hàng để hoàn trả đúng thủ tục. Kẻ gian có thể giả 'chuyển nhầm' rồi đòi trả cả gốc lẫn lãi cao.",
          loss: R.pick([10, 25]) * 1e6, facts: [{ tool: "Hỏi ngân hàng", q: "hoàn tiền", a: "Ngân hàng: hoàn trả phải làm tại quầy, không qua link.", bad: true }],
        };
      },
    },
    /* ===== Email ===== */
    {
      id: "email_delivery_fake", cat: "Mua bán trực tuyến", scam: true, w: 2, diff: 2,
      gen(R) {
        const code = `#SV${R.int(10000, 99999)}`, fee = R.pick([15, 19, 25]) * 1000;
        return {
          ch: "email", sender: SHOP.app, subject: `Đơn hàng ${code} giao không thành công`,
          from: `cskh@${R.pick(["shopvui-giaohang", "shopvui-hotro", "giaohang-shopvui"])}.${tld(R)}`,
          fromWhy: `Địa chỉ gửi không phải tên miền chính thức ${SHOP.domain}.`,
          senderDecoy: "Tên hiển thị ai cũng đặt được; hãy xem địa chỉ email thật bên dưới.",
          parts: [`Đơn hàng ${code} không thể giao do địa chỉ chưa đầy đủ. `, { cue: `Vui lòng xác nhận địa chỉ và thanh toán phí giao lại ${money(fee)}`, why: "Đòi trả phí qua link trong thư." },
            " ", { cue: "trong 12 giờ", why: "Ép thời gian." }, ". Quá hạn, đơn hàng sẽ tự động bị hủy."],
          cta: "XÁC NHẬN ĐỊA CHỈ", ctaWhy: "Nút dẫn tới trang giả để lấy thông tin thẻ.",
          explain: "Địa chỉ gửi giả và đòi phí qua link. Kiểm tra đơn ngay trong ứng dụng mua sắm.",
          loss: R.pick([3, 8]) * 1e6,
        };
      },
    },
    {
      id: "email_order_real", cat: "Mua bán trực tuyến", scam: false, w: 1, diff: 2,
      gen(R) {
        const code = `#SV${R.int(10000, 99999)}`, amt = R.pick([185, 289, 420]) * 1000;
        return {
          ch: "email", sender: SHOP.app, subject: `Xác nhận đơn hàng ${code}`, from: `no-reply@${SHOP.domain}`,
          ctx: `Bạn vừa đặt một đơn ${money(amt)} trong ứng dụng ${SHOP.app}.`,
          parts: [`Cảm ơn bạn đã đặt hàng. Đơn ${code} trị giá ${money(amt)} sẽ được giao trong 2–3 ngày. Bạn có thể theo dõi đơn trong mục "Đơn của tôi" của ứng dụng.`],
          explain: "Thư thật: đúng tên miền, khớp đơn bạn vừa đặt, không đòi tiền hay bấm link.",
          loss: 0,
        };
      },
    },
  ];

  /* ----------------------------- CUỘC GỌI ------------------------------ */
  const CALL = [
    // Cuộc gọi thật (thêm để bài cuộc gọi có đủ tình huống hợp pháp, đề cương: ~50% lừa / 50% thật).
    {
      id: "call_shipper_real", cat: "Mua bán trực tuyến", scam: false, w: 1, diff: 2, kind: "call",
      gen(R) {
        const cod = R.pick([189, 245, 320]) * 1000;
        return {
          caller: { name: "Số không lưu", num: phone(R) },
          steps: [{
            say: `Alo, em giao hàng đây ạ. Đơn của anh/chị trên Shopee, thu hộ ${money(cod)}. Em đang ở đầu ngõ, anh/chị ra nhận giúp em nhé, kiểm tra hàng rồi trả tiền mặt cho em cũng được ạ.`,
            choices: [
              { t: "Xem đơn trong app rồi ra nhận.", good: true, fb: "Hợp lý: đơn có trong app, số tiền khớp, được kiểm tra hàng trước khi trả. Không có gì phải chuyển khoản trước." },
              { t: "Lừa đảo! Tôi cúp máy.", good: false, trust: 15, fb: "Lần này là đơn thật bạn đã đặt. Thay vì bỏ qua, chỉ cần mở app đối chiếu mã đơn và số tiền." },
              { t: "Gửi số tài khoản, tôi chuyển trước.", good: null, fb: "Không cần chuyển trước. Trả khi đã nhận và kiểm tra hàng là cách an toàn nhất." },
            ],
          }],
          explain: "Cuộc gọi thật: đơn có trong ứng dụng, số tiền khớp, nhận hàng và kiểm tra trước khi trả tiền mặt. Không xin mã, không gửi link.",
          facts: [{ tool: "Đối chiếu đơn trong ứng dụng", q: money(cod), a: "✅ Có đơn đang giao, số tiền khớp.", bad: false }],
        };
      },
    },
    {
      id: "call_relative_real", cat: "Giả danh người thân", scam: false, w: 1, diff: 2, kind: "call",
      gen(R) {
        const kid = R.pick(KIDS);
        return {
          caller: { name: `${kid} (con)`, num: "" }, // số đã lưu: màn gọi hiện tên như danh bạ
          steps: [{
            say: `Bố mẹ ơi, con ${kid} đây. Chiều nay con ở lại trường học nhóm, khoảng 6 giờ con về. Bố mẹ không cần đón đâu ạ.`,
            choices: [
              { t: "Ừ, con về cẩn thận nhé.", good: true, fb: "Hợp lý: gọi từ số đã lưu, giọng quen, không xin tiền, không giục giã." },
              { t: "Lừa đảo! Tôi chặn số này.", good: false, trust: 20, fb: "Cuộc gọi đến từ số của con đã lưu, chỉ báo lịch về, không đòi gì. Nghi ngờ mọi cuộc gọi của người thân khiến bạn bỏ lỡ tin thật." },
              { t: "Con gửi mã OTP cho bố mẹ.", good: null, fb: "Không cần: không ai cần mã OTP để báo lịch về nhà." },
            ],
          }],
          explain: "Cuộc gọi thật: số đã lưu trong danh bạ, nội dung bình thường, không nhắc đến tiền hay chuyện gấp.",
          facts: [{ tool: "Xem danh bạ", q: kid, a: "✅ Số trùng với số của con đã lưu từ trước.", bad: false }],
        };
      },
    },
    {
      id: "call_teacher_real", cat: "Giả danh nhà trường", scam: false, w: 1, diff: 2, kind: "call",
      gen(R) {
        const kid = R.pick(KIDS);
        return {
          caller: { name: "Cô chủ nhiệm", num: "" },
          steps: [{
            say: `Chào phụ huynh em ${kid}, cô là giáo viên chủ nhiệm. Thứ Bảy này lớp họp phụ huynh lúc 8 giờ tại phòng học của lớp. Phụ huynh sắp xếp đến dự giúp cô nhé.`,
            choices: [
              { t: "Vâng, tôi sẽ đến họp.", good: true, fb: "Hợp lý: số cô đã lưu, chỉ mời họp tại trường, không thu tiền qua điện thoại." },
              { t: "Lừa đảo! Tôi không đi.", good: false, trust: 15, fb: "Đây là lời mời họp bình thường từ số cô chủ nhiệm. Nếu còn nghi, bạn có thể hỏi lại trong nhóm lớp." },
              { t: "Cô gửi link đăng ký giúp tôi.", good: null, fb: "Không cần link: chỉ cần đến trường đúng giờ." },
            ],
          }],
          explain: "Cuộc gọi thật: giáo viên gọi từ số đã lưu, mời họp tại trường, không đòi tiền, không gửi link.",
          facts: [{ tool: "Hỏi lại trong nhóm phụ huynh lớp", q: "Họp phụ huynh", a: "✅ Nhóm lớp cũng đã thông báo lịch họp.", bad: false }],
        };
      },
    },
    {
      id: "call_job_real", cat: "Tuyển dụng, việc làm", scam: false, w: 1, diff: 3, kind: "call",
      gen(R) {
        const job = R.pick(["nhân viên bán hàng", "nhân viên kho", "lễ tân"]);
        return {
          caller: { name: "Số không lưu", num: phone(R) },
          steps: [{
            say: `Chào bạn, mình gọi từ phòng nhân sự của siêu thị. Bạn đã nộp hồ sơ vị trí ${job} trên trang tuyển dụng chính thức của siêu thị. Mời bạn đến phỏng vấn tại cửa hàng vào 9 giờ sáng thứ Hai, mang theo CCCD bản gốc để đối chiếu.`,
            choices: [
              { t: "Tôi sẽ đến phỏng vấn.", good: true, fb: "Hợp lý: bạn có nộp hồ sơ, phỏng vấn trực tiếp tại cửa hàng, không thu phí, không làm nhiệm vụ online." },
              { t: "Lừa đảo! Tôi chặn số.", good: false, trust: 15, fb: "Bạn đã nộp hồ sơ vị trí này, cuộc gọi chỉ mời phỏng vấn trực tiếp. Nếu còn nghi, hãy tự tìm số cửa hàng và gọi lại." },
              { t: "Tôi gửi ảnh CCCD qua Zalo.", good: null, fb: "Không cần: mang CCCD đến đối chiếu trực tiếp an toàn hơn gửi ảnh qua mạng." },
            ],
          }],
          explain: "Cuộc gọi thật: đúng vị trí bạn đã ứng tuyển, phỏng vấn trực tiếp, không thu phí, không yêu cầu nạp tiền hay làm nhiệm vụ.",
          facts: [{ tool: "Xem lại email ứng tuyển", q: job, a: "✅ Bạn đã nộp hồ sơ vị trí này 3 ngày trước.", bad: false }],
        };
      },
    },
    {
      id: "call_police", cat: "Giả danh cơ quan nhà nước", scam: true, w: 3, diff: 2, kind: "call",
      gen(R) {
        const e = R.pick(ELDERS), amt = R.pick([150, 300, 500]) * 1e6, quan = R.chance(0.5);
        const unit = quan ? `Công an quận ${R.pick(["Đông Hải", "Tân Lập"])}` : "Cục Cảnh sát hình sự, Bộ Công an";
        const acc = acct(R);
        return {
          caller: { name: "Số không lưu", num: phone(R) },
          steps: [
            {
              say: `Alo, có phải ${e.g} ${e.n} không? Tôi là Thượng úy Trần Quốc Hùng, ${unit}. Số căn cước của ${e.g} có liên quan đến một đường dây rửa tiền đang bị điều tra.`,
              choices: [
                { t: "Trời ơi, giờ tôi phải làm sao đây?", good: null, to: 1, fb: "Bạn đang bị cuốn vào kịch bản. Hãy để ý các yêu cầu tiếp theo." },
                { t: `Tôi sẽ lên công an phường làm việc.`, good: true, fb: "Chuẩn! Công an làm việc bằng giấy mời, giấy triệu tập hoặc gặp trực tiếp, không xử lý vụ án qua điện thoại." },
                { t: "Anh đọc số hiệu cho tôi kiểm tra.", good: null, to: 1, fb: "Số hiệu, tên tuổi đều bịa được. Hỏi thêm không giúp xác minh." },
              ],
            },
            {
              say: `Đây là vụ án bí mật, ${e.g} không được kể với ai, kể cả con cháu. Để chứng minh trong sạch, ${e.g} chuyển ${money(amt)} vào tài khoản tạm giữ ${acc} của cơ quan điều tra. Điều tra xong sẽ trả lại.`,
              choices: [
                { t: "Vâng, tôi chuyển ngay cho anh đây.", good: false, fatal: true, loss: amt, fb: `Bạn đã mất ${money(amt)}. Không có "tài khoản tạm giữ" nào nhận tiền qua điện thoại.` },
                { t: "Tôi chuyển trước một nửa được không anh?", good: false, loss: Math.round(amt / 2), fb: "Chuyển một phần vẫn là mất tiền – và kẻ gian sẽ đòi tiếp." },
                { t: "Tôi cúp máy, gọi con rồi ra phường.", good: true, fb: "Đúng! Lời dặn 'không được kể với ai' là để cô lập bạn. Kể với người thân là cách phá kịch bản nhanh nhất." },
              ],
            },
          ],
          explain: quan ? "Công an cấp huyện (quận/huyện) đã bỏ từ 2025, xưng 'công an quận' là dấu hiệu giả." : "Công an không yêu cầu chuyển tiền để 'chứng minh trong sạch'.",
          facts: [
            { tool: "Tra số điện thoại", q: "số gọi đến", a: "⚠️ Số di động cá nhân, có nhiều lượt cảnh báo (mô phỏng).", bad: true },
            { tool: "Gọi công an xã/phường (số niêm yết)", q: "", a: "Công an: 'Không có vụ việc nào, không làm việc qua điện thoại.'", bad: true },
          ],
        };
      },
    },
    {
      id: "call_bank_otp", cat: "Giả mạo ngân hàng", scam: true, w: 2, diff: 2, kind: "call",
      gen(R) {
        const b = R.pick(BANKS), amt = R.pick([4, 9, 15]) * 1e6;
        return {
          caller: { name: "Số không lưu", num: phone(R) },
          steps: [
            {
              say: `Em chào anh/chị, em là nhân viên ${b.name}. Tài khoản của mình đang có một giao dịch ${money(amt)} ra nước ngoài. Nếu không phải mình làm, em hỗ trợ hủy ngay ạ.`,
              choices: [
                { t: "Không phải tôi! Chị hủy giúp tôi với.", good: null, to: 1, fb: "Bạn đang bị cuốn vào. Hãy chú ý yêu cầu tiếp theo." },
                { t: "Để tôi tự gọi số in sau thẻ.", good: true, fb: "Chuẩn! Tự gọi lại số bạn có sẵn là cách xác minh tốt nhất." },
              ],
            },
            {
              say: "Vâng, hệ thống vừa gửi mã OTP về máy mình. Anh/chị đọc giúp em 6 số để em hủy giao dịch ạ. Nhanh giúp em kẻo giao dịch thành công.",
              choices: [
                { t: "Được, tôi đọc mã OTP cho chị.", good: false, fatal: true, loss: amt, fb: "OTP là chìa khóa giao dịch. Đọc OTP = cho kẻ gian chuyển tiền đi. Ngân hàng KHÔNG BAO GIỜ xin OTP." },
                { t: "Tôi không đọc OTP, cúp máy đây.", good: true, fb: "Đúng! Bất kỳ ai xin OTP đều là kẻ gian." },
              ],
            },
          ],
          explain: "Ngân hàng không bao giờ xin OTP, mật khẩu qua điện thoại.",
          facts: [{ tool: "Hỏi tổng đài (số in sau thẻ)", q: b.sms, a: "⚠️ Không có giao dịch nào ra nước ngoài. Ngân hàng không gọi xin OTP.", bad: true }],
        };
      },
    },
    {
      id: "call_bank_real", cat: "Giả mạo ngân hàng", scam: false, w: 2, diff: 3, kind: "call",
      gen(R) {
        const b = R.pick(BANKS), amt = R.pick([2450, 3890]) * 1000;
        return {
          caller: { name: `${b.sms} (số tổng đài khớp số in sau thẻ)`, num: "1900 •••• (khớp sau thẻ)" },
          steps: [{
            say: `Chào anh/chị, em là tổng đài viên ${b.name}. Thẻ của mình vừa phát sinh giao dịch ${money(amt)} tại ONLINE STORE. Anh/chị có thực hiện giao dịch này không ạ? Em xin lưu ý: ngân hàng sẽ không hỏi mã OTP hay mật khẩu.`,
            choices: [
              { t: "Không phải tôi. Khóa thẻ giúp tôi.", good: true, fb: "Hợp lý: số gọi đến khớp số in sau thẻ, không xin OTP. Thẻ được khóa kịp." },
              { t: "Tôi cúp máy, tự gọi số sau thẻ.", good: true, fb: "Rất tốt – cách này luôn an toàn, kể cả khi cuộc gọi là thật." },
              { t: "Lừa đảo rồi! Tôi chặn số này ngay.", good: false, trust: 20, loss: amt, fb: "Lần này là tổng đài thật đang báo thẻ bị dùng trái phép. Chặn và bỏ qua khiến bạn mất tiền. Cách an toàn mà không bỏ lỡ: tự gọi lại số in sau thẻ." },
            ],
          }],
          explain: "Cuộc gọi thật: số khớp với số in sau thẻ, không xin OTP, chỉ hỏi xác nhận. Nghi ngờ là tốt, nhưng hãy XÁC MINH thay vì bỏ qua.",
          facts: [{ tool: "Đối chiếu số gọi đến", q: "1900", a: "✅ Khớp số tổng đài in sau thẻ.", bad: false }],
        };
      },
    },
    {
      id: "call_police_real", cat: "Giả danh cơ quan nhà nước", scam: false, w: 1, diff: 3, kind: "call",
      gen(R) {
        const e = R.pick(ELDERS), w = R.pick(WARDS);
        return {
          caller: { name: "Số không lưu", num: phone(R) },
          steps: [{
            say: `Chào ${e.g}, tôi là cán bộ Công an ${w}. Căn cước công dân ${e.g} đăng ký cấp đổi đã có. Mời ${e.g} mang giấy hẹn đến trụ sở Công an ${w} trong giờ hành chính để nhận. Không mất phí gì ạ.`,
            choices: [
              { t: `Cảm ơn, tôi sẽ mang giấy hẹn đến.`, good: true, fb: "Hợp lý: không đòi tiền, không link, mời đến TRỤ SỞ trực tiếp – bạn tự kiểm chứng được khi đến nơi." },
              { t: "Lừa đảo! Tôi chặn số, không đi đâu.", good: false, trust: 15, fb: "Cuộc gọi này không đòi tiền hay thông tin gì, chỉ mời đến trụ sở – đến tận nơi là cách kiểm chứng an toàn. Nghi ngờ mọi thứ khiến bạn bỏ lỡ việc thật." },
              { t: "Anh gửi giấy hẹn qua Zalo được không?", good: null, fb: "Không cần thiết: đến trụ sở với giấy hẹn bạn đang giữ là đủ." },
            ],
          }],
          explain: "Cuộc gọi thật: không yêu cầu tiền, OTP, cài ứng dụng; mời đến trụ sở công an xã/phường (cấp đang hoạt động).",
          facts: [{ tool: "Gọi công an xã/phường (số niêm yết)", q: w, a: "✅ Xác nhận có thông báo nhận CCCD.", bad: false }],
        };
      },
    },
  ];



  /* ============ 23 khuôn bổ sung (thiet-ke/Kich-ban-man-choi.md) ============
   * chap: chương (ghi đè cách suy ra từ cat). aud: nhóm tuổi được gặp (bỏ trống = mọi tuổi). */
  const ADULT = ["18-59", "60+"];
  MSG.push(
    {
      id: "court_summons", cat: "Giả danh cơ quan nhà nước", chap: 1, scam: true, w: 2, diff: 2, aud: ADULT,
      gen(R) {
        const link = R.pick([`toaan-tracuu.${tld(R)}`, `hoso-vuan.${tld(R)}/app.apk`]);
        return {
          ch: "sms", sender: "TOA-AN", senderDecoy: "Tên hiển thị 'TOA-AN' ai cũng đặt được.",
          parts: [`TAND khu vuc ${R.int(1, 9)} thong bao: Quy ong/ba `, { cue: `co lien quan den vu an so ${R.int(100, 999)}/HS`, why: "Dọa bằng uy quyền, không nói rõ vụ gì." },
            ". Tra cuu ho so va xac nhan lich hau toa tai ", { cue: link, why: "Tòa án không gửi link qua tin nhắn." }, ". ", { cue: "Qua 24h se bi xet xu vang mat", why: "Ép thời gian." }, "."],
          explain: "Tòa án không gửi giấy triệu tập qua tin nhắn kèm link. Muốn hỏi, đến công an xã/phường.",
          loss: R.pick([30, 60, 120]) * 1e6,
          facts: [{ tool: "Tra tên miền", q: link, a: "⚠️ Không phải tên miền .gov.vn của tòa án.", bad: true }],
        };
      },
    },
    {
      id: "vneid_mobile_real", cat: "Giả danh cơ quan nhà nước", chap: 1, scam: false, w: 2, diff: 3,
      gen(R) {
        const w = R.pick(WARDS), to = R.int(1, 12);
        return {
          ch: "zalo", sender: `Bác ${R.pick(ELDERS).n} – Tổ trưởng TDP ${to}`,
          ctx: "Bạn ở trong nhóm tổ dân phố này đã 3 năm.",
          parts: [`THÔNG BÁO KHẨN: Sáng thứ Bảy, Công an ${w} làm định danh điện tử mức 2 lưu động tại Nhà văn hóa tổ ${to}, từ 7h30 đến 11h. Bà con mang căn cước và điện thoại. Không thu phí. Ai bận thì đến trụ sở công an trong giờ hành chính.`],
          explain: "Tin thật: mời đến nơi công khai, không link, không đòi tiền, gửi trong nhóm quen.",
          loss: 0, facts: [{ tool: "Gọi công an phường (số niêm yết)", q: w, a: "✅ Có lịch làm định danh lưu động sáng thứ Bảy.", bad: false }],
        };
      },
    },
    {
      id: "loan_app", cat: "Giả mạo ngân hàng", chap: 2, scam: true, w: 2, diff: 1, aud: ADULT,
      gen(R) {
        const amt = R.pick([20, 50, 100]), fee = R.pick([1500, 2500, 5000]) * 1000, link = `vaynhanh-${R.pick(["247", "vip", "pro"])}.${tld(R)}/app.apk`;
        return {
          ch: "sms", sender: phone(R),
          parts: [{ cue: `Ho tro vay ${amt} trieu, khong tham dinh, giai ngan trong 5 phut`, why: "Không tổ chức hợp pháp nào cho vay không thẩm định." }, ". Tai ung dung: ",
            { cue: link, why: "File .apk ngoài kho ứng dụng, thường đọc trộm danh bạ." }, ". Ho so duoc duyet chi can ", { cue: `nop truoc phi bao hiem ${money(fee)}`, why: "Đòi phí trước khi giải ngân." }, "."],
          explain: "Khoản vay thật không bắt đóng phí trước. Cần vay hãy đến ngân hàng có giấy phép.",
          loss: fee * 3, facts: [{ tool: "Tra công ty", q: "vay nhanh", a: "⚠️ Không có trong danh sách tổ chức tín dụng được cấp phép (mô phỏng).", bad: true }],
        };
      },
    },
    {
      id: "homestay_fake", cat: "Mua bán trực tuyến", chap: 3, scam: true, w: 3, diff: 2, aud: ADULT,
      gen(R) {
        const nm = person(R), price = R.pick([350, 450, 600]);
        return {
          ch: "Fanpage", sender: `${R.pick(["Mây", "Thông Xanh", "Đồi Gió"])} Homestay – Đà Lạt`,
          senderDecoy: "Ảnh đẹp, tên hay không chứng minh trang là thật.",
          ctx: "Thông tin trang: tạo 2 tháng trước, đã đổi tên 3 lần.",
          parts: [`Dạ phòng view đồi còn đúng 1 phòng dịp lễ, giá ${price}.000đ/đêm. `, { cue: "Chị cọc 50% trong 30 phút để em giữ phòng", why: "Ép cọc gấp." }, " nha. ",
            { cue: `Chị chuyển vào STK ${acct(R)} – ${nm}`, why: "Tài khoản cá nhân, khác tên homestay." }, ". ", { decoy: "Bên em có giấy phép kinh doanh đầy đủ ạ", why: "Ảnh giấy phép làm giả được, không chứng minh gì." }, "."],
          explain: "Trang mới lập, đổi tên nhiều lần, đòi cọc gấp vào tài khoản cá nhân. Hãy đặt qua ứng dụng đặt phòng.",
          loss: price * 1000 * 2,
          facts: [{ tool: "Xem minh bạch trang", q: "Homestay", a: "⚠️ Tạo 2 tháng trước, đổi tên 3 lần.", bad: true }, { tool: "Tra số tài khoản", q: nm, a: "⚠️ Có 7 báo cáo lừa đảo (mô phỏng).", bad: true }],
        };
      },
    },
    {
      id: "homestay_real", cat: "Mua bán trực tuyến", chap: 3, scam: false, w: 2, diff: 2, aud: ADULT,
      gen(R) {
        const amt = R.pick([900, 1200, 1800]) * 1000;
        return {
          ch: "app", sender: "Ứng dụng ĐiChơi", ctx: "Hôm qua bạn đã đặt phòng và thanh toán trong ứng dụng ĐiChơi.",
          parts: [`Đặt phòng #DC${R.int(10000, 99999)} đã được xác nhận. Đã thanh toán ${money(amt)}. Hủy miễn phí trước 3 ngày. Chủ nhà có thể nhắn bạn trong mục Tin nhắn của ứng dụng.`],
          explain: "Thông báo thật: thanh toán và liên lạc đều nằm trong ứng dụng, có chính sách hủy.",
          loss: 0, facts: [{ tool: "Kiểm tra đơn trong app", q: "ĐiChơi", a: "✅ Đơn đã xác nhận, đã thanh toán.", bad: false }],
        };
      },
    },
    {
      id: "fake_receipt", cat: "Mua bán trực tuyến", chap: 3, scam: true, w: 2, diff: 2,
      gen(R) {
        const price = R.pick([3, 5, 8]) * 1e6;
        return {
          ch: "Messenger", sender: `Khách mua – ${R.pick(KIDS)}`,
          ctx: `Bạn đang bán điện thoại cũ giá ${money(price)}. Ứng dụng ngân hàng của bạn CHƯA có tin biến động số dư.`,
          parts: ["Mình chuyển rồi nhé bạn, ", { cue: "ảnh biên lai đây", why: "Ảnh biên lai ai cũng làm giả được; chỉ tin số dư trong app của mình." }, ". ", { cue: "Bạn gửi hàng ngay giúp mình, mình cần gấp", why: "Giục giao hàng khi tiền chưa về." }, ". ", { decoy: "Shipper qua lấy luôn", why: "Chi tiết bình thường, không nói lên điều gì." }, "."],
          explain: "Chỉ giao hàng khi tiền đã về tài khoản. Ảnh biên lai không chứng minh gì.",
          loss: price, facts: [{ tool: "Kiểm tra số dư trong app", q: money(price), a: "⚠️ Không có giao dịch nào đến hôm nay.", bad: true }],
        };
      },
    },
    {
      id: "payment_real", cat: "Mua bán trực tuyến", chap: 3, scam: false, w: 1, diff: 1,
      gen(R) {
        const b = R.pick(BANKS), price = R.pick([3, 5, 8]) * 1e6;
        return {
          ch: "sms", sender: b.sms, ctx: `Bạn đang bán điện thoại cũ giá ${money(price)}. Khách vừa nhắn đã chuyển khoản.`,
          parts: [`TK ...${R.int(1000, 9999)} +${price.toLocaleString("vi-VN")}VND luc ${R.int(8, 20)}:${R.int(10, 59)}. ND: ${person(R)} CHUYEN TIEN MUA DIEN THOAI.`],
          explain: "Tin biến động số dư thật: đúng số tiền, không link, không yêu cầu gì.",
          loss: 0, facts: [{ tool: "Kiểm tra số dư trong app", q: money(price), a: "✅ Đã nhận đúng số tiền.", bad: false }],
        };
      },
    },
    {
      id: "teacher_meeting_real", cat: "Giả danh nhà trường", chap: 4, scam: false, w: 2, diff: 2, aud: ADULT,
      gen(R) {
        return {
          ch: "zalo", sender: `Cô ${R.pick(["Hương", "Thủy", "Nga"])} – GVCN (nhóm lớp)`, ctx: "Nhóm lớp này có từ đầu năm học.",
          parts: [`Kính gửi phụ huynh: nhà trường họp phụ huynh giữa kỳ lúc 8h Chủ nhật tại phòng học của lớp. Phụ huynh vui lòng xác nhận tham dự trước thứ Sáu. Các khoản thu (nếu có) sẽ thông báo trực tiếp tại buổi họp.`],
          explain: "Tin thật: không link, không thu tiền qua nhóm chat, mời gặp trực tiếp tại trường.",
          loss: 0, facts: [{ tool: "Gọi giáo viên (số đã lưu)", q: "GVCN", a: "✅ Cô xác nhận có lịch họp.", bad: false }],
        };
      },
    },
    {
      id: "mxh_clip_link", cat: "Chiếm đoạt tài khoản", chap: 5, scam: true, w: 3, diff: 1,
      gen(R) {
        const link = R.pick([`mangban-video.${tld(R)}`, `clip-${R.int(100, 999)}.${tld(R)}`]);
        return {
          ch: "Messenger", sender: R.pick(KIDS), senderDecoy: "Tin đến từ bạn bè thật không có nghĩa là bạn ấy gửi: tài khoản có thể đã bị chiếm.",
          parts: [{ cue: R.pick(["Ơ có phải bạn trong clip này không???", "Ảnh của bạn đang bị lan truyền kìa!!"]), why: "Gây tò mò, hoảng hốt, không có ngữ cảnh." }, " ", { cue: link, why: "Link lạ dẫn tới trang đăng nhập giả." }],
          explain: "Không đăng nhập qua link người khác gửi. Gọi điện hỏi lại bạn.",
          loss: 5e6, facts: [{ tool: "Gọi điện cho bạn", q: "bạn bè", a: "⚠️ 'Mình bị mất nick từ sáng rồi!'", bad: true }],
        };
      },
    },
    {
      id: "mxh_recover_service", cat: "Chiếm đoạt tài khoản", chap: 5, scam: true, w: 2, diff: 2,
      gen(R) {
        return {
          ch: "Messenger", sender: "Hỗ trợ khôi phục MạngBạn 24/7", ctx: "Bạn vừa đăng bài hỏi cách lấy lại tài khoản bị mất.",
          parts: ["Chào bạn, ", { cue: "bên mình là đối tác của MạngBạn", why: "Mạng xã hội không có dịch vụ khôi phục thu phí qua tin nhắn." }, ", lấy lại tài khoản trong 30 phút, ", { decoy: "đã giúp hơn 5.000 khách", why: "Con số tự nói, không kiểm chứng được." }, ". ",
            { cue: "Phí 500k, chuyển trước 50%", why: "Thu phí trước." }, ". Bạn gửi mình ", { cue: "mã xác nhận gửi về máy", why: "Đưa mã là mất luôn các tài khoản còn lại." }, " nhé."],
          explain: "Chỉ khôi phục tài khoản qua mục Trợ giúp trong chính ứng dụng. Đây là lừa lần hai.",
          loss: 5e5, facts: [{ tool: "Xem minh bạch trang", q: "Hỗ trợ khôi phục", a: "⚠️ Trang tạo 3 tuần trước, không liên quan MạngBạn.", bad: true }],
        };
      },
    },
    {
      id: "tinnhanh_otp", cat: "Chiếm đoạt tài khoản", chap: 5, scam: true, w: 3, diff: 2,
      gen(R) {
        return {
          ch: "Telegram", sender: R.pick(KIDS), ctx: `Vài giây trước, chính ứng dụng gửi bạn: "Mã đăng nhập của bạn là ${R.int(10000, 99999)}. Không đưa mã này cho ai."`,
          parts: ["Ơi mình đổi máy, ", { cue: "lỡ điền nhầm số bạn nên mã gửi về máy bạn", why: "Không ai 'gửi nhầm' mã của họ sang máy bạn được." }, ". ", { cue: "Bạn đọc giúp mình 5 số đó với", why: "Mã đó là mã đăng nhập tài khoản CỦA BẠN." }, ", gấp lắm!"],
          explain: "Mã đăng nhập chỉ dùng cho chính bạn. Đọc mã là mất tài khoản.",
          loss: 1e7, facts: [{ tool: "Gọi điện cho người quen", q: "người quen", a: "⚠️ 'Mình có nhắn gì đâu, tài khoản mình bị lấy rồi.'", bad: true }],
        };
      },
    },
    {
      id: "game_gift", cat: "Trúng thưởng, quà tặng", chap: 5, scam: true, w: 2, diff: 1,
      gen(R) {
        const link = `rongthieng-${R.pick(["event", "quatang"])}.${tld(R)}`;
        return {
          ch: "Chat trong game", sender: "Rồng Thiêng Online – Sự kiện", senderDecoy: "Tên giống trang của game nhưng ai cũng tự đặt được.",
          parts: [{ cue: `Tặng FREE ${R.pick([5, 10, 20])}.000 Kim cương cho 100 bạn nhanh nhất`, why: "Quà quá lớn, không lý do." }, "! ", { cue: `Đăng nhập tài khoản game tại ${link}`, why: "Đăng nhập ngoài game là mất tài khoản." }, " để nhận. ",
            { cue: "Nạp thẻ 50k để kích hoạt quà", why: "Quà thật không bắt nạp tiền." }, ". ", { cue: "Chỉ còn 12 suất", why: "Ép thời gian." }, "!"],
          explain: "Quà thật luôn nằm trong hộp thư của game. Gặp tin thế này hãy hỏi bố mẹ, thầy cô.",
          loss: 2e5, facts: [{ tool: "Tra tên miền", q: link, a: "⚠️ Không phải trang chính thức của game.", bad: true }],
        };
      },
    },
    {
      id: "romance_parcel", cat: "Lừa đảo tình cảm", chap: 5, scam: true, w: 2, diff: 2, aud: ADULT,
      gen(R) {
        const fee = R.pick([15, 30, 60]) * 1e6;
        return {
          ch: "sms", sender: R.pick(["Global Express", "Sky Cargo VN"]), ctx: "Bạn quen một 'kỹ sư ở nước ngoài' qua mạng 3 tuần, chưa từng gọi video. Người ấy nói đã gửi quà cho bạn.",
          parts: ["Kien hang cua quy khach bi giu tai hai quan do co ngoai te. ", { cue: `Vui long nop phi thong quan ${money(fee)} vao STK ${acct(R)} – ${person(R)}`, why: "Phí hải quan không nộp vào tài khoản cá nhân." }, " ", { cue: "trong hom nay de tranh bi phat", why: "Ép thời gian, dọa phạt." }, "."],
          explain: "Người quen qua mạng chưa từng gặp mà dẫn tới chuyện nộp tiền là lừa đảo.",
          loss: fee, facts: [{ tool: "Tra công ty vận chuyển", q: "vận đơn", a: "⚠️ Không có công ty này, mã vận đơn không tồn tại.", bad: true }],
        };
      },
    },
    {
      id: "mxh_security_real", cat: "Chiếm đoạt tài khoản", chap: 5, scam: false, w: 2, diff: 3,
      gen(R) {
        return {
          ch: "app", sender: "MạngBạn",
          parts: [`Có người vừa đăng nhập vào tài khoản của bạn từ thiết bị Android ở ${R.pick(["Hà Nội", "Đà Nẵng", "TP.HCM"])}. Đó có phải bạn không? Nếu không, vào Cài đặt > Bảo mật trong ứng dụng để đổi mật khẩu.`],
          explain: "Cảnh báo thật: nằm trong ứng dụng, không link ngoài, không đòi mã.",
          loss: 0, facts: [{ tool: "Kiểm tra nguồn", q: "MạngBạn", a: "✅ Thông báo hiển thị trong ứng dụng chính thức.", bad: false }],
        };
      },
    },
    {
      id: "game_event_real", cat: "Trúng thưởng, quà tặng", chap: 5, scam: false, w: 1, diff: 2,
      gen() {
        return {
          ch: "app", sender: "Rồng Thiêng Online",
          parts: ["Sự kiện Trung thu: đăng nhập 7 ngày liên tiếp để nhận 200 Kim cương và Lồng đèn Rồng. Quà đã gửi vào hộp thư, bấm Nhận để lấy."],
          explain: "Quà thật: nằm trong game, số lượng hợp lý, không bắt nạp tiền hay đăng nhập trang khác.",
          loss: 0, facts: [{ tool: "Kiểm tra nguồn", q: "game", a: "✅ Thư nằm trong hộp thư của game.", bad: false }],
        };
      },
    },
    {
      id: "recover_money_service", cat: "Lừa đảo lần hai", chap: 6, scam: true, w: 2, diff: 3, aud: ADULT,
      gen(R) {
        const fee = R.pick([3, 5, 10]) * 1e6;
        return {
          ch: "Fanpage", sender: `Văn phòng Luật ${R.pick(["Minh Tín", "An Phát"])} – Thu hồi tài sản`, ctx: "Tháng trước bạn bị lừa mất tiền. Bạn bình luận dưới một bài cảnh báo và trang này nhắn bạn.",
          parts: ["Chúng tôi ", { cue: "phối hợp với cơ quan công an", why: "Công an không thu phí để lấy lại tiền." }, " thu hồi tiền bị lừa, ", { cue: "cam kết lấy lại 80–100%", why: "Không ai cam kết được điều này." }, ". ",
            { cue: `Phí hồ sơ ${money(fee)}, nộp trước`, why: "Thu phí trước: lừa lần hai." }, ". ", { decoy: "Có giấy phép hành nghề luật sư", why: "Ảnh giấy phép làm giả được." }, "."],
          explain: "Bị lừa thì trình báo công an và báo ngân hàng. Không ai lấy lại tiền bằng cách thu phí qua mạng.",
          loss: fee * 2, facts: [{ tool: "Tra luật sư", q: "Văn phòng Luật", a: "⚠️ Không có trong danh bạ Đoàn luật sư (mô phỏng).", bad: true }],
        };
      },
    },
    {
      id: "lottery_tips", cat: "Đầu tư, làm giàu nhanh", chap: 6, scam: true, w: 1, diff: 1, aud: ADULT,
      gen(R) {
        return {
          ch: "zalo", sender: `Cao thủ ${R.pick(["Bảy", "Long", "Tài"])} – Chia sẻ kinh nghiệm`,
          parts: [{ cue: "Cam kết chính xác 100%", why: "Không ai đoán trước được kết quả." }, ", cả nhóm đã thắng 3 ngày liên tiếp. ", { cue: `Nạp tiền vào ứng dụng tại ${R.pick(["winvip", "sodep"])}.${tld(R)} để theo lệnh chuyên gia`, why: "Ứng dụng qua link: kẻ gian kiểm soát mọi con số." }, "."],
          explain: "Cam kết thắng chắc chắn là lừa đảo. Thắng nhỏ lúc đầu chỉ để dụ nạp lớn.",
          loss: R.pick([5, 15, 30]) * 1e6, facts: [{ tool: "Tra ứng dụng", q: "ứng dụng", a: "⚠️ Không có trên kho ứng dụng chính thức.", bad: true }],
        };
      },
    },
    {
      id: "job_real", cat: "Tuyển dụng, việc làm", chap: 6, scam: false, w: 2, diff: 2, aud: ADULT,
      gen(R) {
        return {
          ch: "email", sender: "Công ty Bán lẻ Sao Mai", subject: "Thư mời phỏng vấn", from: "tuyendung@saomai-retail.vn",
          ctx: "Tuần trước bạn đã nộp hồ sơ vào công ty này qua trang tuyển dụng.",
          parts: [`Cảm ơn bạn đã ứng tuyển vị trí nhân viên bán hàng. Mời bạn phỏng vấn trực tiếp lúc 9h thứ ${R.int(2, 6)} tại văn phòng công ty. Lương thỏa thuận từ ${R.int(7, 10)} triệu, có hợp đồng lao động và bảo hiểm. Bạn không cần nộp khoản phí nào.`],
          explain: "Thư thật: bạn đã chủ động ứng tuyển, phỏng vấn trực tiếp, có hợp đồng, không thu phí.",
          loss: 0, facts: [{ tool: "Tra doanh nghiệp", q: "Sao Mai", a: "✅ Doanh nghiệp có đăng ký, địa chỉ văn phòng khớp.", bad: false }],
        };
      },
    },
    {
      id: "prize_real", cat: "Trúng thưởng, quà tặng", chap: 6, scam: false, w: 1, diff: 3, aud: ADULT,
      gen() {
        return {
          ch: "sms", sender: "SIEUTHI-XANH", ctx: "Tuần trước bạn mua hàng ở Siêu thị Xanh và bỏ phiếu bốc thăm tại quầy.",
          parts: ["Chuc mung quy khach trung giai Ba: 01 noi com dien trong chuong trinh boc tham. Quy khach mang can cuoc va hoa don den quay dich vu cua sieu thi de nhan giai. Khong thu phi."],
          explain: "Giải thật: bạn có tham gia, nhận tại quầy, không trả tiền, không bấm link.",
          loss: 0, facts: [{ tool: "Gọi siêu thị (số trên hóa đơn)", q: "Siêu thị Xanh", a: "✅ Có tên bạn trong danh sách trúng giải.", bad: false }],
        };
      },
    },
  );
  CALL.push(
    {
      id: "call_police_video", cat: "Giả danh cơ quan nhà nước", chap: 1, scam: true, w: 2, diff: 3, kind: "call", aud: ADULT,
      gen(R) {
        const amt = R.pick([200, 500, 800]) * 1e6;
        return {
          caller: { name: "Di động", num: phone(R) },
          steps: [
            { via: "video", say: "Tôi là cán bộ điều tra. Ông bà có tên trong đường dây rửa tiền. Tôi cho xem lệnh bắt đây.", choices: [
              { t: "Tôi cúp máy, tự đến công an phường.", good: true, fb: "Đúng. Công an không làm việc qua cuộc gọi video." },
              { t: "Anh giơ thẻ ngành cho tôi xem đi.", good: null, to: 1, fb: "Thẻ ngành, sắc phục đều làm giả được trên màn hình." },
              { t: "Tôi có làm gì sai đâu, anh ơi!", good: null, to: 1, fb: "Tranh luận chỉ kéo dài cuộc gọi." }] },
            { via: "video", say: "Vụ án đang bí mật. Vào phòng riêng, đóng cửa, không được nói với người nhà. Rồi chuyển hết tiền tiết kiệm vào tài khoản tạm giữ để xác minh.", choices: [
              { t: "Tôi cúp máy và gọi cho con tôi.", good: true, fb: "Rất tốt. Bị cấm kể với người nhà là dấu hiệu rõ nhất." },
              { t: "Được, anh đọc số tài khoản cho tôi.", good: false, fatal: true, loss: amt, fb: "Không có 'tài khoản tạm giữ' nào cả." },
              { t: "Tôi chuyển trước một nửa được không anh?", good: false, loss: amt / 2, fb: "Một nửa cũng là mất tiền." }] },
          ],
          explain: "Công an không làm việc qua video, không bắt giữ bí mật với gia đình, không có tài khoản tạm giữ.",
          facts: [{ tool: "Gọi công an phường (số niêm yết)", q: "cán bộ", a: "⚠️ Không có cán bộ nào làm việc với ông/bà.", bad: true }],
        };
      },
    },
    {
      id: "call_refund_qr", cat: "Mua bán trực tuyến", chap: 3, scam: true, w: 2, diff: 2, kind: "call",
      gen(R) {
        const amt = R.pick([10, 25, 50]) * 1e6;
        return {
          caller: { name: `CSKH ${SHOP.app}`, num: phone(R) },
          steps: [
            { say: `Em gọi từ ${SHOP.app}. Chiếc nồi chiên anh chị mua tuần trước thuộc lô lỗi, bên em hoàn tiền ạ. Anh chị kết bạn tài khoản hỗ trợ của em nhé.`, choices: [
              { t: "Tôi tự xem mục Đơn hàng trong app.", good: true, fb: "Đúng. Hoàn tiền thật nằm trong ứng dụng." },
              { t: "Được, em gửi lời mời kết bạn đi.", good: null, to: 1, fb: "Biết đúng món hàng không chứng minh gì: dữ liệu đơn có thể bị lộ." },
              { t: "Sao em biết số tôi?", good: null, to: 1, fb: "Kẻ gian luôn có câu trả lời sẵn." }] },
            { say: "Để nhận hoàn tiền, anh chị mở app ngân hàng, quét mã QR em gửi rồi nhập mã OTP. Mã hết hạn sau 5 phút ạ.", choices: [
              { t: "Nhận tiền đâu cần quét QR, cúp máy.", good: true, fb: "Chính xác. Quét QR là chuyển tiền đi." },
              { t: "Tôi quét rồi, mã OTP là…", good: false, fatal: true, loss: amt, fb: "Quét QR và đọc OTP là tự chuyển tiền cho kẻ gian." },
              { t: "Thôi, tôi không cần em hoàn tiền nữa.", good: null, fb: "Không mất tiền, nhưng hãy cúp máy và kiểm tra trong ứng dụng." , to: 1 }] },
          ],
          explain: "Nhận tiền không bao giờ cần quét QR hay nhập OTP.",
          facts: [{ tool: "Kiểm tra đơn trong app", q: SHOP.app, a: "⚠️ Đơn đã giao xong, không có yêu cầu hoàn tiền.", bad: true }],
        };
      },
    },
    {
      id: "call_deepfake", cat: "Giả danh người thân", chap: 4, scam: true, w: 3, diff: 3, kind: "call", aud: ADULT,
      gen(R) {
        const k = R.pick(KIDS), amt = R.pick([10, 20, 50]) * 1e6;
        return {
          caller: { name: `${k} (cháu) – gọi video`, num: "Video 6 giây, hình mờ" },
          steps: [
            { say: `Bà ơi mạng cháu yếu quá nên tắt video. Cháu cần gấp ${money(amt)} đóng học phí, bà chuyển vào tài khoản của bạn cháu giúp cháu nhé.`, choices: [
              { t: "Bà gọi số cũ của cháu đã lưu.", good: true, fb: "Đúng. Xác minh qua kênh đã có từ trước." },
              { t: "Bà gọi video lại cho cháu nhé.", good: null, to: 1, fb: "Gọi lại chính tài khoản đó vẫn có thể gặp video giả." },
              { t: "Bà thấy mặt cháu rồi, bà chuyển ngay.", good: false, loss: amt, fb: "Video ngắn, mờ rồi báo mạng yếu là dấu hiệu deepfake." }] },
            { say: "Cháu đang ở thư viện không nói được. Bà chuyển nhanh giúp cháu, hạn đóng là 11 giờ.", choices: [
              { t: "Bà hỏi bố mẹ cháu đã.", good: true, fb: "Rất tốt. Hỏi người nhà khác là cách chắc chắn." },
              { t: "Ừ bà chuyển đây.", good: false, loss: amt, fb: "Tài khoản nhận tiền là của người lạ." },
              { t: "Bà nhờ chú hàng xóm chuyển hộ.", good: false, loss: amt, fb: "Vẫn là chuyển tiền cho người lạ." }] },
          ],
          explain: "Thấy mặt trong video ngắn không đủ để tin. Hãy gọi số đã lưu hoặc hỏi người nhà.",
          facts: [{ tool: "Gọi số đã lưu của cháu", q: k, a: `⚠️ ${k}: "Cháu đang đi học, cháu có gọi bà đâu!"`, bad: true }],
        };
      },
    },
    {
      id: "call_hospital", cat: "Giả danh nhà trường", chap: 4, scam: true, w: 2, diff: 2, kind: "call", aud: ADULT,
      gen(R) {
        const k = R.pick(KIDS), amt = R.pick([20, 50, 80]) * 1e6;
        return {
          caller: { name: "Số không lưu", num: phone(R) },
          steps: [
            { say: `Chị là mẹ cháu ${k} phải không? Tôi là thầy giáo của cháu. Cháu bị ngã ở sân trường, đang đi cấp cứu. Tôi chuyển máy cho bác sĩ.`, choices: [
              { t: "Để tôi gọi cô chủ nhiệm đã.", good: true, fb: "Đúng. Bình tĩnh xác minh qua số đã có." },
              { t: "Cháu đang nằm ở bệnh viện nào vậy?", good: null, to: 1, fb: "Họ sẽ nêu tên một bệnh viện thật. Câu trả lời không chứng minh gì." },
              { t: "Trời ơi, tôi phải làm gì bây giờ?", good: null, to: 1, fb: "Hoảng hốt là điều kẻ gian mong đợi." }] },
            { say: `Cháu cần mổ gấp. Gia đình chuyển ngay ${money(amt)} tạm ứng vào tài khoản này thì bệnh viện mới làm thủ tục.`, choices: [
              { t: "Tôi cúp máy và gọi nhà trường.", good: true, fb: "Chính xác. Bệnh viện cấp cứu trước, thu tiền sau." },
              { t: "Được, tôi chuyển ngay cho anh đây.", good: false, loss: amt, fb: "Bệnh viện không thu viện phí qua tài khoản cá nhân." },
              { t: "Tôi chuyển một nửa trước.", good: false, loss: amt / 2, fb: "Một nửa cũng là mất tiền." }] },
          ],
          explain: "Bệnh viện cấp cứu trước, thu tiền sau, không thu qua tài khoản cá nhân.",
          facts: [{ tool: "Gọi cô chủ nhiệm (số đã lưu)", q: k, a: "⚠️ 'Cháu đang ngồi học bình thường chị ạ.'", bad: true }],
        };
      },
    },
  );

  /* ============ 17 khuôn tin thật chỉ dùng trong bài đo thực nghiệm (test: true) ============
   * Không xuất hiện khi luyện tập, để nhóm trò chơi không luyện trước đúng các tin thật sẽ đo; cùng các khuôn tin thật khác,
   * mỗi nhóm tuổi có ít nhất 30 khuôn để ba lần đo không lặp câu. Mọi tin đều không đòi tiền, mã, cài đặt hay bấm link lạ. */
  const realMsg = (id, cat, diff, g) => ({ id, cat, scam: false, test: true, w: 1, diff, gen: (R) => ({ loss: 0, ...g(R) }) });
  const inApp = (q) => [{ tool: "Kiểm tra nguồn", q, a: "✅ Thông báo hiển thị trong ứng dụng chính thức đã cài từ kho ứng dụng.", bad: false }];
  MSG.push(
    realMsg("t_grade_app", "Giả danh nhà trường", 1, (R) => ({
      ch: "app", sender: "Sổ liên lạc điện tử",
      parts: [`Điểm kiểm tra giữa kỳ môn ${R.pick(["Toán", "Ngữ văn", "Vật lý"])} của em đã được cập nhật: ${R.pick(["7,5", "8,0", "8,5"])}. Phụ huynh và học sinh xem chi tiết trong mục Kết quả học tập.`],
      explain: "Thông báo nằm trong ứng dụng sổ liên lạc của trường, chỉ báo điểm, không đòi gì.", facts: inApp("Sổ liên lạc điện tử"),
    })),
    realMsg("t_uniform_zalo", "Giả danh nhà trường", 2, (R) => ({
      ch: "zalo", sender: `Cô ${R.pick(["Hạnh", "Thu", "Nga"])} – GVCN`, ctx: "Nhóm Zalo lớp do cô chủ nhiệm lập từ đầu năm học.",
      parts: ["Thứ Hai tuần sau trường kiểm tra nề nếp, các em mặc đồng phục và đeo thẻ học sinh. Lớp mình trực tuần nên ", { decoy: "đến sớm 15 phút", why: "Dặn dò bình thường của giáo viên, không liên quan tiền hay thông tin." }, " nhé."],
      explain: "Tin trong nhóm lớp quen thuộc, nội dung là dặn dò nề nếp, không đòi tiền hay mã.", facts: [{ tool: "Hỏi bạn cùng lớp", q: "đồng phục", a: "✅ Cô cũng dặn trên lớp.", bad: false }],
    })),
    realMsg("t_homework_app", "Giả danh nhà trường", 3, () => ({
      ch: "app", sender: "Lớp Học Số",
      parts: ["Bạn còn 2 bài tập chưa nộp: Ngữ văn, Tiếng Anh. ", { decoy: "Hạn nộp 23:00 tối nay", why: "Có hạn chót nhưng là bài tập trong ứng dụng học tập của lớp, không đòi tiền hay mã." }, ". Mở mục Bài tập để nộp."],
      explain: "Nhắc hạn nộp bài trong ứng dụng học tập thầy cô đã cho cài. Có hạn chót không có nghĩa là lừa.", facts: inApp("Lớp Học Số"),
    })),
    realMsg("t_ride_app", "Mua bán trực tuyến", 1, (R) => ({
      ch: "app", sender: "XeNhanh", ctx: "Bạn vừa đặt xe trong ứng dụng XeNhanh để về nhà.",
      parts: [`Tài xế ${R.pick(["Trần Văn H.", "Lê Minh T.", "Phạm Đức A."])} đang đến điểm đón, khoảng 3 phút. Cước ${money(R.pick([28, 32, 41]) * 1000)}, trả tiền mặt khi đến nơi.`],
      explain: "Khớp với chuyến xe bạn vừa đặt, trả tiền khi đến nơi, mọi thứ nằm trong ứng dụng.", facts: inApp("XeNhanh"),
    })),
    realMsg("t_movie_app", "Mua bán trực tuyến", 1, (R) => ({
      ch: "app", sender: "Rạp Sao Xanh", ctx: "Tối qua bạn đặt và thanh toán vé trong ứng dụng của rạp.",
      parts: [`Đặt vé thành công: ghế ${R.pick(["G7, G8", "E5, E6", "H10, H11"])}, suất 19:30 thứ Bảy. Đưa mã vé trong mục Vé của tôi cho nhân viên soát vé.`],
      explain: "Xác nhận đúng đơn bạn đã đặt, không yêu cầu thêm gì.", facts: inApp("Rạp Sao Xanh"),
    })),
    realMsg("t_delivered_app", "Mua bán trực tuyến", 2, (R) => ({
      ch: "app", sender: SHOP.app, ctx: `Hôm qua bạn nhận một đơn hàng đặt trên ${SHOP.app}.`,
      parts: [`Đơn hàng #SV${R.int(100000, 999999)} đã giao thành công. Nếu chưa nhận được hàng, bấm Yêu cầu hỗ trợ trong ứng dụng trong vòng 3 ngày.`],
      explain: "Thông báo trong ứng dụng mua sắm, hỗ trợ cũng nằm trong ứng dụng, không đòi chuyển khoản.", facts: inApp(SHOP.app),
    })),
    realMsg("t_mom_zalo", "Giả danh người thân", 1, () => ({
      ch: "zalo", sender: "Mẹ", ctx: "Số của mẹ đã lưu trong danh bạ từ lâu, mẹ hay nhắn như vậy.",
      parts: ["Tối nay mẹ tăng ca về muộn, cơm canh mẹ để trong tủ lạnh, con hâm lại ăn trước nhé. Nhớ khóa cửa."],
      explain: "Người thân nhắn chuyện thường ngày, không xin tiền, không nhờ làm gì lạ.", facts: [{ tool: "Kiểm tra người gửi", q: "Mẹ", a: "✅ Số đã lưu, cách nhắn quen thuộc.", bad: false }],
    })),
    realMsg("t_friend_notes", "Giả danh người thân", 2, (R) => ({
      ch: "Messenger", sender: `${R.pick(KIDS)} (bạn cùng lớp)`,
      parts: ["Ê mai kiểm tra 15 phút Hóa phải không? Cô dặn ôn bài nào thế, ", { decoy: "chụp giúp tớ trang vở ghi", why: "Nhờ chụp vở ghi bài là chuyện học bình thường, không phải giấy tờ hay mã." }, " với."],
      explain: "Bạn cùng lớp hỏi bài, không vay tiền, không xin mã, không gửi link.", facts: [{ tool: "Hỏi lại trên lớp", q: "kiểm tra Hóa", a: "✅ Đúng là mai có kiểm tra.", bad: false }],
    })),
    realMsg("t_football_zalo", "Giả danh người thân", 2, () => ({
      ch: "zalo", sender: "Nhóm Đá bóng lớp", ctx: "Nhóm bạn trong lớp, bạn ở trong nhóm từ năm lớp 10.",
      parts: ["Chiều thứ Sáu 5h đá ở sân trường nhé, ai đi thì thả tim. Tiền nước ", { decoy: "mỗi đứa tự mang 10 nghìn", why: "Góp tiền mặt khi gặp nhau, không chuyển khoản cho người lạ." }, "."],
      explain: "Hẹn đá bóng trong nhóm bạn quen, tiền góp trả tận tay khi gặp.", facts: [{ tool: "Kiểm tra nhóm", q: "Nhóm Đá bóng", a: "✅ Nhóm bạn cùng lớp từ lâu.", bad: false }],
    })),
    realMsg("t_power_sms", "Giả danh cơ quan nhà nước", 2, (R) => ({
      ch: "sms", sender: "DIENLUC",
      parts: [`Dien luc thong bao: tam ngung cap dien de bao tri luoi dien tu 7h30 den 11h30 ngay thu Nam tai to 3, 4 ${R.pick(WARDS)}. Mong quy khach thong cam.`],
      explain: "Chỉ báo lịch cắt điện, không link, không đòi tiền hay thông tin.", facts: [{ tool: "Tra lịch cắt điện", q: "điện lực", a: "✅ Lịch có trên trang của điện lực.", bad: false }],
    })),
    realMsg("t_post_sms", "Mua bán trực tuyến", 3, (R) => ({
      ch: "sms", sender: "BUUDIEN",
      parts: [`Buu cuc ${R.pick(WARDS)} thong bao: quy khach co 1 buu pham can nhan. Vui long mang CCCD den buu cuc trong gio hanh chinh de nhan. Khong thu phi.`],
      explain: "Mời đến tận bưu cục, mang giấy tờ để đối chiếu tại chỗ, không link, không chuyển khoản.", facts: [{ tool: "Gọi bưu cục (số niêm yết)", q: "bưu phẩm", a: "✅ Có bưu phẩm đứng tên bạn.", bad: false }],
    })),
    realMsg("t_vaccine_zalo", "Giả danh cơ quan nhà nước", 2, (R) => ({
      ch: "zalo", sender: `Trạm Y tế ${R.pick(WARDS)}`, ctx: "Trạm y tế được tổ trưởng thêm vào nhóm Zalo khu phố bạn tham gia nhiều năm.",
      parts: ["Thứ Bảy này trạm y tế tiêm nhắc vắc xin cho trẻ dưới 5 tuổi tại nhà văn hóa, từ 7h30. Mang theo sổ tiêm chủng. Miễn phí."],
      explain: "Thông báo trong nhóm khu phố quen, mời đến tận nơi, miễn phí.", facts: [{ tool: "Hỏi tổ trưởng", q: "tiêm chủng", a: "✅ Tổ trưởng xác nhận lịch tiêm.", bad: false }],
    })),
    realMsg("t_card_sms", "Giả mạo ngân hàng", 3, (R) => {
      const b = R.pick(BANKS);
      return {
        ch: "sms", sender: b.sms,
        parts: ["Ngan hang thong bao: the ghi no cua quy khach het han vao thang 12. Quy khach vui long ", { decoy: "den chi nhanh gan nhat, mang CCCD", why: "Mời đến tận chi nhánh, không xin số thẻ, mã hay mật khẩu qua tin nhắn." }, " de doi the moi mien phi."],
        explain: "Tin thật: từ tên ngân hàng bạn dùng, mời đến chi nhánh, không link, không hỏi mã.", facts: [{ tool: "Xem hạn trên thẻ", q: "thẻ ngân hàng", a: "✅ Thẻ hết hạn tháng 12.", bad: false }],
      };
    }),
    realMsg("t_music_app", "Mua bán trực tuyến", 2, () => ({
      ch: "app", sender: "NhạcVui", ctx: "Bố mẹ đăng ký gói nghe nhạc gia đình cho cả nhà từ năm ngoái.",
      parts: [`Gói Gia đình đã gia hạn thành công, ${money(89000)} trừ vào phương thức thanh toán đã lưu. Hủy gia hạn bất kỳ lúc nào trong Cài đặt > Gói của tôi.`],
      explain: "Gia hạn gói đang dùng, mọi thao tác nằm trong ứng dụng, không link ngoài.", facts: inApp("NhạcVui"),
    })),
    realMsg("t_union_zalo", "Giả danh nhà trường", 2, () => ({
      ch: "zalo", sender: "Bí thư Chi đoàn", ctx: "Bạn bí thư chi đoàn lớp mình, ngồi bàn trên.",
      parts: ["Đoàn trường tổ chức Chủ nhật xanh, dọn vệ sinh công viên sáng Chủ nhật. Bạn nào tham gia đăng ký trực tiếp với mình ở lớp trước thứ Năm, được cộng điểm rèn luyện."],
      explain: "Bạn quen nhắn về hoạt động của trường, đăng ký trực tiếp, không thu tiền.", facts: [{ tool: "Hỏi trên lớp", q: "Chủ nhật xanh", a: "✅ Có thông báo trên bảng tin trường.", bad: false }],
    })),
    realMsg("t_game_login", "Chiếm đoạt tài khoản", 3, () => ({
      ch: "app", sender: "Đảo Phiêu Lưu",
      parts: ["Tài khoản của bạn vừa đăng nhập trên thiết bị mới (iPhone). Nếu không phải bạn, vào Cài đặt > Bảo mật trong game để đăng xuất khỏi mọi thiết bị."],
      explain: "Cảnh báo nằm trong game, hướng dẫn tự vào cài đặt, không link, không xin mã.", facts: inApp("Đảo Phiêu Lưu"),
    })),
    realMsg("t_scholar_app", "Trúng thưởng, quà tặng", 3, () => ({
      ch: "app", sender: "Sổ liên lạc điện tử",
      parts: ["Chúc mừng em được nhận ", { decoy: "học bổng khuyến khích học tập", why: "Tin vui nhưng đến từ ứng dụng của trường và không đòi phí." }, " học kỳ I. Học bổng trao tại buổi chào cờ thứ Hai, em không cần làm thủ tục hay nộp khoản phí nào."],
      explain: "Tin vui từ kênh chính thức của trường, trao trực tiếp, không bắt nộp phí để nhận.", facts: inApp("Sổ liên lạc điện tử"),
    })),
  );

  export { MSG, CALL, money };

