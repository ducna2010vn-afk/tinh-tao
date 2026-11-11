# Kế hoạch đợt 3: đăng nhập bằng mã xác minh, tình huống rẽ nhánh, sửa trắc nghiệm

Cập nhật 11/11/2026 sau góp ý lần 2 của người dùng. Cách làm từng bước ở [implement.md](implement.md). Ảnh trong [ke-hoach/](ke-hoach/) chỉ để tham khảo bố cục; giao diện Zalo và iPhone có sẵn trong mã mới là chuẩn.

## 1. Những điều người dùng đã chốt

1. Bỏ đăng nhập Google và đăng nhập bằng tên người dùng. Chỉ còn email + mật khẩu và số điện thoại + mật khẩu.
2. Làm email trước vì miễn phí. Số điện thoại tạm hoãn, vẫn phải chọn giải pháp (mục 3.1).
3. Đăng ký: nhập email, sang màn nhập mã 6 số, nhập đủ là tự kiểm tra.
4. Chữ trên màn đăng ký, đăng nhập càng ít càng tốt. Người chơi phải tự đọc, tự quan sát; chữ nào bỏ được thì bỏ.
5. Tình huống rẽ nhánh là một dạng câu trong bài của các chương chính, không làm chế độ riêng, không hiện sơ đồ nhánh khi xong.
6. Mỗi kịch bản có thể kết thúc ngay sau lựa chọn đầu, dài nhất 4 lựa chọn (thường 3 là đủ). Mỗi bước 4 lựa chọn, chữ trên nút ngắn.
7. Tin nhắn dùng giao diện Zalo có sẵn trong `PhoneScene.vue`, cuộc gọi dùng `CallScreen.vue`/`QCall.vue` có sẵn. Không viết lại.
8. Avatar nhân vật dùng ảnh người dùng gửi (`public/avatars/nguoi-trong.png`), nền sau avatar theo bảng màu đang chọn.
9. Show, don't tell: lời dẫn chỉ ghi "cháu nội", tên "Minh Nguyễn" chỉ hiện trên thanh tiêu đề Zalo.
10. Trắc nghiệm đã có sẵn (`QChoice.vue`). Chỉ sửa nội dung: phương án 8-13 chữ, đề cho thêm bối cảnh mà vẫn gọn.
11. Luôn theo ponytail: thay đổi nhỏ nhất, dùng lại cái có sẵn. Mọi chữ viết theo humanizer.
12. Dùng Qwen (Hermes) nhiều hơn cho việc đơn giản. Model đã đổi sang Q3.5, ngữ cảnh gấp đôi (xem quy tắc RELAXED trong skill hermes-delegate).

## 2. Đăng nhập bằng email

### 2.1 Màn hình

Chữ chỉ giữ những gì cần để hiểu bước tiếp theo.

| Màn | Có gì |
|---|---|
| Đăng ký | Tiêu đề "Tạo tài khoản", ô Email, nút "Tiếp tục", link "Đăng nhập" |
| Nhập mã | Tiêu đề "Nhập mã", dòng "Đã gửi tới a•••@gmail.com", 6 ô, "Gửi lại (59s)", dòng "Không đọc mã này cho bất kỳ ai." |
| Đặt mật khẩu | Ô Tên, ô Mật khẩu (nút hiện/ẩn, thanh độ mạnh không chữ), nút "Xong" |
| Đăng nhập | Ô Email, ô Mật khẩu, nút "Đăng nhập", link "Quên mật khẩu?", link "Tạo tài khoản" |
| Quên mật khẩu | Ô Email → màn nhập mã → ô Mật khẩu mới |

Không có màn "hoàn tất" riêng: xong là quay về hồ sơ, vẹt vẫy cánh. Mã sai: 6 ô rung, đỏ, xóa trắng. Không thêm chữ giải thích.

### 2.2 Ô nhập mã

Một input thật, 6 ô vẽ chồng lên trên, để tự điền mã và dán vẫn chạy:

```html
<input type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="\d{6}" aria-label="Mã xác minh">
```

### 2.3 Gửi mã

Email qua Resend (miễn phí 3.000 thư/tháng, cần xác thực tên miền gửi). Chưa có khóa thì máy dev in mã ra log. Bản production không có khóa thì API trả 503.

### 2.4 Quy tắc

