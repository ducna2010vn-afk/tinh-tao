# COMMIT-SHEET: phim bài học và lộ trình Thiếu nhi

Theo skill `awwwards-auteur-director`, register **build** (bề mặt sản phẩm, không phải landing cuộn): chạy Phase 2, 6, 7. Màn hình điện thoại giả trong phim theo skill `stageshow`. Chuyển động theo `motion-design` và `2d-character-rig-animation`, tóm ở `docs/_shared/hoat-anh.md` (task T003). Chưa duyệt file này thì chưa viết `.vue`/`.css` cho phim.

## 1. Ba bề mặt

| Bề mặt | Chỗ | Kiểu |
|---|---|---|
| A. Phim bài học | `/phim`, `FilmPlayer.vue` | **filmic-one-shot**: dòng thời gian 5 nhịp chạy theo đồng hồ, không cuộn; chỉ có lớp HUD (phụ đề, thanh nhịp, 3 nút) |
| B. Lộ trình Thiếu nhi | trang chủ khi `data-track="nhi"` | giữ bố cục đường đi hiện có, chỉ đổi token (mục 6) |
| C. Mời cài app, góp ý | `InstallPrompt.vue`, `FeedbackSheet.vue` | tấm trượt từ đáy, dùng lại kiểu modal mẹo chương ở `index.vue` |

## 2. Dấu vân tay (khác bản đã có ở ≥ 4/6 chiều)

Bản đã có gần nhất: trang giới thiệu `gioi-thieu.vue` (đánh số mục, cuộn, hiệu ứng `data-r="wipe"`) và trang chủ (đường đi các nút).

| Chiều | Trang giới thiệu | Phim bài học |
|---|---|---|
| Grammar | chaptered-editorial | filmic-one-shot |
| Điều hướng | cuộn trang | thanh 5 vạch nhịp ở đáy, chạm vạch nhảy nhịp |
| Hero | chữ lớn + ảnh | sân khấu sống: nhân vật Rive + điện thoại giả đang nhận tin |
| Dạng nhịp | khối chữ, lưới thẻ | 5 họ thiết bị khác nhau (mục 3) |
| Đỉnh cảm xúc | không có đỉnh rõ | một đỉnh: kính lúp ở nhịp `soi` |
| Chiêu riêng | không | kính lúp soi dấu hiệu, đóng dấu câu ghi nhớ |

Khác 6/6.

## 3. Năm nhịp và đường cảm xúc

| Nhịp | Họ thiết bị | Người xem cảm thấy | Vì cái gì trên màn |
|---|---|---|---|
| `mo` | dàn cảnh nhân vật (Rive + ảnh SVG cảnh có sẵn) | quen thuộc, yên tâm | nhân vật ở tư thế `idle`, cảnh quen như nhà, trường, ATM |
| `toi` | thiết bị: điện thoại giả trượt vào chiếm ≥ 2/3 sân khấu | tò mò, hơi gấp | tin nhắn bật lên kèm tiếng rung nhẹ (chỉ khi bật âm), nhân vật đổi sang `phone` |
| `soi` | chú thích: kính lúp + chip dấu hiệu | "à, ra là vậy" (**đỉnh duy nhất**) | kính lúp lướt qua câu, mỗi cụm lừa được gạch đỏ rồi bật chip giải thích bám mép điện thoại |
| `chon` | rẽ nhánh: hai thẻ kết quả tách ra hai phía | nhẹ nhõm vì biết lối ra | thẻ "bấm link" mờ dần sang đỏ, thẻ "kiểm trong app" sáng xanh, nhân vật `relieved` |
| `nho` | chữ: câu ghi nhớ đóng dấu | tự tin, muốn thử | câu ghi nhớ đóng dấu nghiêng 2°, nút "Vào bài" nhô lên từ dấu |

Không hai nhịp liền nhau cùng cảm xúc. Không thêm đỉnh thứ hai (không pháo giấy, không rung màn).

## 4. Chiêu riêng và cách đóng

**Kính lúp soi dấu hiệu.** Vòng tròn đường kính 88 px (máy tính 120 px), viền 2 px `--accent`, bóng hai lớp. Kính đi dọc dòng tin nhắn theo đường cong `inOut`, 900–1400 ms mỗi đoạn. Chữ dưới kính phóng 1,25 lần: một lớp chữ thứ hai, `clip-path: circle()` bám theo tâm kính, `transform: scale(1.25)`. Không dùng `backdrop-filter`. Khi kính tới một cụm trong `marks`, kính dừng 180 ms, gạch chân đỏ vẽ từ trái sang (`stroke-dashoffset`, 260 ms, `out`), rồi chip "why" tách khỏi cụm, bay ra mép phải điện thoại và nằm vắt qua mép (mẫu corner chip của stageshow), 320 ms. Nhịp dừng chờ người xem chạm: chạm vào cụm thì kính nhảy tới cụm đó.

