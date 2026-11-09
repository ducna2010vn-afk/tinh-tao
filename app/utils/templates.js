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

  const BANKS = [
    { name: "Ngân hàng ABC", sms: "ABCBank", base: "abcbank", domain: "abcbank.com.vn" },
    { name: "Ngân hàng Sao Việt", sms: "SaoVietBank", base: "saovietbank", domain: "saovietbank.com.vn" },
    { name: "Ngân hàng Hồng Hà", sms: "HongHaBank", base: "honghabank", domain: "honghabank.com.vn" },
  ];
  const SHOP = { app: "ShopVui", ship: "Giao Nhanh 24h", domain: "shopvui.vn" };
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
  const tld = (R) => R.pick(["top", "xyz", "cc", "vip", "online", "info"]);

  function fakeDomain(R, b) {
    return R.pick([
      `${b.base}-capnhat.${tld(R)}`,
      `${b.domain}.${R.pick(["xacminh-tk", "hotro-kh", "secure-id"])}.${tld(R)}`,
      `${b.base.replace("n", "m")}.com.vn`,
      `${b.base}.vn-${R.pick(["sinhtrachoc", "eid", "xacthuc"])}.com`,
    ]);
  }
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
          ch: "app", sender: "Ứng dụng VNeID (thông báo trong ứng dụng)",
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
          ch: "zalo", sender: "Trợ lý Chuyên gia (nhóm Học đầu tư)",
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
                { t: "Trời ơi, tôi có làm gì đâu! Giờ tôi phải làm sao?", good: null, to: 1, fb: "Bạn đang bị cuốn vào kịch bản. Hãy để ý các yêu cầu tiếp theo." },
                { t: `Tôi sẽ lên trụ sở công an xã/phường làm việc trực tiếp. Chào anh.`, good: true, fb: "Chuẩn! Công an làm việc bằng giấy mời, giấy triệu tập hoặc gặp trực tiếp, không xử lý vụ án qua điện thoại." },
                { t: "Anh đọc số hiệu cho tôi kiểm tra.", good: null, to: 1, fb: "Số hiệu, tên tuổi đều bịa được. Hỏi thêm không giúp xác minh." },
              ],
            },
            {
              say: `Đây là vụ án bí mật, ${e.g} không được kể với ai, kể cả con cháu. Để chứng minh trong sạch, ${e.g} chuyển ${money(amt)} vào tài khoản tạm giữ ${acc} của cơ quan điều tra. Điều tra xong sẽ trả lại.`,
              choices: [
                { t: "Vâng, tôi chuyển ngay.", good: false, fatal: true, loss: amt, fb: `Bạn đã mất ${money(amt)}. Không có "tài khoản tạm giữ" nào nhận tiền qua điện thoại.` },
                { t: "Tôi chuyển trước một nửa được không?", good: false, loss: Math.round(amt / 2), fb: "Chuyển một phần vẫn là mất tiền – và kẻ gian sẽ đòi tiếp." },
                { t: "Tôi cúp máy, gọi cho con và đến công an xã/phường hỏi.", good: true, fb: "Đúng! Lời dặn 'không được kể với ai' là để cô lập bạn. Kể với người thân là cách phá kịch bản nhanh nhất." },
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
                { t: "Không phải tôi! Hủy giúp tôi với.", good: null, to: 1, fb: "Bạn đang bị cuốn vào. Hãy chú ý yêu cầu tiếp theo." },
                { t: "Để tôi tự gọi lại số tổng đài in sau thẻ.", good: true, fb: "Chuẩn! Tự gọi lại số bạn có sẵn là cách xác minh tốt nhất." },
              ],
            },
            {
              say: "Vâng, hệ thống vừa gửi mã OTP về máy mình. Anh/chị đọc giúp em 6 số để em hủy giao dịch ạ. Nhanh giúp em kẻo giao dịch thành công.",
              choices: [
                { t: "Đọc mã OTP cho nhân viên.", good: false, fatal: true, loss: amt, fb: "OTP là chìa khóa giao dịch. Đọc OTP = cho kẻ gian chuyển tiền đi. Ngân hàng KHÔNG BAO GIỜ xin OTP." },
                { t: "Không đọc OTP. Cúp máy, tự gọi số in sau thẻ.", good: true, fb: "Đúng! Bất kỳ ai xin OTP đều là kẻ gian." },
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
              { t: "Tôi cúp máy rồi tự gọi lại số in sau thẻ để khóa.", good: true, fb: "Rất tốt – cách này luôn an toàn, kể cả khi cuộc gọi là thật." },
              { t: "Lừa đảo! Chặn số luôn.", good: false, trust: 20, loss: amt, fb: "Lần này là tổng đài thật đang báo thẻ bị dùng trái phép. Chặn và bỏ qua khiến bạn mất tiền. Cách an toàn mà không bỏ lỡ: tự gọi lại số in sau thẻ." },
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
              { t: `Cảm ơn, tôi sẽ mang giấy hẹn đến trụ sở để nhận.`, good: true, fb: "Hợp lý: không đòi tiền, không link, mời đến TRỤ SỞ trực tiếp – bạn tự kiểm chứng được khi đến nơi." },
              { t: "Lừa đảo! Chặn số luôn, không đi đâu cả.", good: false, trust: 15, fb: "Cuộc gọi này không đòi tiền hay thông tin gì, chỉ mời đến trụ sở – đến tận nơi là cách kiểm chứng an toàn. Nghi ngờ mọi thứ khiến bạn bỏ lỡ việc thật." },
              { t: "Anh chuyển giấy hẹn qua Zalo cho tôi được không?", good: null, fb: "Không cần thiết: đến trụ sở với giấy hẹn bạn đang giữ là đủ." },
            ],
          }],
          explain: "Cuộc gọi thật: không yêu cầu tiền, OTP, cài ứng dụng; mời đến trụ sở công an xã/phường (cấp đang hoạt động).",
          facts: [{ tool: "Gọi công an xã/phường (số niêm yết)", q: w, a: "✅ Xác nhận có thông báo nhận CCCD.", bad: false }],
        };
      },
    },
  ];

  /* Danh sách tên miền cho mini game "Chém link" */
  function linkPool(R) {
    const b = R.pick(BANKS);
    return R.chance(0.45)
      ? { text: R.pick([b.domain, SHOP.domain, "dichvucong.gov.vn", "vneid.gov.vn"]), bad: false }
      : { text: R.pick([fakeDomain(R, b), `vneid-capnhat.${tld(R)}`, `shopvui-sale.${tld(R)}`, `dichvucong.gov.vn.${R.pick(["hotro", "nopphat"])}.${tld(R)}`]), bad: true };
  }

  export { MSG, CALL, linkPool, money };

