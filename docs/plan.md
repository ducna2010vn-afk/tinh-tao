# Kế hoạch đợt 3: đăng nhập bằng mã xác minh, tình huống rẽ nhánh, sửa trắc nghiệm

Cập nhật 11/11/2026. Mốc mã nguồn: commit `4ec2671` (đã đẩy lên GitHub).
Cách làm từng bước nằm ở [implement.md](implement.md). Ảnh thiết kế nằm ở [ke-hoach/](ke-hoach/).

Chưa làm phần nào trong kế hoạch này. Người dùng duyệt xong mới bắt đầu.

## 1. Những điều người dùng đã chốt

1. Bỏ đăng nhập Google và đăng nhập bằng tên người dùng. Chỉ còn số điện thoại + mật khẩu và email + mật khẩu.
2. Đăng ký theo kiểu các trang lớn: nhập số điện thoại hoặc email, sang màn hình nhập mã 6 số, nhập đủ 6 số là tự kiểm tra, không cần bấm nút.
3. Thêm dạng câu "tình huống rẽ nhánh" lấy từ các tình huống trong báo cáo docx: 2-3 tầng, mỗi tầng 4 lựa chọn, chơi như game, chữ trên nút ngắn.
4. Avatar nhân vật dùng ảnh người dùng gửi (`public/avatars/nguoi-trong.png`). Màu nền sau avatar lấy theo bảng màu đang chọn.
5. Show, don't tell: màn giới thiệu chỉ ghi "cháu nội", không ghi tên. Tên "Minh Nguyễn" chỉ hiện trong khung chat Zalo, như ngoài đời.
6. Tin nhắn luôn vẽ theo giao diện Zalo. Cuộc gọi luôn vẽ theo màn hình gọi của iPhone.
7. Trắc nghiệm: mỗi phương án 8-13 chữ. Đề bài cho thêm bối cảnh nhưng vẫn gọn, câu trọn vẹn, đọc tự nhiên.
8. Mọi chữ viết ra (giao diện, tài liệu, nội dung câu hỏi) đi qua quy tắc của skill humanizer.

## 2. Ảnh thiết kế

| Ảnh | Nội dung |
|---|---|
| `ke-hoach/1-dang-ky.png` | 4 màn đăng ký: nhập SĐT/email, nhập mã 6 ô, đặt tên + mật khẩu, xong |
| `ke-hoach/2-branching.png` | 4 màn rẽ nhánh: giới thiệu có avatar, chat Zalo, cuộc gọi iPhone, kết thúc có bản đồ đường đi |
| `ke-hoach/3-so-do-nhanh.png` | Cây nhánh mẫu của tình huống Q7.1 (bà Tư và "cháu nội") |
| `ke-hoach/4-trac-nghiem.png` | Một câu trắc nghiệm mẫu: đề 51 chữ, 4 phương án 12/12/12/13 chữ, đáp án đúng 12 chữ |
| `ke-hoach/tham-khao-zalo.png` | Ảnh chụp Zalo thật người dùng gửi, dùng làm chuẩn khi vẽ |

## 3. Đăng nhập và đăng ký

### 3.1 Vì sao chọn mã xác minh 6 số

Mã gửi về email hoặc điện thoại chứng minh người dùng giữ được địa chỉ đó, nên quên mật khẩu vẫn lấy lại được. Người lớn tuổi quen cách này vì ngân hàng và Zalo đều làm vậy. Cũng vì thế trò chơi có dịp dạy luôn: màn nhập mã luôn có dòng "Tỉnh Táo không bao giờ gọi điện hỏi mã này".

### 3.2 Luồng màn hình

Đăng ký (4 bước, xem `1-dang-ky.png`):