**Đóng.** Câu `nho` vào bằng đóng dấu: `scale(1.04) → 1`, `rotate(-2deg)`, 240 ms `out`, kèm vệt mực mờ. Sau 300 ms nút "Vào bài" trượt lên 12 px từ dưới dấu. Thanh nhịp đầy hẳn. Xem lại thì phim tua về `mo` bằng một lần mờ chéo 400 ms, không chạy ngược.

## 5. Token

### Bảng màu sân khấu phim (luôn nền tối, kể cả khi người dùng chọn chế độ sáng)

Nền tối để màn hình điện thoại trắng nổi lên như trong rạp. Nền lấy theo `--brand` của theme đang chọn, cùng công thức với chế độ tối ở `main.css:43`. Số dưới đây tính cho theme `bien` (mặc định).

| Vai | Giá trị | OKLCH | Tương phản |
|---|---|---|---|
| Ground | `color-mix(in srgb, var(--brand) 14%, #0b1416)` = `#091d24` | `oklch(0.218 0.029 224)` | không đen thuần, không be |
| Surface | `color-mix(in srgb, var(--brand) 20%, #111d20)` = `#0e2832` | `oklch(0.262 0.037 226)` | thanh nhịp, nút HUD |
| Text primary | `#f4f9fb` | `oklch(0.979 0.006 223)` | 16,3 trên ground |
| Text secondary | `#a6bcc6` (ngả xanh theo nền) | `oklch(0.782 0.028 227)` | 8,8 trên ground |
| Accent | `var(--gold)` = `#f5a201`: kính lúp, vạch nhịp đang chạy | `oklch(0.776 0.165 73)` | 8,3 trên ground; chữ trên nền vàng dùng màu ground (8,3) |
| Hairline | `color-mix(in srgb, var(--brand) 35%, #22333a)` = `#163e50`, 1 px | `oklch(0.344 0.054 231)` | chỉ để tách lớp |

Ngữ nghĩa (dùng lại token có sẵn): cụm lừa `--red` gạch chân, chữ chip đỏ `#fb9a7a` (8,3); kết quả tốt `#4ade80` (9,9). Trong điện thoại giữ màu giao diện sáng của `PhoneScene` hiện tại.

### Chữ

- Một họ chữ: **Nunito** (đang dùng, nạp ở `nuxt.config.ts:59`). Không thêm họ thứ hai.
- Phụ đề: `calc(clamp(18px, 1.2vw + 12px, 26px) * var(--k))`, đậm 800, `line-height: 1.35`, tối đa 2 dòng, `max-width: 34ch`. **Miễn luật 45–75ch** vì đây là phụ đề, không phải đoạn văn.
- Câu ghi nhớ: `calc(clamp(24px, 2.4vw + 14px, 44px) * var(--k))`, đậm 900, `letter-spacing: -0.01em`.
- Đọc từ trên xuống chỉ các phụ đề của 5 nhịp vẫn kể đủ chuyện.

### Khoảng cách

Đơn vị 4 px. Lề sân khấu `clamp(16px, 4vw, 48px)`. Phụ đề cách mép dưới `clamp(72px, 10vh, 112px)` để không đè thanh nhịp. Trên điện thoại 390 px: điện thoại chiếm 78% chiều cao sân khấu, chạy ra mép phải; nhân vật thu về góc trái dưới, cao 36%.

### Năm công cụ chiều sâu

| Công cụ | Dùng ở |
|---|---|
| Bóng lệch | điện thoại: `0 24px 48px -12px oklch(0 0 0 / .55), 0 2px 6px oklch(0 0 0 / .4)` |
| Viền sáng 1 px | mép trên điện thoại và chip: `inset 0 1px 0 oklch(1 0 0 / .14)` |
| Lớp xa: nhỏ + mờ | cảnh nền là file `.svg` của cảnh (không dùng Rive, để tối đa 2 canvas: Ớt và nhân vật), `scale(.92)`, `filter: blur(2px)`, độ mờ 0,55 khi điện thoại đã vào |
| Chồng lớp | chip dấu hiệu vắt qua mép điện thoại; nhân vật đứng trước mép trái điện thoại |
| Hạt phim | một SVG `feTurbulence` tĩnh phủ ground ở độ mờ 0,05, `pointer-events: none`; tắt khi giảm chuyển động |

### Chuyển động

