# Sản xuất nội dung

Ba dây chuyền, mỗi dây chuyền một thư mục có `CONTEXT.md`: đọc đúng file đó là làm được.

| Dây chuyền | Đầu vào | Đầu ra | Lệnh kiểm | Ai duyệt |
|---|---|---|---|---|
| [01-phim](01-phim/CONTEXT.md) | mẹo chương, tình huống KQ | `app/data/phim/c<N>.json` | `npm run check`, `node scripts/chup-man.mjs phim` | chủ dự án |
| [02-thieu-nhi](02-thieu-nhi/CONTEXT.md) | tình huống gắn nhãn TE trong KQ | `app/data/nhi/c<N>.json` | `npm run check` | chủ dự án, thầy hướng dẫn |
| [03-dich](03-dich/CONTEXT.md) | kho tiếng Việt | `app/data/en/*.json`, `app/locales/en.json` | `npm run check` (tỉ lệ duyệt) | người duyệt tiếng Anh |

"KQ" là bản tổng hợp tình huống và bộ câu hỏi lừa đảo đã chỉnh theo góp ý, trong `~/Dữ liệu/Nghiên cứu KHKT năm 2026/`. Khung trống ở `_templates/`.