1. Nhập số điện thoại hoặc email trong một ô. Có tab "Số điện thoại / Email". Tab số điện thoại có ô cố định `+84`.
2. Nhập mã. 6 ô vuông, nhập đủ 6 số là tự gửi đi kiểm tra. Có đếm ngược "Gửi lại mã sau 0:59", nút "Đổi số khác". Mã sai thì 6 ô rung và đỏ, xóa trắng, con trỏ về ô đầu.
3. Đặt tên hiển thị và mật khẩu (ít nhất 8 ký tự, có thanh độ mạnh, nút hiện/ẩn).
4. Xong. Vẹt Ớt vẫy cánh, tiến độ đang chơi khi chưa đăng nhập được gộp vào tài khoản.

Đăng nhập: một màn, ô SĐT hoặc email + mật khẩu. Có link "Quên mật khẩu?".

Quên mật khẩu: nhập SĐT/email → nhập mã 6 số → đặt mật khẩu mới → tự đăng nhập.

### 3.3 Ô nhập mã

Theo hướng dẫn của Twilio và Apple: dùng một ô input thật, vẽ 6 ô vuông chồng lên trên.

```html
<input type="text" inputmode="numeric" autocomplete="one-time-code"
       maxlength="6" pattern="\d{6}" aria-label="Mã xác minh 6 số">
```

Cách này giữ được tự điền mã từ SMS trên iPhone/Android và dán cả 6 số một lần. Trên Android Chrome có thể thêm WebOTP API (`navigator.credentials.get({ otp })`), không bắt buộc.

### 3.4 Gửi mã

| Kênh | Dịch vụ | Chi phí | Điều kiện |
|---|---|---|---|
| Email | Resend | Miễn phí 3.000 thư/tháng | Xác thực tên miền gửi |
| Điện thoại, rẻ nhất | Zalo ZNS | Khoảng 300đ/tin | Zalo OA đã xác thực, mẫu tin được duyệt |
| Điện thoại, dự phòng | SMS brandname (eSMS, SpeedSMS) | Khoảng 500-800đ/tin | Đăng ký brandname với nhà mạng |
| Máy phát triển | In mã ra log máy chủ | 0đ | Chỉ khi `import.meta.dev` |

Mỗi kênh là một hàm `send(to, code)` trong `server/utils/otp-send.ts`. Chưa có khóa nào thì kênh đó báo "chưa cấu hình" và giao diện ẩn tab tương ứng. Trong môi trường dev, mã in ra log để thử.

### 3.5 Quy tắc mã và bảo mật

- Mã 6 số ngẫu nhiên (`crypto.randomInt`), hết hạn sau 10 phút, sai 5 lần thì hủy, gửi lại sau 60 giây, tối đa 5 mã mỗi giờ cho một địa chỉ và 20 mã mỗi giờ cho một IP.
- Chỉ lưu băm của mã (SHA-256 với salt), so sánh bằng `timingSafeEqual`.
- Số điện thoại chuẩn hóa về `+84xxxxxxxxx`. Chấp nhận đầu 03, 05, 07, 08, 09 (10 số) và dạng `+84`/`84`.
- Email chuẩn hóa: cắt khoảng trắng, chữ thường, kiểm tra định dạng đơn giản.
- `uid` của tài khoản là băm của địa chỉ đã chuẩn hóa. SĐT/email lưu riêng ở `users:<uid>`, không bao giờ đi vào dữ liệu nghiên cứu hay file SPSS.
- Thông báo lỗi chung chung để không lộ địa chỉ nào đã có tài khoản. "Đăng ký" với địa chỉ đã có vẫn gửi mã, nhưng mã đó dẫn sang đặt lại mật khẩu.
- Nhập mã đúng thì máy chủ trả một vé (`ticket`) dùng một lần, sống 15 phút, để hoàn tất đăng ký hoặc đổi mật khẩu.
- Giữ nguyên cookie phiên `tt-user` (httpOnly, sameSite lax, secure khi chạy thật) và băm mật khẩu scrypt đang có.

### 3.6 Gỡ bỏ

- `server/api/auth/google.post.ts`, `server/api/auth/register.post.ts`
- Phần Google GSI trong `AccountCard.vue`, hàm `google()` và `register()` trong `useAccount.ts`
- `public.googleClientId` trong `nuxt.config.ts`, các host Google trong CSP, dòng Google trong `.env.example`
- Tài khoản tên người dùng cũ: chỉ có tài khoản thử trên máy, xóa `.data/kv/users*` khi chuyển.

