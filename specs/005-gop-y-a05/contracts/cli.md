# Hợp đồng lệnh: spec 005

Mọi script chạy từ gốc repo bằng Node 24 (`~/.local/lib/node/bin`). Không script nào ghi vào `public/` hay `app/data/` khi chưa được gọi rõ cờ ghi. Mã thoát: 0 qua, 1 có lỗi trong dữ liệu, 2 thiếu điều kiện chạy (thiếu công cụ, thiếu khoá).

## `node scripts/chup-man.mjs [chế độ] [tuỳ chọn]`

Cần: `npm i --prefix .tools playwright@1` rồi `npx --prefix .tools playwright install webkit chromium` (một lần); máy chủ dev hoặc preview đang chạy.

| Chế độ | Làm gì |
|---|---|
| (bỏ trống) | 10 cỡ màn × danh sách trang (dưới) × WebKit; ảnh + báo cáo |
| `phim` | mỗi phim: chụp khung tĩnh của 5 nhịp ở 390x844 và 1440x900 |
| `hoat-anh` | `/xem-hoat-anh?f=nguoi/<tên>`: mỗi tư thế 6 khung, ghép một tờ |
| `bo-anh` | 6 ảnh cho bộ giới thiệu (trang chủ, bài học, phim, Thiếu nhi, tiếng Anh, Hồ sơ) ở 390x844 và 1440x900, ghi vào `docs/gioi-thieu-bca/anh/` |

| Tuỳ chọn | Mặc định | Nghĩa |
|---|---|---|
| `--url` | `http://localhost:3000` | gốc trang |
| `--lang` | `vi` | `en` thì đặt cookie `lang=en` và `settings.lang` |
| `--tuoi` | `18-59` | tuổi đặt vào `localStorage['tinhtao:v2']` trước khi mở (Thiếu nhi: `<13`) |
| `--may` | `webkit` | `chromium` cho Chrome Android |
| `--chi` | tất cả | lọc trang, ví dụ `--chi /,/choi` |

Trang mặc định (13): `/`, `/chao`, `/choi?bai=1-0`, `/giai-lao?nut=1-3`, `/hang-ngay`, `/thu-thach`, `/ho-so`, `/xep-hang`, `/hoi`, `/gioi-thieu`, `/ve-cybersafe`, `/chinh-sach`, `/phim?c=1`. Trang nào chưa có trong `app/pages/` (ví dụ `/phim` khi chưa làm đợt 2) thì bỏ qua và in tên.

Đầu ra: `.cache/man-hinh/<YYYYMMDD-HHmm>/<trang>@<WxH>.png`, `bao-cao.json`:

```json
{ "url": "/", "may": "webkit", "w": 320, "h": 568, "tran": [{ "sel": "main > .path .node:nth-child(3)", "phai": 341 }], "nho": [{ "sel": ".top button.bell", "w": 36, "h": 36 }], "cat": [], "ngoai": [], "loi": [] }
```

Khi `--lang en`, mỗi dòng thêm `"viet": ["chuỗi có dấu tiếng Việt đang hiện"]` (duyệt mọi nút chữ đang hiển thị, bỏ tên riêng trong `docs/_shared/thuat-ngu-en.md` mục "Giữ nguyên").

Thêm `tong.html` + `tong.png` (lưới ảnh nhỏ, ô có lỗi viền đỏ). In ra màn: `N trang × 10 cỡ: X lỗi tràn, Y nút nhỏ, Z chữ bị cắt, W lỗi console`. Mã thoát 1 khi có lỗi mới so với `--so <thư mục lần trước>`.

## `node scripts/i18n.mjs [--gop] [--kiem]`

| Cờ | Làm gì |
|---|---|
| (bỏ trống) | in mọi chuỗi tiếng Việt chưa bọc `t()` trong `app/pages`, `app/components`, `app/composables`, theo `file:dòng: "chuỗi"` |
| `--gop` | gom mọi khoá `t('…')` + chuỗi dữ liệu (CHAPTERS, KID_CHAPTERS, huy hiệu, nhiệm vụ, `cat`, `TACTIC_LABEL`) vào `app/locales/en.json`; khoá mới có giá trị `""`; khoá không còn dùng chuyển sang `app/locales/en.bo.json`; sắp xếp |
| `--kiem` | mã thoát 1 nếu còn chuỗi chưa bọc hoặc còn giá trị rỗng (dùng trong cổng đợt 6) |

Bỏ qua: `pages/admin/**`, `pages/pre-test.vue`, `components/Admin*.vue`, chuỗi trong `console.*`, thuộc tính `class`, `style`, `key`, `name`, `to` không có chữ có dấu.

## `node scripts/dich.mjs --bo <bộ> [tuỳ chọn]`

`<bộ>` thuộc `questions`, `scenarios`, `cases`, `nhi`, `phim`, `ui` (ui = giá trị rỗng trong `en.json`).

