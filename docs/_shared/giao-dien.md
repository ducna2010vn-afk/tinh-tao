# Giao diện nhiều cỡ màn

## Mười cỡ chuẩn

`320x568, 360x800, 390x844, 430x932, 844x390, 768x1024, 1024x768, 1280x800, 1440x900, 1920x1080`. Cỡ ≤ 932 px chạy như điện thoại cảm ứng.

## Chụp và đọc báo cáo

```bash
npx nuxt dev --port 3000           # cửa sổ khác
node scripts/chup-man.mjs          # 13 trang × 10 cỡ, WebKit
node scripts/chup-man.mjs --may chromium --chi /,/choi?bai=1-0
node scripts/chup-man.mjs --so .cache/man-hinh/goc   # chỉ báo lỗi mới
```

Kết quả ở `.cache/man-hinh/<thời điểm>/`: ảnh từng trang, `bao-cao.json`, `tong.png`. Trong `bao-cao.json`: `tran` là phần tử vượt mép phải, `nho` là nút nhỏ hơn 44 px, `cat` là chữ bị cắt, `ngoai` là nút nằm ngoài màn, `loi` là lỗi console.

## Bảy mẫu sửa

| Lỗi | Sửa |
|---|---|
| Tràn ngang do chữ dài (link, số tài khoản) | `overflow-wrap: anywhere` trên khối chữ |
| Tràn do con flex/grid | `min-width: 0` trên con; grid dùng `minmax(0, 1fr)` |
| Ảnh, canvas rộng hơn khung | `max-width: 100%; height: auto` |
| Nút < 44 px | `min-height: 44px; min-width: 44px`, giữ hình, nới bằng padding |
| Điện thoại ngang thấp | `@media (orientation: landscape) and (max-height: 430px)` |
| Máy tính bảng 768–1024 | cột giữa `max-width: 640px` |
| Màn 1920 | khung ngoài `max-width: 1280px` |

Không đổi `--ku`/`--k` (cỡ chữ người dùng chọn). Không viết lại bố cục.

## Hai bộ giao diện

- `app/assets/main.css`: mọi trang cho người chơi. Màu, bóng, nút, thẻ lấy từ biến và lớp ở đây; luật thiết kế ở [DESIGN.md](../redesign/DESIGN.md).
- `app/assets/cu.css`: chỉ `pages/admin/`, đóng băng ở v1.1; trong đó dùng `VetCu`, không dùng `Vet`, `Art`, `Pop`. `pre-test.vue` dùng giao diện mới từ 24/12/2026, luôn nền sáng (`forceLight`).
- Trang có thanh tab dùng lớp `.page`; đừng tự đặt `padding-bottom` nhỏ hơn, nút Hỏi Ớt sẽ che dòng cuối.