- Mã 6 số (`crypto.randomInt`), sống 10 phút, sai 5 lần thì hủy, gửi lại sau 60 giây, tối đa 5 mã/giờ cho một địa chỉ và 20 mã/giờ cho một IP.
- Chỉ lưu băm của mã có salt, so sánh bằng `timingSafeEqual`.
- Email chuẩn hóa: cắt khoảng trắng, chữ thường.
- Nhập mã đúng thì nhận vé dùng một lần, sống 15 phút, để tạo tài khoản hoặc đổi mật khẩu.
- Lỗi chung chung để không lộ email nào đã có tài khoản. Đăng ký bằng email đã có thì sau khi nhập mã sẽ sang bước đặt mật khẩu mới.
- `uid` = băm của email. Email chỉ nằm trong `users:<uid>`, không vào dữ liệu nghiên cứu.
- Giữ cookie phiên `tt-user` và băm mật khẩu scrypt đang có.

### 2.5 Gỡ bỏ

`server/api/auth/google.post.ts`, `server/api/auth/register.post.ts`, phần Google GSI trong `AccountCard.vue`, hàm `google()`/`register()` trong `useAccount.ts`, `public.googleClientId` và host Google trong CSP (`nuxt.config.ts`), dòng Google trong `.env.example`.

## 3. Số điện thoại (hoãn)

### 3.1 Giải pháp đã so sánh

| Cách | Giá | Thời gian dựng | Ghi chú |
|---|---|---|---|
| Firebase Phone Auth | Khoảng $0.01-0.06/SMS tùy nước, trả theo dùng | Nhanh nhất, không cần giấy tờ | Cần gói Blaze và reCAPTCHA phía trình duyệt |
| Zalo ZNS | Khoảng 300đ/tin, rẻ nhất | Chậm: cần Zalo OA đã xác thực, mẫu tin được duyệt | Hợp với người Việt, ai cũng có Zalo |
| SMS brandname (eSMS, SpeedSMS) | Khoảng 500-800đ/tin | Chậm: đăng ký brandname với nhà mạng | |

Chưa có cách miễn phí đáng tin. Đề xuất: Firebase khi cần chạy nhanh cho buổi thi, chuyển sang ZNS nếu web chạy lâu dài. Mã phía máy chủ chuẩn bị sẵn hàm `normalizePhone` (+84, đầu 03/05/07/08/09) và chỗ cắm `sendSms` để thêm sau.

## 4. Tình huống rẽ nhánh

### 4.1 Cách chơi

Người chơi đóng vai nạn nhân. Mỗi bước là một tin Zalo hoặc một cuộc gọi, kèm 4 nút hành động ngắn. Chọn xong, câu chuyện đi tiếp theo lựa chọn đó, tới một kết thúc sau 1-4 lựa chọn. Kết thúc tốt (chặn được, hoặc kịp dừng) tính là đúng; kết thúc xấu (mất tiền, mất tài khoản) tính là sai và mất tim như các câu khác. Phản hồi dùng khung phản hồi có sẵn của `choi.vue`, nội dung là bài học của kết thúc đó.

Không có thanh đo, không sơ đồ nhánh, không đếm kết thúc đã mở.

### 4.2 Dùng lại giao diện có sẵn

- Tin nhắn: `PhoneScene.vue` nhánh `kind === 'zalo'`. Hiện chỉ vẽ một bong bóng. Thêm prop `thread?: { me?: boolean; text: string }[]` để vẽ nhiều tin, tin của người chơi căn phải. Avatar dùng `item.avatar` nếu có.
- Cuộc gọi: `QCall.vue` + `CallScreen.vue` có sẵn. Thêm prop `avatar` cho `CallScreen` nếu cần.
- Nút lựa chọn: dùng kiểu nút của `QCall.vue`.
- Lời dẫn đầu kịch bản: một dòng ngắn phía trên điện thoại kèm avatar tròn, nền `color-mix(in oklab, var(--brand) 22%, var(--card))`. Ví dụ: "Bà Tư, 68 tuổi. Tin nhắn mới từ cháu nội."

### 4.3 Dữ liệu

`app/data/scenarios.json`:

```ts
type Step = {
  id: string
  screen: 'zalo' | 'call'
  lines: { me?: boolean; text: string }[] // tin Zalo, hoặc lời người gọi
  choices: { label: string; to: string; good?: boolean }[] // đúng 4, nhãn tối đa 8 chữ
}
type End = { id: string; good: boolean; fb: string } // fb: 1-2 câu bài học
type Scenario = { id: string; code: string; chapter: number; intro: string; who: string; avatar?: string; steps: Step[]; ends: End[] }
```

`who` là tên hiện trên thanh Zalo hoặc màn gọi. `to` trỏ tới `id` của Step hoặc End. `good` đánh dấu lựa chọn an toàn, dùng cho dữ liệu nghiên cứu.