| Tuỳ chọn | Mặc định | Nghĩa |
|---|---|---|
| `--lo` | 5 | số mục mỗi lần gọi |
| `--toi-da` | tất cả | dừng sau N mục (thử trước với 10) |
| `--model` | `NUXT_GEMINI_MODEL` trong `.env` | mô hình Gemini |
| `--lai` | tắt | dịch lại cả mục đã có (mặc định chỉ dịch mục thiếu hoặc lệch `fp`) |

Đọc khoá `NUXT_GEMINI_API_KEY` từ `.env` ở gốc repo (danh sách cách dấu phẩy, xoay vòng). Thiếu khoá: mã thoát 2. Gọi `POST https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent` với `generationConfig.responseMimeType = "application/json"` và `responseSchema` của bộ đó. Ghi `app/data/en/<bộ>.json` sau mỗi lô (`ok: false`). Lỗi 429/503: nghỉ theo `Retry-After` hoặc 60 s, thử lại tối đa 5 lần rồi dừng, in số mục còn lại. Kết thúc in: `đã dịch X, hỏng dấu Y (ghi vào .cache/dich-hong-<bộ>.json), còn Z`.

## `node scripts/duyet.mjs [--bo <bộ>] [--nguoi <tên>]`

Mở `http://localhost:4177`. Không phụ thuộc gói ngoài (`node:http`). Chỉ nghe `127.0.0.1`.

| Phím | Việc |
|---|---|
| `J` / `K` | mục sau / trước |
| `A` | duyệt (ghi `ok: true`, `by: <tên>`, `at`) rồi sang mục sau |
| `E` | sửa ô tiếng Anh tại chỗ; `Ctrl+Enter` lưu (kiểm lại dấu cụm) |
| `F` | đổi lọc: chưa duyệt / lệch fp / hỏng dấu / tất cả |

Thanh trên hiện `đã duyệt / tổng` cho từng bộ. Ghi file ngay khi duyệt (không có nút lưu chung).

## `node scripts/check-data.mjs` (`npm run check`, phần thêm)

| Kiểm | Lỗi khi |
|---|---|
| Phim | sai ràng buộc data-model mục 4 |
| Thiếu nhi | sai ràng buộc data-model mục 5; chương nào < 24 mục hoặc thiếu dạng |
| Bản dịch | `fp` lệch (cảnh báo, không lỗi); dấu cụm hỏng; mục `ok: true` mà thiếu trường; số bước, số lựa chọn khác bản gốc |
| Khuôn đôi | `templates.en.js`/`bosses.en.js` khác tập id; 30 seed sinh khác khoá hoặc khác số cụm; có chữ có dấu |
| Tỉ lệ duyệt | in `en: đã duyệt X/Y (Z%)` cho từng bộ (thông tin) |

## `node scripts/so-tien-do.mjs <trước.json> <sau.json>`

Đầu vào: hai file tải từ `GET /api/admin/tien-do` (contracts/api.md), một lần trước khi gắn tag, một lần sau khi deploy. So từng uid có trong cả hai: khớp khi `h` bằng nhau, hoặc `h` khác nhưng `lastDay` hay `xp` tăng (người đó vừa chơi). In `khớp X/Y`; liệt kê uid lệch mà không chơi thêm. Mã thoát 1 nếu có uid như vậy.

## `node scripts/bench/players.mjs` (phần thêm)

Thêm hai tham số kiểu `KEY=giá trị` như các tham số sẵn có:

| Tham số | Nghĩa |
|---|---|
| `REMOTE=1` | không gieo tài khoản vào kho giả, không gọi `KV`; mọi bot là khách (`ACC=0`) trừ `REG_N` bot đăng ký thật |
| `TOKEN=<khoá>` | gửi `x-bench: <khoá>` và `x-bench-id: <số bot>` để máy chủ coi mỗi bot một IP |
| `REG_N=50` | số bot đăng ký thật (tên `bench-<số>-<giờ>`), ghi danh sách vào `out/bench-tai-khoan.txt` |

Ví dụ: `node scripts/bench/players.mjs REMOTE=1 BASE=https://cybersafe.ai4education.tech TOKEN=… N=500 RAMP=120 LESSONS=2`. Bot không gửi `v=1` nên không tính vào lượt ghé.

Dọn sau đo: `ADMIN_PASS=… node scripts/bench/xoa-bench.mjs BASE=… FILE=out/bench-tai-khoan.txt` đăng nhập admin rồi gọi `POST /api/admin/xoa-tai-khoan` cho từng tên.

## Dựng tài nguyên Rive

| Lệnh | Đầu ra |
|---|---|
| `node scripts/make-nguoi-riv.mjs` | `public/nguoi/{be,teen,nguoi-lon,ba}.{riv,svg}` |
| `node scripts/make-scenes-riv.mjs` | thêm `public/scenes/{gamepad,tablet,diamond,backpack}.{riv,svg}`; 24 cảnh cũ giống từng byte |
| `node scripts/make-vet-riv.mjs`, `node scripts/make-pirate-riv.mjs` | không đổi; dùng để chứng minh `riv.mjs` sửa xong vẫn ra file cũ (`git status public/` sạch) |
