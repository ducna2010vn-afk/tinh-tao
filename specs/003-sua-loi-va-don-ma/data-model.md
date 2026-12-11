# Data Model: luật lượt chơi sau sửa

Không có thực thể hay khoá lưu trữ mới. Chỉ đổi luật đọc dữ liệu đã có.

## Lượt chơi (`runs:<id>`, không đổi dạng)
- `items`: câu của bài (máy chủ dựng từ seed). Sau sửa, không có hai `id` trùng nhau.
- `answers[]`: `{ id, ok, ... }`. Một `id` có tối đa hai phần tử trong bài học (lần đầu và lần làm lại).

## Luật thắng bài (`lessonWon`)
- Thua nếu số câu sai ≥ số tim (`LIVES`).
- Bài học: với mọi `id` trong bài, cần một lần `ok`, **hoặc** đủ hai lần trả lời.
- Ải trùm (`boss*`): đi hết các bước, sai không quay lại.
- Luyện theo năng lực (không có danh sách câu cố định): phải đủ `ADAPT_SIZE` câu khác nhau.

## Hàng câu ở trình duyệt (`choi.vue`)
- `seen[id]`: số lần đã hiện.
- Sai khi `seen === 1`: đẩy câu về cuối hàng. Sai khi `seen === 2`: `skipped++`.
- Tiến độ = (`right` + `skipped`) / `total`.
