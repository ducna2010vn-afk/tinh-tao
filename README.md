# CyberSafe

Trò chơi luyện nhận diện lừa đảo trực tuyến cho mọi lứa tuổi, giao diện theo kiểu app Duolingo. Đề tài KHKT 2026, THPT chuyên Ngoại ngữ.

Trang thật: https://cybersafe.ai4education.tech, chạy trên máy chủ QCV từ 16/12/2026 (Docker + Redis; xem [trien-khai/README.md](trien-khai/README.md)). Cập nhật bằng cách gắn tag `v…`. DNS ở Hostinger (domain `ai4education.tech` được chia sẻ từ tài khoản khác, nên API DNS của Hostinger không sửa được, phải sửa trong hPanel). Thư gửi từ `no-reply@cybersafe.ai4education.tech` qua Resend.

## Chạy trên máy

```bash
npm install
npm run dev        # http://localhost:3000
npm run check      # kiểm tra dữ liệu câu hỏi và khuôn sinh ngẫu nhiên
```

## Có gì

- **Học** (`/`): lộ trình 6 chương (Ở nhà, Ngân hàng, Mua sắm, Gia đình, Mạng xã hội, Kiếm tiền). Mỗi chương có 4 bài, 1 rương và 1 bài trùm. Mở khóa lần lượt. Câu sai sẽ quay lại cuối bài, có 5 tim.
- **Thử thách** (`/thu-thach`): chơi tới khi thua, lấy điểm cao nhất. Có 3 chế độ: *Một mạng*, *Ba mạng*, *Ví tiền và Uy tín* (bỏ lọt lừa đảo thì mất tiền, nghi ngờ nhầm tình huống thật thì mất uy tín).
- **Hồ sơ** (`/ho-so`): chuỗi ngày, KN, độ chính xác theo chủ đề, cài đặt (cỡ chữ, âm thanh, đọc to).
- **5 dạng câu hỏi:**
  - Trắc nghiệm và tình huống rẽ nhánh
  - Đúng/Sai
  - Sắp xếp các bước
  - Soi màn hình (chạm vào chi tiết đáng ngờ)
  - Lướt hộp thư (thật hay lừa)
  - Cuộc gọi nóng nhiều lượt

## Nội dung

- `app/data/questions.json`: 39 câu (36 câu theo 11 nhóm N1–N11 và 3 câu đối chứng C1–C3), chuyển từ báo cáo *KQ tổng hợp tình huống và bộ câu hỏi lừa đảo trực tuyến*. Giữ nguyên bối cảnh, đáp án, phản hồi và nguồn.
- `app/utils/templates.js`: 39 khuôn tin nhắn và 8 khuôn cuộc gọi, sinh biến thể ngẫu nhiên có seed, lọc theo nhóm tuổi.
- `app/data/cases.json`: 790 tình huống dựng từ 747 kịch bản bản án (*Kich-ban-theo-loai-game.md*): 512 rẽ nhánh (hội thoại, giấy tờ), 135 tin nhắn soi dấu hiệu (hộp thư, link), 100 trắc nghiệm an toàn thiết bị, 43 câu sắp xếp thủ đoạn. Trường `src` giữ mã bản án. Đã thay tên người, thương hiệu, tên miền bằng tên hư cấu. Thủ đoạn nhạy cảm (lừa tình, cờ bạc, chạy án…) chỉ hiện cho người lớn (`aud`). Sửa thẳng file này rồi chạy `npm run check`.
- `app/data/scenarios.json`: 8 tình huống rẽ nhánh lấy từ báo cáo.
- `app/utils/bosses.js`: 6 ải trùm (mỗi chương một kịch bản nhiều bước, có đồng hồ và thanh áp lực). Mọi thương hiệu, số điện thoại, tên miền đều là hư cấu.

## Trang khác

- `/chao`: lần đầu mở, chọn nhóm tuổi và đồng ý góp dữ liệu (chỉ từ 18 tuổi).
- `/choi?che-do=on-tap`: ôn lại các câu từng sai (từ trang Thử thách).
- `/giai-lao`: mini game ở rương (luân phiên theo chương): Gác cổng tên miền, Lướt thông báo.
- `/hoi#...`: trang người thân mở từ link "Gọi người thân" trong bài.
- `/admin`: tổng quan, đường cong học, so sánh nhóm (H, F, d′, c), phân tích câu (độ khó p, độ phân biệt), người chơi; xuất 4 bộ dữ liệu dạng CSV hoặc SPSS `.sav` (mở thẳng bằng SPSS 27, đã có nhãn tiếng Việt, nhãn giá trị, thang đo).
- Pre-test / Mid-test / Post-test: tài khoản tham gia nghiên cứu làm Pre-test trước khi chơi, Mid-test sau 7 ngày, Post-test sau 14 ngày (tính từ lúc nộp Pre). Đề KT Mid/Post ở `app/data/kt-mid-post.json`, đáp án chỉ ở `server/utils/pretest.ts`. Tab Pre / Mid / Post ở `/admin` có thống kê mô tả, ANOVA đo lặp, t cặp, Wilcoxon, độ tin cậy, phân tích câu; tab Giải thích nói ý nghĩa từng số.