## 4. Tình huống rẽ nhánh

### 4.1 Trải nghiệm

Người chơi đóng vai nạn nhân trong một câu chuyện ngắn. Mỗi tầng là một khoảnh khắc (tin nhắn đến, cuộc gọi đến) với 4 nút hành động ngắn. Chọn xong, câu chuyện rẽ theo lựa chọn đó. Sau 2-3 tầng là một kết thúc. Không có "đúng/sai" hiện ngay trên từng nút. Hậu quả hiện ra qua diễn biến tiếp theo và qua hai thanh đo.

Hai thanh đo ở đầu màn:

- Ví: số tiền còn lại, tụt khi chuyển tiền hoặc lộ thông tin.
- Bình tĩnh: tụt khi bị giục, bị dọa; tăng khi người chơi dừng lại kiểm tra.

Bốn loại kết thúc:

| Loại | Ý nghĩa | Vẹt Ớt |
|---|---|---|
| An toàn | Nhận ra và chặn đúng cách | happy |
| Thoát hiểm | Suýt mắc, kịp dừng | surprised |
| Mất tiền | Đã chuyển tiền | sad |
| Mất tài khoản | Lộ OTP, mật khẩu, cài app lạ | sad |

Màn kết thúc có bản đồ nhỏ đường người chơi đã đi, dòng "Đã mở 1/4 kết thúc" và nút "Chơi lại nhánh khác". Kết thúc đã mở lưu trong `state.endings`.

### 4.2 Màn giới thiệu

Avatar `nguoi-trong.png` (nền trong suốt) đặt trên hình tròn tô màu lấy từ biến CSS `--brand` của bảng màu đang chọn, pha nhạt bằng `color-mix(in oklab, var(--brand) 22%, var(--card))`. Bên dưới một dòng ngắn đặt bối cảnh: "Bà Tư, 68 tuổi, ở Huế. Điện thoại vừa rung: tin nhắn mới từ cháu nội." Không ghi tên người gửi.

### 4.3 Giao diện Zalo (component mới `ZaloChat.vue`)

Bám theo `tham-khao-zalo.png`:

- Thanh trên màu xanh Zalo chuyển sắc (`#0068ff` → `#0091ff`), mũi tên quay lại, tên liên hệ ("Minh Nguyễn"), ba biểu tượng gọi thoại, gọi video, danh sách.
- Nền khung chat xám xanh nhạt `#e2e9f1`.
- Tin đến: bong bóng trắng bo 12px, avatar tròn nhỏ bên trái ở tin đầu của mỗi cụm. Tin đi: bong bóng xanh nhạt `#e5efff` bên phải.
- Mốc giờ dạng chip xám ở giữa: "15:34 Hôm nay".
- Thanh dưới: biểu tượng sticker, ô "Tin nhắn", dấu ba chấm, micro, ảnh. Ở tầng có lựa chọn, thanh dưới được thay bằng 4 nút hành động.
- Tin hiện dần từng cái, có hiệu ứng "đang soạn tin..." trước mỗi tin đến.

Dùng lại cho: tin nhắn trong tình huống rẽ nhánh, và dần thay giao diện tin nhắn chung ở `PhoneScene.vue`/`QInbox.vue` khi tin đó là Zalo.

### 4.4 Cuộc gọi

Dùng lại `CallScreen.vue` (đã là giao diện gọi iPhone). Thêm prop `avatar` để hiện ảnh nhân vật thay chữ cái đầu khi cần.

### 4.5 Mô hình dữ liệu

File `app/data/scenarios.json`. Kiểu TypeScript ở `app/utils/scenario.ts`:

