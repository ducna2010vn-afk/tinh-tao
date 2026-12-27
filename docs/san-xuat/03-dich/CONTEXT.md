# Dây chuyền 03: dịch tiếng Anh

Chữ tiếng Anh không nằm trong component. Khi chọn EN, `app/plugins/lang.client.ts` tra từng đoạn chữ trên trang trong `app/locales/en.json`. Thiếu khóa thì trang phải nhờ Google Dịch lúc chạy, đó là chỗ sinh ra câu chắp vá. Trang admin và khảo sát chỉ tra từ điển, không gửi chữ đi đâu.

## File

| File | Việc |
|---|---|
| `app/locales/en.tay.json` | bản dịch nguồn, sửa ở đây |
| `app/locales/en.json` | dựng từ file trên, không sửa tay |
| `scripts/i18n-chuoi.mjs` | trích mọi chuỗi từ giao diện, máy chủ, kho câu hỏi, mẫu câu |
| `docs/_shared/thuat-ngu-en.md` | bảng thuật ngữ |

## Thêm hoặc sửa chữ

1. Sửa chữ Việt như thường. Chạy `node scripts/i18n.mjs`, lệnh in ra chuỗi thiếu.
2. Thêm dòng vào `en.tay.json`, chạy lại lệnh trên tới khi `sót hoặc hỏng 0`.
3. `npm test` (có `test/en-du.test.ts`) phải qua.

Quy ước khóa:
- Số và phần thay đổi viết `{#}`. Tiếng Anh đổi trật tự thì dùng `{#1}`, `{#2}`.
- Tin có vùng chạm ngăn bằng `‖`, số vùng phải bằng bản Việt, dấu hiệu lừa đảo nằm đúng vùng.
- Tiền viết `5,500,000 VND`; máy tự đổi dấu chấm, dấu phẩy của số. Tên người không dấu.
- Tên cơ quan theo trật tự Anh: `Tan Lap District Police`, `Region 9 People's Court`.
- Số nhiều viết `parcel(s)`, giờ viết `in {#}`: `i18n.ts` tự sửa thành `1 parcel`, `in 2 hours`, `at 17:00 today`.
- Đáp án đúng không được dài hơn hẳn các lựa chọn khác.

## Soi trên trình duyệt

`node scripts/soi-en.mjs --url http://localhost:3123 --admin <mật khẩu dev>` mở web ẩn ở chế độ EN, bấm từng nút trên các trang chính để mở hộp bài, mẹo, menu, rồi báo ba số: chữ Việt còn hiện, chữ Việt nháy qua ở bất kỳ khung hình nào, chuỗi phải dịch máy. Cả ba phải bằng 0. Cần Playwright trong `.tools` (xem đầu `scripts/chup-man.mjs`).