## Tài khoản, thưởng, chatbot

- **Tài khoản** (thẻ ở trang Hồ sơ): email + mật khẩu (băm scrypt). Tạo tài khoản và quên mật khẩu đều qua mã 6 số gửi tới email (Resend, cần `NUXT_RESEND_KEY` và `NUXT_MAIL_FROM`; máy dev chưa có khóa thì mã in ra log). Đã đăng nhập: bài mở dần theo thứ tự, tiến độ lưu trên máy chủ và gộp giữa các máy. Không đăng nhập: mọi bài mở sẵn, rương mở khi xong các bài trước nó trong chương.
- **Nhân đôi điểm 10 phút**: tặng khi làm tốt (không sai hoặc đúng từ 80%) — chắc chắn ở bài tốt đầu tiên trong ngày, sau đó thỉnh thoảng (20%). Có màn chúc mừng riêng và chip đếm ngược ×2 trên thanh trên cùng.
- **Hỏi Ớt** (góc phải dưới, ở các tab chính): chatbot dùng Gemini qua `/api/chat`, khóa API chỉ ở máy chủ (`NUXT_GEMINI_API_KEY`, lấy miễn phí ở aistudio.google.com/apikey). Mô hình mặc định `gemini-3.5-flash-lite`, đổi bằng `NUXT_GEMINI_MODEL`. Giới hạn mỗi IP 40 câu/phút, 300 câu/ngày; cả trang 1.000 câu/ngày.
- **Desktop** (từ 1024px): thanh điều hướng bên trái; từ 1200px thêm cột phải (chuỗi ngày, KN, tài khoản, ôn câu sai, mẹo hôm nay).

## Đưa lên môi trường thật (bảo mật)

- `NUXT_SESSION_PASSWORD`: chuỗi ngẫu nhiên ≥ 32 ký tự (thiếu thì đăng nhập không chạy).
- `NUXT_TRUST_PROXY=1`: chỉ đặt khi chạy sau proxy ghi đè `x-forwarded-for` (Caddy, Nginx). Để trống thì giới hạn tần suất tính theo địa chỉ kết nối, không ai giả IP được.
- `NUXT_ADMIN_PASSWORD`: ≥ 10 ký tự. Mật khẩu ngắn như `admin` chỉ dùng được khi chạy thử (`npm run dev`); bản build sẽ từ chối đăng nhập admin.
- Đã có: header bảo mật (CSP, chống nhúng iframe, HSTS…), giới hạn số lần gọi cho mọi API ghi dữ liệu, chặn thân yêu cầu > 400 KB, cookie phiên httpOnly + SameSite, thoát HTML ở mọi chỗ hiển thị dữ liệu người dùng, chống chèn công thức khi xuất CSV.
- Bộ đếm `localLimit` nằm trong RAM của tiến trình. Bản thật chạy một tiến trình, kho `data` là Redis trên máy chủ (qua cổng REST kiểu Upstash). Muốn chạy nhiều tiến trình thì phải chuyển hết bộ đếm sang Redis trước.
- Link nhờ người thân (`/h/<mã>`) hết hạn sau 30 ngày; ảnh xem trước ở `public/og-hoi.png`.

## Dữ liệu

Tiến độ lưu trong `localStorage`. Người chơi từ 18 tuổi đồng ý thì nhật ký quyết định được gửi lô về `POST /api/events`, lưu ở kho `data` của Nitro: Redis trên máy chủ ở bản thật, `.data/kv` khi chạy máy.

Đặt mật khẩu admin: chép `.env.example` thành `.env`, điền `NUXT_ADMIN_PASSWORD` và `NUXT_SESSION_PASSWORD` (ít nhất 32 ký tự).

## Kiểm thử

- `node scripts/check-data.mjs`: kiểm bộ đề, khuôn, ải trùm, công thức d′, cấu trúc file `.sav`.
- `scripts/bot.js`: bot tự chơi trong trình duyệt (chơi ngẫu nhiên hoặc đi tới màn thắng) để dò lỗi kẹt/lỗi giao diện.
- Vẹt Ớt: `python scripts/vet3d/dung.py` (cần `pip install bpy==5.3.1 scikit-image pillow`, Python 3.13) render từng bộ phận ra `app/assets/vet/`, rồi `node scripts/make-vet-anh.mjs` xuất ảnh tĩnh, icon app, ảnh email. Xem đủ trạng thái ở `/xem-hoat-anh?f=vet` khi chạy dev. Người trong phim và hải tặc: `dung_nguoi.py`, `dung_hai_tac.py`. Chi tiết: [docs/redesign/OT.md](docs/redesign/OT.md).
