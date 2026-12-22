# CINEMA-QA, phim bài học (spec 005)

Bảng soát chất lượng trước khi bật cờ `phim`. Mục "Nhân vật" theo 10 mục ở [hoat-anh.md](../../docs/_shared/hoat-anh.md); mục "Phim" theo COMMIT-SHEET §9, điền ở T064.

## Nhân vật (T042, 2026-12-20)

Nguồn: `node scripts/chup-man.mjs hoat-anh` (Chromium 360×520, mỗi tư thế 6 khung ở 0/120/260/420/700/1500 ms), tờ ghép `to-<tên>.png` trong `.cache/man-hinh/<giờ>-hoat-anh/`. Bốn nhân vật dùng chung một bộ dựng `scripts/make-nguoi-riv.mjs`, mỗi file khoảng 18 KB.

| # | Mục | be | teen | nguoi-lon | ba | Ghi chú |
|---|---|---|---|---|---|---|
| 1 | Khớp không gập quá | PASS | PASS | PASS | PASS | khuỷu gập lớn nhất 158° ở `no` (tay giơ ngang vai), cổ nghiêng tối đa 11° |
| 2 | Tay không rời thân | PASS | PASS | PASS | PASS | cánh tay trên phủ qua vai 5 px, cẳng tay phủ khuỷu 4 px |
| 3 | Pivot đúng khớp | PASS | PASS | PASS | PASS | vai, khuỷu, cổ tay, cổ đặt pivot ở tâm khớp |
| 4 | Đọc được cảm xúc ở 64 px | PASS | PASS | PASS | PASS | mắt, lông mày, miệng thay hình; `worried` và `phone` khác nhau ở lông mày và miệng gợn |
| 5 | Miệng khớp lúc nói, ngậm khi im | PASS | PASS | PASS | PASS | lớp `talk` 3 hình × 5 khung; `talk = 0` trả về miệng của tư thế |
| 6 | Chớp không trùng nhịp thở | PASS | PASS | PASS | PASS | thở 240 khung, chớp ở khung 270 và 560 của vòng 600 |
| 7 | Bóng đi theo chân | PASS | PASS | PASS | PASS | bóng là con của `root`, co giãn theo nhịp thở |
| 8 | Không chuyển động thẳng đều | PASS | PASS | PASS | PASS | mọi khoá vị trí và góc dùng `anticip`, `sine`, `out`, `in` |
| 9 | Đổi tư thế có chuẩn bị | PASS | PASS | PASS | PASS | `anticip` kéo ngược ~10% rồi vượt 6% và lắng; tay trễ 3 khung, cẳng tay và điện thoại 6 khung, tóc đuôi 6 khung |
| 10 | Giảm chuyển động thì đứng yên | PASS | PASS | PASS | PASS | `FilmActor.vue` không tạo Rive khi `prefers-reduced-motion`, hiện `/nguoi/<tên>.svg` |

Chưa kiểm: tốc độ khung hình trên máy yếu (đo ở T064), Safari thật (mcp-safari ở T064).

## Phim

Điền ở T064.
