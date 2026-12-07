# Quickstart: kiểm chứng Hải tặc tấn công

Lệnh nền ở [van-hanh](../../docs/_shared/van-hanh.md). Cần `NUXT_GEMINI_API_KEY` trong `.env`.

## 1. Test tự động
`npm test` phải qua, gồm:
- Nhịp: mô phỏng 10.000 bài thường cho một người → trung bình mỗi 4–6 bài một lần, không hai bài liền, ≤ 3 lần/ngày (SC-001).
- Bộ kiểm an toàn: tập mẫu ≥ 50 tình huống vi phạm (từ cấm, thương hiệu thật, số dài, URL, sai cấu trúc, lựa chọn lệch độ dài) bị loại 100%; tập mẫu hợp lệ qua (SC-002).
- Loại trừ thực nghiệm: tài khoản `research` chưa có Post-test không bao giờ được xếp hải tặc (SC-003).
- Thưởng: `endRun` có `pirate.won` cộng 30 KN × hệ số; thua không đổi tim, `answers`, `wrong`.

## 2. Ép xuất hiện khi chạy máy
Đặt biến môi trường chỉ cho dev `PIRATE_FORCE=1` (bỏ qua xác suất và giới hạn ngày, vẫn giữ loại trừ thực nghiệm; thiếu khoá Gemini thì dùng tình huống mẫu), mở `/choi?bai=1-0`:
- Sau câu đã định, hoạt cảnh tàu vào, tình huống hiện trong ≤ 4 giây.
- Chọn hết đường đúng → màn thắng, kết thúc bài thấy dòng "Hạ hải tặc +30 KN".
- Chơi lại, chọn bẫy → giải thích dấu hiệu, tim giữ nguyên, quay lại đúng câu kế.
- Đặt `NUXT_GEMINI_API_KEY` sai → bài chạy tiếp, không thấy hải tặc, không có thông báo lỗi.

## 3. Đánh giá chất lượng nội dung
Chạy `node scripts/pirate-sample.mjs 30` (sinh 30 tình huống qua chính hàm máy chủ, ghi `docs/mo-phong/hai-tac-mau.md`). Người duyệt đọc: không nội dung cấm, không tên thật, đoán đáp án chỉ bằng độ dài/từ ngữ đúng ≤ 35% (SC-006).

## 4. Đồ hoạ
- `node scripts/make-pirate-riv.mjs` tạo `public/pirate.riv` và `public/pirate.svg`.
- Xem trên Safari ở 1440 px và 390 px: tàu lướt vào mượt, đo khung hình bằng đoạn đo rAF trong skill auteur (≥ 55 fps); chạm để bỏ qua; bật Giảm chuyển động thì thấy hình tĩnh.
- Tương phản chữ trong khung gỗ ≥ 4,5:1.