```ts
type Beat =
  | { t: 'zalo'; from: 'them' | 'me'; text: string; img?: string }
  | { t: 'call'; say: string }          // lời người gọi trên màn iPhone
  | { t: 'sms'; from: string; text: string }
  | { t: 'note'; text: string }         // dòng kể chuyện ngắn, in nghiêng
type Choice = { label: string; to: string; wallet?: number; calm?: number; flag?: 'safe' | 'risky' | 'fatal' }
type Node = { id: string; screen: 'zalo' | 'call'; beats: Beat[]; choices: Choice[] }
type End = { id: string; type: 'safe' | 'escape' | 'money' | 'account'; title: string; text: string; lesson: string }
type Scenario = {
  id: string; code: string; chapter: number; title: string
  intro: string; who: { role: string; name: string; avatar: string }
  wallet: number; nodes: Node[]; ends: End[]
}
```

`to` trỏ tới `id` của một `Node` hoặc một `End`. Ràng buộc kiểm ở `check-data`: mỗi node đúng 4 lựa chọn, nhãn tối đa 8 chữ, mọi đường đi kết thúc sau 2-3 lựa chọn, mọi node và end đều tới được, mỗi kịch bản có đủ 4 loại kết thúc nếu nội dung cho phép (ít nhất 3).

### 4.6 Tám kịch bản từ báo cáo

| Mã | Tình huống | Nhân vật | Chương | Màn chính |
|---|---|---|---|---|
| Q5.1 | Shipper giả, hoàn tiền qua mã QR | anh Nam | 1 Ở nhà | Zalo + gọi |
| Q1.1 | "Công an" báo liên quan rửa tiền | ông Bình | 2 Ngân hàng | Gọi |
| Q2.3 | Vay tiền online, "phí sửa lỗi hồ sơ" | cô Lan | 2 Ngân hàng | Zalo |
| Q8.2 | "Hải quan" thu thuế quà tặng | ông Hùng | 3 Mua sắm | Gọi + Zalo |
| Q7.1 | "Cháu" xin 20 triệu qua Zalo | bà Tư, cháu Minh Nguyễn | 4 Gia đình | Zalo |
| Q9.3 | Cài file .apk, cấp quyền Trợ năng | chị Hoa | 5 Mạng xã hội | Zalo |
| Q3.3 | Việc nhẹ lương cao, làm nhiệm vụ | bạn Tuấn | 6 Kiếm tiền | Zalo |
| Q4.3 | Sàn vàng online | bà Mai | 6 Kiếm tiền | Zalo |

Nội dung từng tình huống lấy từ báo cáo docx (đã trích ra `sit.txt` trong scratchpad, xem implement.md). Không sửa file docx.

### 4.7 Vị trí trong khóa học

Nút 3 của mỗi chương ("Xử lý tình huống") đổi thành: 1 kịch bản rẽ nhánh của chương đó, sau đó 2 câu trắc nghiệm. Chương có 2 kịch bản thì luân phiên theo lần chơi. Thêm mục "Kết thúc đã mở" trong hồ sơ.

### 4.8 Ghi dữ liệu nghiên cứu

Mỗi lựa chọn ghi một sự kiện `decision` với `kind: 'branch'`, `item: '<scenario>/<node>'`, `scam: true`, `correct` = lựa chọn có `flag: 'safe'`, `fatal` = `flag: 'fatal'`, `rtMs`. Kết thúc ghi sự kiện `branch-end` với loại kết thúc. Thêm `'branch'` vào `KINDS`/`KIND_LABEL` trong `server/utils/analysis.js`; bộ dữ liệu SPSS tự có biến `acc_branch`. Trang admin thêm bảng "kết thúc theo kịch bản".

## 5. Sửa trắc nghiệm

### 5.1 Quy tắc

| Quy tắc | Ngưỡng |
|---|---|
| Độ dài phương án | 8-13 chữ |
| Chênh lệch dài nhất và ngắn nhất trong một câu | Tối đa 3 chữ |
| Đáp án đúng | Không được là phương án dài nhất duy nhất, cũng không là ngắn nhất duy nhất |
| Phương án nhiễu | Lỗi người thật hay mắc, sát với đáp án, không vô lý |
| Đề bài | 2-3 câu, khoảng 30-50 chữ, có ai, ở đâu, chuyện gì vừa xảy ra |
| Nút trong rẽ nhánh và cuộc gọi | Tối đa 8 chữ, là hành động |
| Vị trí đáp án đúng | Xáo khi chơi; trong dữ liệu giữ cân bằng A/B/C/D |