| Việc | Thời lượng | Đường cong |
|---|---|---|
| Bấm nút HUD | 120 ms | `--ease` (`0.22,1,0.36,1`) |
| Chip vào | 250–320 ms | `out` |
| Đổi nhịp (mờ chéo + dịch 16 px) | 450 ms | vào `out`, ra `in` (`0.55,0,1,0.45`) |
| Điện thoại trượt vào | 600 ms | `out`, nhân vật theo sau 3 khung |
| Kính lúp di chuyển | 900–1400 ms | `inOut` (`0.65,0,0.35,1`) |
| Thở, trôi nhẹ của cảnh | 4–6 s, lặp | `sine` |

Chuyển động UI quá 300 ms chỉ có ở đổi nhịp, điện thoại vào, kính lúp: cả ba là dòng thời gian dàn dựng, không phải phản hồi nút. Chỉ animate `transform`, `opacity`, `clip-path`, `stroke-dashoffset`. Không có nhấp nháy quá 3 lần/giây.

## 6. Lộ trình Thiếu nhi (token, không bố cục mới)

```css
[data-track='nhi'] { --k: calc(var(--ku) * 1.1); --r-node: 28px; }
```

- Nút trên đường đi to hơn nhờ `--k`; bo góc thẻ thêm 4 px; màu chương dùng 4 màu ở data-model mục 2.
- Ớt nói mỗi màn một câu ≤ 12 chữ; đọc to mặc định bật.
- Nhân vật phim là `be`, cảnh mới `gamepad`, `tablet`, `diamond`, `backpack` dựng cùng kit, cùng ánh sáng với 24 cảnh cũ.
- "Thử thách cuối chương" dùng huy hiệu khiên (đã có icon) thay vương miện ải trùm.

## 7. Ba kiểu sáo mòn bị cấm

1. **Hacker đội mũ trùm, mã xanh chạy kiểu Matrix, đầu lâu, ổ khoá vỡ**: kiểu minh hoạ mặc định của mọi bài "an ninh mạng".
2. **Hoạt hình giải thích kiểu nhân vật dựng sẵn**: người phẳng cầm bảng kẹp giấy, màu cầu vồng pastel, bóng chữ "Ting!". Nhân vật ở đây dựng riêng bằng kit Rive, cùng phong cách Ớt.
3. **Còi báo động đỏ nhấp nháy, tam giác cảnh báo, emoji 😱 ⚠️ 🚨**: dọa người xem. Phim dạy bằng việc soi, không bằng sợ.

Thêm: không emoji ở bất kỳ đâu trong phim, không ảnh kho, không icon "AI lấp lánh".

## 8. Luật stageshow cho điện thoại trong phim

- Chữ thật chỉ ở tin nhắn đang kể (người gửi, nội dung, giờ). Tin cũ phía trên là vạch xám (`Bar`), không chữ.
- Điện thoại chiếm ≥ 2/3 sân khấu và chạy ra một mép; không đặt điện thoại lơ lửng giữa bốn khoảng trống, không có tấm nền dưới điện thoại.
- Thanh trạng thái và thanh home lấy từ `PhoneScene`, không vẽ tay thêm.
- Khung tĩnh của mỗi nhịp tự kể được chuyện (dùng cho chế độ giảm chuyển động và ảnh bộ giới thiệu): nhịp `soi` để sẵn cả gạch đỏ và chip.
- Không đổi chữ bằng cách thay cả khối; tin mới đẩy tin cũ lên.

## 9. Cổng kiểm (Phase 6, 7) → ghi `CINEMA-QA.md` cạnh file này

| Hàng | Qua khi |
|---|---|
| 18 luật chống slop | `rg` các mẫu cấm (`transition: all`, `background-clip: text`, `backdrop-filter`, `scale(0)`, hue 250–290) trong file mới ra 0 dòng |
| Tương phản | các cặp màu ở mục 5 đúng như bảng (đo lại sau khi dựng bằng `javascript_tool` + `getComputedStyle`) |
| Cỡ màn | `scripts/chup-man.mjs phim` 0 lỗi; Safari 390, 768, 1440 xem bằng mắt |
| Khung hình | trên Mac Retina (DPR 2), đo trong lúc phát nhịp `soi`: `avgFps ≥ 55` |
| Giảm chuyển động | bật Reduce motion: không kính lúp chạy, khung tĩnh đủ chữ, tự sang nhịp |
| Lỗi | `read_console` 0 lỗi; `.riv` tải được (HEAD 200) |
| Tiếp cận | mọi nút HUD có tên đọc được; Tab đi qua Bỏ qua, Dừng, Âm thanh, 5 vạch; phụ đề là chữ thật (không vẽ trong canvas) |