`check-data` kiểm: mỗi bước đúng 4 lựa chọn, nhãn tối đa 8 chữ, mọi `to` tồn tại, mọi bước và kết thúc tới được, đường dài nhất không quá 4 lựa chọn, có ít nhất một kết thúc tốt và một kết thúc xấu.

### 4.4 Tám kịch bản từ báo cáo

| Mã | Tình huống | Nhân vật | Chương |
|---|---|---|---|
| Q5.1 | Shipper giả, hoàn tiền qua mã QR | anh Nam | 1 Ở nhà |
| Q1.1 | "Công an" báo liên quan rửa tiền | ông Bình | 2 Ngân hàng |
| Q2.3 | Vay online, "phí sửa lỗi hồ sơ" | cô Lan | 2 Ngân hàng |
| Q8.2 | "Hải quan" thu thuế quà tặng | ông Hùng | 3 Mua sắm |
| Q7.1 | "Cháu" xin 20 triệu qua Zalo | bà Tư, cháu Minh Nguyễn | 4 Gia đình |
| Q9.3 | Cài file .apk, cấp quyền Trợ năng | chị Hoa | 5 Mạng xã hội |
| Q3.3 | Việc nhẹ lương cao, làm nhiệm vụ | bạn Tuấn | 6 Kiếm tiền |
| Q4.3 | Sàn vàng online | bà Mai | 6 Kiếm tiền |

Không sửa file docx.

### 4.5 Vị trí

Thêm `'branch'` vào `LESSON_KINDS[3]` ("Xử lý tình huống"): bài đó có 1 kịch bản của chương (luân phiên nếu chương có 2) cùng các câu choice/order như hiện nay. Chế độ luyện tập chung cũng có thể rút kịch bản như mọi dạng câu khác.

### 4.6 Dữ liệu nghiên cứu

Mỗi lựa chọn ghi một sự kiện `decision` có `kind: 'branch'`, `item: '<mã>/<bước>'`, `scam: true`, `correct` = lựa chọn `good`. Thêm `'branch'` vào `KINDS`/`KIND_LABEL` trong `server/utils/analysis.js`; SPSS tự có biến `acc_branch`.

## 5. Sửa nội dung trắc nghiệm

| Quy tắc | Ngưỡng |
|---|---|
| Phương án | 8-13 chữ, chênh nhau tối đa 3 chữ |
| Đáp án đúng | Không là dài nhất duy nhất, không là ngắn nhất duy nhất |
| Phương án nhiễu | Lỗi người thật hay mắc, nghe hợp lý |
| Đề | 2-3 câu, khoảng 30-50 chữ, nêu ai, ở đâu, chuyện gì |
| Nút cuộc gọi, ải trùm, rẽ nhánh | Tối đa 8 chữ |

Hiện trạng đã đo: 27/33 câu trắc nghiệm có phương án quá 10 chữ (phần lớn 14-22); đáp án đúng là dài nhất duy nhất ở 3 câu, ngắn nhất duy nhất ở 5 câu. Cuộc gọi và ải trùm: 32/42 bước có đáp án đúng dài nhất.

Làm: thêm kiểm tra vào `check-data`, Qwen viết nháp theo lô, Claude duyệt, giữ nguyên `id`, xuất bảng trước/sau ra `docs/doi-chieu-cau-hoi.md` để người dùng cập nhật báo cáo.

## 6. Các giai đoạn

| Giai đoạn | Việc | Xong khi |
|---|---|---|
| A. Email | API mã, 3 luồng, ô nhập mã, gỡ Google | Đăng ký, đăng nhập, quên mật khẩu chạy trên dev (mã in ở log); dán 6 số tự qua; build production qua |
| B. Khung rẽ nhánh | `thread` cho PhoneScene, `QBranch.vue`, check-data, Q7.1 | Chơi Q7.1 tới mọi kết thúc, bot chơi qua |
| C. Trắc nghiệm | Viết lại câu vi phạm | check-data sạch |
| D. Bảy kịch bản còn lại | Nội dung, gắn vào bài | check-data sạch cho cả 8 |
| E. Nghiên cứu | `branch` trong phân tích, SPSS | File .sav có `acc_branch` |
| F. Số điện thoại | Khi người dùng chọn dịch vụ | |

## 7. Rủi ro

- Qwen kém hơn Claude ở việc cần suy luận. Chỉ giao việc rõ ràng, kiểm lại mọi kết quả, không tắt `prefill_memory_guard`.
- Gửi email thật cần tên miền đã xác thực trên Resend; trước đó chỉ chạy được trên máy dev.
- Viết lại câu hỏi làm lệch so với số liệu đã thu. Giữ `id`, ghi ngày đổi trong bảng đối chiếu.
