# Quickstart: kiểm spec 005

Mỗi mục là một kịch bản chạy được, dùng làm điểm kiểm trước khi gắn tag. Chi tiết API ở [contracts/api.md](contracts/api.md), lệnh ở [contracts/cli.md](contracts/cli.md), dữ liệu ở [data-model.md](data-model.md).

## 0. Chuẩn bị (một lần)

```bash
cd ~/projects/cybersafe
npm ci
npm i --prefix .tools playwright@1 && npx --prefix .tools playwright install webkit chromium
NUXT_SESSION_PASSWORD=$(openssl rand -hex 24) NUXT_FEATURES=cai,phim,nhi,src,gopy,en npx nuxt dev --port 3000
```

Bản build để kiểm hoạt ảnh và khung hình (không dùng dev):

```bash
npx nuxt build && NUXT_SESSION_PASSWORD=$(openssl rand -hex 24) NUXT_FEATURES=cai,phim,nhi,src,gopy,en node .output/server/index.mjs
```

Tài khoản thực nghiệm để thử chặn: tạo ở `/chao`, chọn 13–17, đồng ý nghiên cứu, làm Pre-test. Từ lúc đó `inExperiment` đúng cho tài khoản này tới khi làm Post-test.

## 1. Nền không làm hỏng gì (đợt 0, kiểm lại ở mọi đợt)

| Bước | Mong đợi |
|---|---|
| `npm test` | qua hết, gồm `golden.test.ts` |
| `npm run check` | `OK`, không lỗi mới |
| `node scripts/make-vet-riv.mjs && node scripts/make-pirate-riv.mjs && node scripts/make-scenes-riv.mjs && git status --short public/` | chỉ thấy file cảnh mới (đợt 4), không file cũ nào đổi |
| `NUXT_FEATURES=` (rỗng), mở `/` | giống hệt bản trước: không nút xem phim, không mời cài app, không chọn ngôn ngữ |
| `curl -s localhost:3000/api/session` | có `"features"` với mọi giá trị `false` |

## 2. US1: cỡ màn, cài app, mất mạng

| Bước | Mong đợi |
|---|---|
| `node scripts/chup-man.mjs` | in `13 trang × 10 cỡ: 0 lỗi tràn, 0 nút nhỏ, 0 chữ bị cắt, 0 lỗi console`; mở `.cache/man-hinh/<lần mới>/tong.png` xem lướt |
| `node scripts/chup-man.mjs --may chromium` | như trên |
| Safari qua mcp-safari, 390 và 1440: trang chủ, chơi một bài | không tràn ngang (`document.documentElement.scrollWidth <= innerWidth`) |
| Chrome Android thật: chơi xong 1 bài, về trang chủ | hiện lời mời cài; bấm Cài thì hộp cài của Chrome hiện; `stat:cai` có `hoi`, `dong-y` |
| iPhone Safari thật | hiện hướng dẫn hai bước Chia sẻ, Thêm vào MH chính |
| Mở link trong Messenger hoặc Zalo | hiện "Mở bằng trình duyệt để cài" + nút chép link |
| Đã cài, mở từ màn hình chính, tắt mạng, mở lại | trang chủ hiện, dải "Đang ngoại tuyến"; bấm vào bài báo "Cần mạng để vào bài" |
| Tài khoản thực nghiệm | không thấy lời mời cài (cờ `cai` tắt với `inExperiment`) |

## 3. US2: phim bài học

| Bước | Mong đợi |
|---|---|
| Khách mới, bấm bài 1 chương 1 | vào `/phim?c=1&tiep=1-0`, phim tự chạy 5 nhịp, hết phim vào bài `1-0` |
| Bấm bài 1 chương 1 lần nữa | vào thẳng bài (đã xem); nút "Xem phim" trên băng chương vẫn mở lại được |
| Đang ở nhịp `soi` | phim dừng chờ; chạm cụm dấu hiệu thì kính lúp tới cụm đó; chạm Tiếp thì đi tiếp |
| Bấm Bỏ qua ở giây 20 | vào bài; `stat:phim` có `c1:bo` tăng 1 |
| Tắt âm | phụ đề vẫn đủ, nhịp không bị kéo dài vì đọc |
| Bật Reduce motion (Cài đặt hệ thống) | khung tĩnh từng nhịp, tự sang nhịp sau, không có kính lúp chạy |
| Tắt mạng sau khi đã xem phim 1 lần | mở lại phim vẫn chạy từ đệm |
| DevTools mạng, lần xem đầu | kịch bản + nhân vật ≤ 300 KB; bắt đầu chạy < 2 s ở chế độ "Fast 4G" |
| Mac Retina, bản build, đo trong nhịp `soi` (đoạn mã ở awwwards-auteur-director 7.3, bỏ phần cuộn) | `avgFps ≥ 55` |
| Tài khoản thực nghiệm: `curl` `/api/phim/c1` kèm cookie | 403 `Chưa mở`; giao diện không có nút xem phim |
| `node scripts/chup-man.mjs phim` | 10 phim × 5 nhịp × 2 cỡ, 0 lỗi |
| Soát `CINEMA-QA.md` | mọi hàng PASS |

## 4. US3: lộ trình Thiếu nhi