### 5.2 Hiện trạng (đã đo)

- Trắc nghiệm trong ngân hàng câu: 27/33 câu có phương án dài hơn 10 chữ, phần lớn 14-22 chữ. Đáp án đúng là phương án dài nhất duy nhất ở 3 câu, ngắn nhất duy nhất ở 5 câu.
- Cuộc gọi và ải trùm: 42 bước, 124 lựa chọn, 17 lựa chọn dài hơn 10 chữ. 32/42 bước có đáp án đúng là lựa chọn dài nhất. Đây là chỗ cần sửa nhiều nhất, vì người chơi đoán được bằng mắt.
- Vị trí đáp án đúng đã cân bằng (8/7/6/8).

### 5.3 Cách làm

1. Thêm kiểm tra vào `scripts/check-data.mjs` (đếm chữ bằng tách khoảng trắng). Chạy để ra danh sách câu vi phạm.
2. Viết lại theo lô 5 câu: Qwen viết nháp, Claude sửa và duyệt từng câu. Giữ nguyên `id` để dữ liệu nghiên cứu cũ còn khớp.
3. Xuất bảng trước/sau ra `docs/doi-chieu-cau-hoi.md` để người dùng cập nhật báo cáo docx bằng tay.
4. Lựa chọn trong cuộc gọi rút về tối đa 8 chữ, đáp án đúng không còn dài nhất.

## 6. Các giai đoạn

| Giai đoạn | Việc | Xong khi |
|---|---|---|
| A. Đăng nhập | API mã xác minh, 3 luồng, màn OTP, gỡ Google | Đăng ký bằng email và SĐT chạy được trên dev (mã in ở log), dán 6 số tự qua, sai 5 lần bị khóa, build production qua, không còn chữ "google" trong mã (trừ Gemini) |
| B. Khung rẽ nhánh | `ZaloChat.vue`, `QBranch.vue`, kiểu dữ liệu, check-data, Q7.1 làm mẫu | Chơi Q7.1 từ đầu tới cả 4 kết thúc, thanh đo chạy, bot chơi qua được |
| C. Nội dung rẽ nhánh | 7 kịch bản còn lại, gắn vào nút 3 | check-data qua cho cả 8, mỗi chương có kịch bản |
| D. Trắc nghiệm | Viết lại câu vi phạm, bảng đối chiếu | check-data không còn vi phạm độ dài |
| E. Nghiên cứu | Ghi sự kiện, admin, SPSS | File .sav mở được, có biến `acc_branch` |
| F. Hoàn thiện | Giao diện tối, chữ to, bàn phím, đọc màn hình | Bot chạy hết khóa không kẹt, commit và đẩy |

Thứ tự đề xuất: A, B, D, C, E, F. D làm trước C vì quy tắc độ dài viết xong sẽ áp luôn cho nút của kịch bản.

## 7. Rủi ro

- Qwen chạy trên máy 24GB dễ bị bộ bảo vệ bộ nhớ của oMLX dừng giữa chừng khi phiên dài. Giao việc nhỏ, một file mỗi lần, luôn đọc lại kết quả. Không tắt `prefill_memory_guard`.
- Gửi SMS/ZNS thật cần đăng ký và tốn tiền. Bản thi có thể chỉ bật email, SĐT để chế độ dev hoặc ẩn tab.
- Xcode chưa đồng ý giấy phép nên `git` và `python3` mặc định báo lỗi. Tạm dùng `export DEVELOPER_DIR=/Library/Developer/CommandLineTools`. Người dùng sửa hẳn bằng `sudo xcodebuild -license accept`.
- Viết lại câu hỏi làm lệch số liệu so với lần thu trước. Giữ `id`, ghi ngày đổi vào bảng đối chiếu.
