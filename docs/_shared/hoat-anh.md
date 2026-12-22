# Quy tắc hoạt ảnh

Rút từ hai skill `2d-character-rig-animation` và `motion-design`. Áp cho nhân vật (`app/utils/*Rig.ts`, xem [OT.md](../redesign/OT.md)) và chuyển động trong phim bài học. Khung tính ở 60 fps.

## Nhịp một động tác

| Phần | Độ dài | Đường cong |
|---|---|---|
| Chuẩn bị (lấy đà ngược chiều) | 6–10 khung | `anticip` (0.36, 0, 0.66, -0.56) |
| Động tác chính | 12–24 khung | `out` (0.22, 1, 0.36, 1) |
| Lắng (vượt nhẹ rồi về) | 8–16 khung | `out` hoặc `spring` |
| Bộ phận phụ (tay, tóc, điện thoại) | trễ 2–4 khung so với thân | như động tác chính |
| Giữ tư thế trước khi đổi | ≥ 24 khung | `hold` |

- Co giãn tối đa 6%, giữ thể tích: `sx × sy ≈ 1`.
- Không chuyển động thẳng đều cho vị trí. `linear` chỉ dùng cho xoay liên tục.
- Ba lớp chuyển động cùng lúc: chính (thân), phụ (tay, mặt), nền (thở, cảnh trôi nhẹ bằng `sine` 4–6 s).
- Không quá 3 lần nhấp nháy mỗi giây (WCAG 2.3.1).
- Giảm chuyển động: dừng ở tư thế đẹp nhất của nhịp, không chạy hoạt ảnh.

## Thời lượng giao diện

| Việc | Thời lượng | Đường cong |
|---|---|---|
| Bấm nút | 100–160 ms | `--ease` |
| Chip, chú thích vào | 250–320 ms | `out` |
| Đổi nhịp phim | 450 ms | vào `out`, ra `in` (0.55, 0, 1, 0.45) |
| Điện thoại trượt vào | 600 ms | `out` |
| Kính lúp di chuyển | 900–1400 ms | `inOut` (0.65, 0, 0.35, 1) |
| Thở, trôi | 4–6 s lặp | `sine` (0.37, 0, 0.63, 1) |

Chỉ animate `transform`, `opacity`, `clip-path`, `stroke-dashoffset`.

## Soát rig (10 mục)

1. Khớp không gập quá giới hạn tự nhiên (khuỷu, cổ).
2. Tay không rời khỏi thân ở mọi tư thế.
3. Pivot đặt đúng khớp: xoay vai không làm vai trượt.
4. Nhìn ở cỡ 64 px vẫn đọc ra cảm xúc.
5. Miệng khớp lúc nói, ngậm khi im.
6. Chớp mắt không trùng nhịp thở.
7. Bóng dưới chân đi theo chân.
8. Không có chuyển động thẳng đều ở vị trí.
9. Mỗi lần đổi tư thế đều có chuẩn bị.
10. Bật giảm chuyển động thì không còn hoạt ảnh chạy.