| Bước | Mong đợi |
|---|---|
| Khách mới, chọn "Dưới 13 tuổi" ở `/chao` | trang chủ hiện 4 chương Thiếu nhi (7–10), mỗi chương 8 nút; đọc to đã bật; chữ to hơn |
| Chơi bài `7-0` | không có câu nào ngoài `KID_BANK`; không Hải tặc; không cuộc gọi |
| Hồ sơ đổi tuổi sang 13–17 | về lộ trình chính, tiến độ chính còn nguyên; đổi lại "<13" thì tiến độ Thiếu nhi còn nguyên |
| `curl -X POST /api/run -d '{"mode":"bai","lesson":"7-0","guest":{"age":"18-59"}}'` | 403 `Lộ trình này chưa mở` |
| Tài khoản thực nghiệm sửa tuổi qua `PUT /api/me/progress` | 403 `Đang làm thực nghiệm, chưa đổi tuổi được` |
| `npm run check` | mỗi chương 7–10 có ≥ 24 mục đủ dạng; 0 chữ cấm; mọi mục có `src` |
| Xuất dữ liệu nghiên cứu ở admin | cột tuổi vẫn 4 mã cũ, không có dòng nào của người "<13" |

## 5. US4: tiếng Anh

| Bước | Mong đợi |
|---|---|
| `/chao` chọn English | toàn bộ trang người chơi tiếng Anh; không hỏi đồng ý nghiên cứu |
| `node scripts/i18n.mjs --kiem` | mã thoát 0 |
| `node scripts/chup-man.mjs --lang en` rồi dò chữ có dấu trong ảnh bằng `bao-cao.json` (trường `viet`) | 0 chuỗi tiếng Việt lọt, ngoài tên riêng trong danh sách cho phép |
| Chơi một bài "Soi màn hình" tiếng Anh | chạm đúng cụm được chấm đúng; giải thích tiếng Anh |
| Hỏi Ớt bằng tiếng Anh | trả lời tiếng Anh |
| Hải tặc tiếng Anh (`PIRATE_FORCE=1`) | tình huống tiếng Anh, qua bộ kiểm an toàn |
| `npm run check` | `en: đã duyệt X/Y (100%)` cho mọi bộ trước khi bật cờ `en` |
| Sửa một câu tiếng Việt trong `cases.json` rồi `npm run check` | cảnh báo `fp lệch` đúng id đó; lúc chạy câu đó không vào bài tiếng Anh |
| Tài khoản thực nghiệm đặt cookie `lang=en` | mọi thứ vẫn tiếng Việt |

## 6. US5: sẵn sàng khi Bộ Công an giới thiệu

| Bước | Mong đợi |
|---|---|
| Mở `/chinh-sach` | đủ 5 mục: thu gì, để làm gì, giữ bao lâu, ai xem, xin xoá thế nào; thầy hướng dẫn đã duyệt thời hạn |
| `NUXT_AI_OFF=1`, gọi `/api/chat` | 503 `Ớt đang nghỉ, mai hỏi tiếp nhé`; chơi bài vẫn bình thường, không Hải tặc |
| `NUXT_SIGNUP_CLOSED=1`, đăng ký | 503 kèm câu "vẫn chơi được không cần tài khoản" |
| Admin xoá một tài khoản thử | trả danh sách khoá đã xoá; đăng nhập bằng tài khoản đó báo sai; bảng xếp hạng không còn tên |
| Đo tải trên máy chủ thật (sau 23 giờ, `NUXT_BENCH_TOKEN` đã đặt) `N=500`, `1000`, `2000` | p95 mọi API < 1 s ở 2000; 0 lỗi 5xx; RSS container < 900 MB; ghi kết quả vào `docs/mo-phong/` |
| Sau đo | xoá `NUXT_BENCH_TOKEN`, chạy `xoa-bench.mjs`, kiểm `stat:players` không có `bench-` |

## 7. Không lệch số liệu thực nghiệm (mọi đợt)

Sau mỗi lần deploy trong Pha 2, admin chạy truy vấn qua `docker compose exec redis redis-cli`:

```bash
redis-cli --scan --pattern 'evphim:*' | xargs -r redis-cli lrange 0 -1 | grep -c '"uid":"<uid thực nghiệm>"'   # phải 0
redis-cli lrange gy:list 0 -1 | grep -c '"uid":"<uid thực nghiệm>"'                                          # phải 0
```

Và trong giao diện tài khoản thực nghiệm: lộ trình 6 nút, không phim, không mời cài, không chọn ngôn ngữ, không form góp ý.

## 8. Tiến độ người chơi giữ nguyên (mọi đợt)

1. Trước khi gắn tag: đăng nhập admin, mở `/api/admin/tien-do`, lưu thành `.cache/tien-do-truoc.json`.
2. Deploy, chờ `/trien-khai.txt` báo THÀNH CÔNG đúng tag.
3. Mở lại, lưu `.cache/tien-do-sau.json`.
4. `node scripts/so-tien-do.mjs .cache/tien-do-truoc.json .cache/tien-do-sau.json` → `khớp Y/Y`, mã thoát 0.

## 9. Lan toả (US6)

| Bước | Mong đợi |
|---|---|
| Mở `/?src=fb-thu`, rồi mở tab khác cùng link | `stat:src:ghe` `fb-thu` = 1 (mỗi tab một lần, không đếm trùng khi tải lại) |
| `/?src=AB CD!` | đếm vào `khac` |
| Đăng ký sau khi vào bằng `src` | `stat:src:tk` tăng |
| Gửi góp ý 6 lần trong 1 giờ | lần 6 bị 429 |
| Tuổi "<13" | không thấy form góp ý |
| Admin tab Lan toả | bảng nguồn, 200 góp ý mới nhất, số liệu phim và cài app; nút tải xlsx |
