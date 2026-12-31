## Bản v1.3.1 (2026-12-31)
- Sửa <html lang> quay về vi trên trang tiếng Anh.
- Đăng xuất thì lấy lại cờ tính năng, nút đổi tiếng hiện ngay. Trước đó phải tải lại trang.

## Bản v1.3.0 (2026-12-29): bản tiếng Anh đã lên web
- Máy chủ báo THÀNH CÔNG lúc 2026-12-29T21:38:23+07:00 (commit 232c4da).
- Máy chủ để trống `NUXT_FEATURES` nên cờ `en` bật sẵn trong `nuxt.config.ts`. Muốn tắt: đặt `NUXT_FEATURES=` trong `/srv/cybersafe/.env` rồi khởi động lại container.
- Đã kiểm trên web thật bằng trình duyệt ẩn, chặn mọi lệnh ghi: trang chính và Hồ sơ, tiếng Anh và tiếng Việt. Việc khóa tiếng Việt cho người thực nghiệm chỉ kiểm bằng `test/features.test.ts`.
- Đã sửa ở v1.3.1: trang tiếng Anh tải xong bị đổi lại `<html lang="vi">` (`lang.client.ts` giờ đặt qua `useHead`). Web thật v1.3.0 còn lỗi này.
- Gốc lỗi: 5.363 trên 7.301 mục trong `en.json` là Google Dịch; chữ Việt không dấu, tên người, câu chen số và câu sinh từ mẫu không khớp từ điển nên phải dịch máy lúc chạy; admin và khảo sát bị bỏ qua.
- Đã dịch lại bằng agent Haiku, soát hai lượt, rồi Opus soát trọn kho lần nữa và sửa 2.724 chuỗi còn trật tự từ kiểu Việt. `TAND khu vuc {#}` dịch là Region, không phải District: cấp quận đã bỏ từ 2025 và game coi việc xưng cấp quận là dấu hiệu giả. `node scripts/i18n.mjs --kiem` báo 10.479 chuỗi, sót 0. `test/en-du.test.ts` chặn sót về sau. Cách làm: [03-dich](docs/san-xuat/03-dich/CONTEXT.md).
- Hải tặc AI, thư mã đặt lại mật khẩu và mức cảnh báo của chatbot có bản tiếng Anh.
- Người đang trong thực nghiệm vẫn bị khóa ở tiếng Việt (`featuresFor`), nên bản Anh của pre/mid/post chưa ai thấy. Muốn mở phải có người thẩm định bản dịch thang đo.
- Hết nháy tiếng Việt lúc tải: `lang.client.ts` chờ đủ cờ và từ điển rồi mới cho Nuxt dựng trang; `server/plugins/lang.ts` đọc cookie `cs-lang` để trả `<html lang>`, tiêu đề, mô tả đúng ngôn ngữ. Trang vẫn là SPA, chưa chuyển sang SSR.
- Banner đầu phần: hình là một ô trong hàng, trước đó đặt `absolute` chỉ chừa chỗ một nút nên bị nút video đè.
- Trang chia sẻ `/h/<mã>` và ảnh `og-hoi.png` vẫn tiếng Việt vì không biết người nhận dùng tiếng gì.

## Bản v1.2.2 (2026-12-24): giao diện mới cho pre/mid/post test và các màn còn sót
- Gộp hai nhánh ghi bên dưới (`redesign/test-pages`, `redesign/leftovers`); hai mục đó giờ đã phát hành trong bản này.
- Giờ lên web: 2026-12-24T18:03:27+07:00 (theo `/trien-khai.txt`). Ghi giờ này vào phần hạn chế của đề tài: giao diện đổi giữa pre-test và post-test.
- Đã kiểm trên bản build với kho giả: 121 test, `npm run check`, đi hết pre/mid/post (390 và 1280 px, nộp giả), `/chao`, `/khao-sat`, trang 404.

## Chưa phát hành (nhánh `redesign/leftovers`, 2026-12-24): dựng lại các màn v1.2.0 còn sót
- Đã sang giao diện mới: hỏi tuổi và đồng ý nghiên cứu (`/chao`), khảo sát SUS (`/khao-sat`), màn cho người thân xem giúp (`/hoi`), báo mất mạng khi chưa tải được bài (`choi.vue`), thư gửi mã (`server/utils/mail.ts`, chỉ đổi màu và cỡ chữ). Trang lỗi 404 và 500 trước là trang tiếng Anh mặc định của Nuxt, giờ là [error.vue](app/error.vue).
- Câu hỏi SUS, câu đồng ý nghiên cứu, dữ liệu gửi đi và API giữ nguyên. Pre/Mid/Post-test làm ở nhánh khác (`redesign/test-pages`), nhánh này không đụng.
- Mặt người ở màn hỏi tuổi (`public/art/tuoi/`) cắt từ nhân vật phim trong `app/assets/nguoi/`.
- Khi chạy `nuxt dev`, sửa CSS nóng có thể làm `cu.css` tràn ra mọi trang (nút viết hoa). Bản build không bị; soi giao diện thì dùng bản build.
- Nhãn hộp đăng nhập đo lại trên bản build: nhỏ nhất 16 px, không còn 14 px.

## Bản v1.2.1 (2026-12-24): chatbot báo lý do khi hỏng
- Trên v1.2.0, `/api/chat` trả 502. Mã cũ nuốt lỗi Gemini nên chưa biết nguyên nhân.
- Giờ lỗi trả kèm `data.reason` (model, mã, ms) đọc được từ ngoài, nhật ký có dòng `[gemini]`; quá giờ hay 5xx thì sang model dự phòng trước, mỗi lần thử 12 giây. Thử trong container: `trien-khai/thu-gemini.mjs`.

## Chưa phát hành (nhánh `redesign/test-pages`, 2026-12-24): giao diện mới cho pre/mid/post test
- Người dùng yêu cầu ngày 24/12, thay quyết định giữ `pre-test.vue` ở giao diện v1.1. Admin vẫn giữ giao diện cũ. Mọi màn nằm trong [pre-test.vue](app/pages/pre-test.vue), dùng lại `SkyBg`, `Vet`, `Art`, `Pop`, `RewardStage`.
- Chỉ đổi giao diện: chữ câu hỏi, thứ tự, đáp án, API, bản nháp, phím tắt, nhịp chuyển câu (420 ms chờ, 300 ms trượt) giữ như cũ.
- **Khi phân tích số liệu**: ai làm pre-test trước bản này đã thấy giao diện khác với mid/post. Ghi điều này vào phần hạn chế của đề tài, kèm giờ phát hành.
- `useNight()` trả về ban ngày khi `forceLight` bật, để trang kiểm tra không lấy tranh đêm.

## Bản v1.2.0 (2026-12-23): giao diện mới
- Vòng 1 người dùng khen đúng hướng, đòi đẹp hơn nữa; sau đó muốn nhân vật phẳng, 2D hơn. Vòng 2: "thế giới trên trời của Ớt", tranh màu bệt một bậc tối cắt nét, trời đổi màu theo phần học, chế độ Tối là ban đêm. Xong màn Học, đủ năm dạng câu, chuỗi ngày, lên cấp, nhân đôi KN, kết quả. Đọc [DESIGN.md](docs/redesign/DESIGN.md).
- Tranh dựng bằng mã: [scripts/3d/README.md](scripts/3d/README.md), ra `public/art/`.
- Mọi nhân vật (Ớt, sáu người trong phim, hải tặc và tàu) dựng lại bằng Blender, tô phẳng kiểu 2D; đã gỡ hẳn Rive, gói `@rive-app/canvas-lite` và `wasm-unsafe-eval` trong CSP. Hình, lệnh render, tư thế: [OT.md](docs/redesign/OT.md). Xem ở `/xem-hoat-anh?f=vet`, `?f=nguoi`, `?f=hai-tac` khi chạy dev; muốn xem phim thì thêm `NUXT_FEATURES=phim,nhi,en`, ép hải tặc ra thì `PIRATE_FORCE=1`.
- Phim đổi diễn viên: Chị Mai thành `nguoi-lon-nu`, Minh và Hùng thành `teen-nam`; lời thoại không đổi.
- Người dùng chê màn lên level và nhân đôi KN "phèn, ai slop" (22/12). Đã dựng lại mọi màn cùng loại thành cảnh: lên level, nhân KN, chuỗi ngày, kết quả thắng và thua, hết tim, đang lưu, rương giải lao, trận hải tặc, bảy popup, hai bong bóng chuỗi ngày và KN, trò Gác cổng. Dùng lại [RewardStage.vue](app/components/RewardStage.vue) (cảnh, bảy tông), [Pop.vue](app/components/Pop.vue) (popup), [Chest.vue](app/components/Chest.vue) (rương). Luật ở [DESIGN.md](docs/redesign/DESIGN.md) mục 5.
- Popup "Nộp bài" của pre-test cố ý để nguyên vì trang đó đang chạy thực nghiệm.
- Sửa kèm: cuộn ngược lên đầu lộ trình, dải tên phần không còn kẹt ở phần dưới.
- Mọi gói trong [PLAN.md](docs/redesign/PLAN.md) đã gộp. Người dùng cho phát hành ngay, không chờ Post-test.
- **Pre-test và admin giữ nguyên giao diện v1.1** (font, màu, Ớt cũ), để các lần đo giống nhau. Hai trang gọi `useOldLook()` nên `<html>` có lớp `cu`; `cu.css` chỉ áp cho lớp đó, `main.css` cho phần còn lại (bộ khoanh ở đầu `nuxt.config.ts`). Ớt cũ là [VetCu.vue](app/components/VetCu.vue), ảnh động ở `public/cu/`, chạm vào không còn động tác. Đổi `main.css` thì hai trang này không đổi theo. Sau Post-test muốn bỏ thì xóa `cu.css`, `VetCu.vue`, `public/cu/`, `useOldLook`.
- So từng điểm ảnh với v1.1.3 (Chromium, 390 và 1280 px, cỡ Vừa và Rất to): 28 ảnh pre-test lệch nhiều nhất 4 px, che phần Ớt; admin chỉ khác đồng hồ giờ cập nhật.
- Màn Học: nút "Về bài đang học" khi cuộn xa, bài khóa nêu bài cần làm trước. Ngoài màn Học, nút Hỏi Ớt nằm ở 192 px trống cuối trang nên không che chữ (`test/che-noi-dung.test.ts`).
- Trang chủ và Giới thiệu là phim cuộn (GSAP): [LANDING.md](docs/redesign/LANDING.md).
- Chưa thử: ứng dụng Safari và điện thoại thật (mới thử nhân WebKit của Playwright), máy yếu thật.
- Nút trả lời ở cỡ "Rất to": thử 2.600 bước trên bản build, WebKit và Chromium, năm cỡ màn, không lần nào bấm hỏng. Nút "Nghe lại" của cuộc gọi trên máy tính bị đảo che, đã sửa.
- Chạy thử: `NUXT_SESSION_PASSWORD=<chuỗi bất kỳ từ 32 ký tự> npx nuxt dev --port 3021`. Thiếu biến này thì `/api/session` báo 500.
- Màn thưởng đã chụp bằng nhân WebKit (Playwright), giống Chrome. Chưa thử: ứng dụng Safari, điện thoại thật.

## Trong v1.2.0: icon và asset dựng bằng Blender (2026-12-23)
- Icon, huy hiệu, khiên cấp, đồ thưởng, cảnh popup và trò Gác cổng vẽ lại bằng Blender (nhánh `redesign/duo-assets`), bảng ảnh ở `docs/redesign/mau/asset.html`, tên và cách đặt ở [COORD.md](docs/redesign/COORD.md) mục 10. Thêm nhiệm vụ hay huy hiệu mới thì phải vẽ ảnh, `test/art.test.ts` nhắc. Nút chức năng nhỏ (đóng, quay lại, dấu tích) và icon trong điện thoại giả vẫn là nét `currentColor`.

## Bản v1.1.2 (2026-12-23): giữ chế độ tối sau khi tải lại
- `htmlAttrs` trong `nuxt.config.ts` đặt cứng `data-mode="light"` nên đè lựa chọn đã lưu. Đã bỏ; `useStore.ts` tự đặt theo cài đặt (chưa chọn thì sáng).
- Hết nháy sai màu lúc tải: script nhỏ trong `nuxt.config.ts` đặt `data-mode` trước khi vẽ.
- Chữ màu thương hiệu dùng `--brand-ink` (nền tối thì sáng lên, theo `--ink-mix`); `--brand` chỉ cho nền và viền. `test/dark-mode.test.ts` giữ cả ba điều này.
- Bỏ ghi chú soạn thảo lộ ra trong lời giải `vneid_apk` (nội dung "bỏ Công an cấp huyện" đúng: Nghị định 02/2025/NĐ-CP, từ 01/3/2025). `test/ghi-chu-noi-bo.test.ts` chặn tái diễn; bản vàng đã ghi lại, chỉ khác đúng câu này.
- Trang pre-test luôn nền sáng như v1.1.1 (`forceLight` trong `useStore.ts`), vì đây là công cụ đo.

## Bản v1.1.2 (2026-12-23): trò Lướt thông báo chấm ngược
- **Mốc bản sửa lên máy chủ:** 2026-12-23T08:25:47Z (15:25:47 giờ Việt Nam). Trang mở sẵn từ trước vẫn chạy bản cũ tới khi tải lại, nên sau mốc này vẫn có thể còn ít sự kiện chấm sai.
- **Lỗi:** từ 4ec2671 (11/11/2026) tới v1.1.1, chạm chặn tin lừa thì mất tim, chạm nhầm tin thật thì được điểm. Đã sửa ở `tap()` trong `GameNotify.vue`, có `test/giai-lao.test.ts`.
- **Dữ liệu cũ** (`mode: mini-thongbao`, `kind: notify`): `correct` luôn bằng `!scam`, nên không cho biết người chơi làm gì. Giá trị này sai ở mọi lần **chạm** và đúng ở mọi lần **để trôi**. Đừng dùng thẳng.
- **Admin và file xuất đã tính lại từ v1.1.3** (`server/utils/notify-fix.ts`, chạy trong `readEvents()`, không ghi vào kho). Thống kê dùng giá trị đã sửa và bỏ dòng bị loại. Bộ "Từng quyết định" giữ `correct` gốc, thêm `correct_fix` và `fix` (0 không cần sửa, 1 chắc chắn, 2 suy theo thứ tự tin, 3 đến 5 là loại); `sdt` tính theo `correct_fix`. Test ở `test/notify-fix.test.ts`.
- **Trang mở sẵn từ trước mốc** vẫn gửi số ngược tới khi tải lại. Sự kiện không ghi phiên bản hay giờ mở trang, nên v1.1.3 nhận ra bản cũ qua chính `correct`: dòng `correct = scam` chỉ bản mới ghi được; dòng `correct = !scam` có `rtMs` từ 1000 tới dưới 4000 chỉ bản cũ ghi được. Xét theo từng lượt và theo giờ máy chủ nhận (`recv`). Lượt có dấu hiệu bản mới thì giữ nguyên, có dấu hiệu bản cũ thì sửa cả lượt, không có gì thì giữ nguyên.
- **Còn sót:** sau mốc, lượt bản cũ mà mọi lần chạm đều chậm từ 4000 ms (hoặc nhanh dưới 1000 ms) thì không nhận ra, `correct` vẫn ngược và `fix` bằng 0. Chọn vậy để không lật nhầm dòng đúng. Sau mốc cũng không loại dòng dưới 150 ms của bản mới (máy bật giảm chuyển động).
- **Đã thử v1.1.3:** chơi tự động ngẫu nhiên bản v1.1.1 và v1.1.2 trên Chromium, WebKit (270 sự kiện). Bản mới: 153/153 giữ nguyên. Bản cũ nhận trước mốc: đúng 117/117; nhận sau mốc: đúng 115/117, hai dòng còn ngược.
- **Khi đổi trò này:** nếu tin trôi nhanh hơn 4000 ms thì dấu hiệu trên sai, phải sửa `notify-fix.ts` trước.
- **Khôi phục từng sự kiện:** `D(i) = max(4000, 6500 − 250·i)` ms, `chạm = rtMs < D(i)`, `correct = chạm ? scam : !scam`. Áp lên dữ liệu của bản đã sửa thì `correct` giữ nguyên, miễn là biết đúng `i`. Lượt bản mới có thể quá ba tin lừa, nên đừng cắt lượt theo tin lừa thứ ba ở dữ liệu mới.
- **Tìm `i`** (không được ghi lại): xếp sự kiện của từng `player` theo `t`. Nếu `(t − rtMs)` cách `t` của sự kiện trước khoảng 1600 ms (đo được 1600 đến 1605) thì cùng lượt, `i` tăng 1; khác thì là lượt mới, `i = 0`. Không chắc `i` thì chỉ nhận `rtMs` dưới 4000 (chạm), còn lại bỏ.
- **Đã thử:** chơi tự động bản 9267ff6 trên Chromium, WebKit và Chromium chậm 6 lần: 218 sự kiện, 32 lần chạm trong 200 ms cuối, đoán đúng cả 218. Chạy thêm 218 sự kiện ở bản G6 chưa sửa cách chấm: sai 2, đều là chạm sau `D(i)` 3 và 19 ms. Chưa thử với dữ liệu thật trên máy chủ.
- **Giới hạn:**
  - Máy bật "giảm chuyển động" ở bản cũ: tin trôi hết ngay, `rtMs` chỉ khoảng 50 ms trở xuống (28/28 lần trôi bị đoán nhầm là chạm). Bỏ mọi dòng `rtMs` dưới 150 ms; người thật không chạm nhanh vậy.
  - Tin trôi thường kết thúc trễ hơn `D(i)` 2 đến 52 ms, máy chậm tới 248 ms. Dòng vượt `D(i)` quá 300 ms (ví dụ chuyển sang tab khác) thì không chắc, nên bỏ.
  - Mất sự kiện ở đầu hoặc giữa lượt làm `i` lệch. Kiểm bằng cách đếm: lượt cũ chơi hết luôn có đúng 3 tin lừa, tin thứ ba là tin cuối.
  - Sự kiện `session` của trò này không khôi phục được. Tin lừa nào cũng làm mất tim dù chạm hay không, nên lượt nào cũng thua ở tin lừa thứ ba (62/62 lượt thử); chưa ai thắng được trò này.
  - Người chơi cũ bị báo đúng sai ngược khi chạm, nên có thể đã đổi cách chơi. Không so thẳng số trước và sau khi sửa.

## Bản v1.1.1 (2026-12-22): sửa kẹt "Đang ngoại tuyến"
- `/api/session` lỗi khi máy vẫn báo có mạng (máy chủ chập chờn, lúc chuyển bản) làm thanh ngoại tuyến kẹt và chặn vào bài tới khi tải lại trang. `init()` ở `app/composables/useAccount.ts` giờ tự thử lại sau 10 giây và tắt thanh khi gọi được. Đã thử trên bản build: tắt máy chủ, tải lại, bật lại thì sau ≤ 10 giây vào bài được.

## Bản v1.1.0 (2026-12-22): spec 005 (sau cờ) + khảo sát SUS, đã push `main` và gắn tag
- Trang `/khao-sat` (10 câu SUS 1–5, nguyên văn bản Việt của tác giả; có bản Anh trong `en.tay.json`), nút ở Hồ sơ, popup `SusPrompt` ở trang chính: sau lượt chơi thứ 3, "Để sau" hỏi lại sau 3 ngày, tối đa 3 lần, làm xong thì thôi. Mỗi người chơi (mã `player`, không cần đăng nhập) làm một lần; người chơi không thấy điểm, chỉ thấy lời cảm ơn.
- Server: `POST /api/sus` lưu `sus:<player>` (409 nếu làm lại), admin tab SUS (`/api/admin/sus`), xuất `dang=sus` (sav/xlsx/csv). Chấm điểm ở `app/data/sus.ts`, test `test/sus.test.ts`. Popup không mở khi sheet khác (mời cài app) đang mở.
- Trên QCV `NUXT_FEATURES` rỗng nên phim, tiếng Anh, mời cài app đang tắt; SUS chạy không cần cờ (bản Anh chỉ thấy khi bật `en`).

# HANDOVER – CyberSafe (tinh-tao)

## Góp ý A05 (2026-12-20, spec 005: phim + tiếng Anh xong, chưa commit/deploy). Việc: [tasks](specs/005-gop-y-a05/tasks.md)
- Cờ: `NUXT_FEATURES` (rỗng = tắt hết; bản này cần `cai,phim,en`), `featuresFor(ts)` ở `server/utils/features.ts` luôn tắt với `inExperiment`. Công tắc khẩn `NUXT_AI_OFF`, `NUXT_SIGNUP_CLOSED`. Biến mới phải có trong `/srv/cybersafe/.env` trước khi gắn tag.
- Thiết kế: [plan](specs/005-gop-y-a05/plan.md), [research](specs/005-gop-y-a05/research.md), [data-model](specs/005-gop-y-a05/data-model.md), [api](specs/005-gop-y-a05/contracts/api.md), [COMMIT-SHEET](specs/005-gop-y-a05/COMMIT-SHEET.md), [quickstart](specs/005-gop-y-a05/quickstart.md).
- Đã làm: cờ, test vàng, `scripts/chup-man.mjs` (10 cỡ màn), ngoại tuyến + mời cài app, 4 nhân vật Rive, 6 phim `app/data/phim/c1–c6.json`, API `/api/phim/[id]` và `/xem`, trường `seen`.
- Phim (20/12, theo góp ý người dùng): chạy liền, không khoảng chết. Thời lượng tính bằng `beatLen()` ở `app/utils/film.ts` (bỏ `dur`, `stop`). Chạm để dừng/chạy, giữ để 2×, Space dừng, giữ → tua 2×, ← → nhảy nhịp, ↑↓ đổi tốc độ, m tắt tiếng, Esc bỏ qua. Thanh điều khiển tự ẩn.
- Sửa đợt 2 (20/12 chiều, theo ảnh người dùng gửi): bỏ Ớt khỏi phim; dừng rồi chạy tiếp, giữ 2×, đổi tốc độ, bật tiếng đều đọc tiếp từ chữ đang dở (`useFilm.say(k, start)` + `onboundary`; `useSound` chờ 80 ms sau `cancel` cho Safari); bỏ lớp nhiễu SVG động và `drop-shadow`/`blur` (WebKit vẽ bằng CPU từ 9–12 fps lên 60 fps mọi cảnh); bố cục lưới, phụ đề có dải riêng, người/đạo cụ/điện thoại đặt bằng container query nên không đè nhau; điện thoại nằm ngang (cao ≤ 500 px) chia hai cột; danh sách dấu hiệu tự chọn chỗ trống (`FilmLens.place`); CallScreen chạy theo đồng hồ phim (`at`, `span`), không còn nút "Nghe lại" trong phim.
- Quy tắc chữ: không dùng kiểu "A · B" ở bất cứ đâu trên web (kể cả admin, email, câu Q5.3). Tách bằng khoảng cách, dấu phẩy hoặc hai dòng.
- Tiếng Anh: dịch trên DOM thay cho `t()` từng component, xem mục "Đổi cách làm" ở Phase 8 trong tasks. Từ điển `app/locales/en.json` sinh bằng `node scripts/i18n.mjs` (máy dịch Google miễn phí, kết quả tạm ở `.cache/i18n-mt.json`), bản dịch tay ở `app/locales/en.tay.json` (đè máy dịch). Câu thiếu thì dịch lúc chạy qua `/api/dich`. Nút ngôn ngữ `LangSwitch` cạnh nút KN và trên Landing; Landing mời "Switch to English" nếu trình duyệt không phải tiếng Việt. Phần thực nghiệm và trang admin giữ tiếng Việt.
- Lưu ý: Google chặn tốc độ theo IP; lần chạy 20/12 còn ~2.900 câu kho chưa có trong `en.json` (các câu đó dịch lúc chạy, chậm lần đầu). Chạy lại `node scripts/i18n.mjs` để điền tiếp (bỏ qua câu đã có). `/api/dich` gửi chữ trên màn hình sang Google Translate; tên người chơi và tin tự gõ có `data-no-tr` nên không bị gửi.
- Kiểm gần nhất (20/12 tối): `npm test` 90/90 (bản vàng ghi lại vì đổi chữ Q5.3, đã kiểm thứ tự chọn câu không đổi), `npm run check` OK, `npx nuxt build` OK, links 0 lỗi, `chup-man` 120 màn tiếng Việt 0 lỗi; tiếng Anh sửa xong nút nhỏ/tràn, chữ Việt còn lọt là tên riêng và câu kho chưa có bản dịch. WebKit 60 fps mọi cảnh (390, 844 ngang, 1440); độ trễ bấm khi CPU chậm 6× là 24–88 ms.
- `server/utils/gtx.ts`: Google trả 429/403 thì nghỉ 60 giây và báo lỗi ngay (trước đây thử lại 4 lần, treo ~15 giây mỗi yêu cầu). IP máy này đang bị Google chặn nên còn ~3.100 câu kho chưa có trong `en.json`; chúng dịch lúc chạy trên máy chủ.
- Audit + dịch tay (20/12 đêm, hai agent):
  - Câu bị dịch từng mảnh: `PhoneScene` chia bong bóng thành vùng chạm, mỗi vùng một text node. `en.tay.json` giờ lưu cả câu, chia vùng bằng `‖`; `i18n.mjs` sinh khóa câu liền và khóa `‖`+câu; `--gop` chỉ gộp bản tay, không gọi máy dịch.
  - Đã dịch tay ~1.190 câu: phim, giao diện, questions.json, scenarios.json (`en.tay.json` ~1.840 mục).
  - Còn lại: khuôn `templates.js` và `bosses.js` (801 chuỗi) ghép tên ngẫu nhiên lúc chạy nên không khớp từ điển, còn chữ Việt ở `/choi?bai=1-0`. `cases.json` ~6.940 câu vẫn dịch máy lúc chạy. Số tiền vẫn kiểu Việt (`app/utils/i18n.ts`).
  - `/api/dich`: trả `null` đúng vị trí; trần 1000 ký tự/câu, 6000/yêu cầu; 150.000 ký tự/IP/ngày, 3 triệu ký tự/ngày chung; cache `tinhtao:mt2`. Trong `gtx.ts`, khi phải dịch lại từng câu: chạy 4 câu song song, mỗi câu thử một lần, chờ tối đa 8 giây.
  - Audit đã sửa: cờ tắt ngay khi đồng ý nghiên cứu (`usePretest.ts`), `beforeinstallprompt` chỉ chặn khi bật `cai`, lỗi tải phim thì vào thẳng bài, bỏ qua phim ghi `seen ≥ 1`, có mạng lại thì `init()` tài khoản.
  - Chưa làm: `NUXT_AI_OFF`/`NUXT_SIGNUP_CLOSED` chưa có mã dùng (T073, T074); nút 44 px, bố cục ngang, bỏ "·" không đi sau cờ nên nhóm thực nghiệm cũng thấy; lời đọc đầu phim trên Safari iOS có thể im tới lần chạm đầu (chưa thử máy thật).
  - Kiểm: `npm test` 92/92, `npm run check` OK; chụp màn tiếng Anh 12 trang × 10 cỡ không lỗi, chữ Việt chỉ còn lọt ở nội dung sinh từ khuôn.
  - Audit đợt 2: `en.tay.json`/`en.json` hợp lệ, không khóa trùng, mọi bản `‖` khớp số vùng câu gốc, không bản rỗng, không "A · B". Thêm `data-no-tr` cho gốc trang admin và pre-test (trước đây người đang để tiếng Anh vào hai trang này bị dịch DOM). Typecheck không có lỗi mới so với HEAD.
  - Còn mở (file của agent dịch): `useT.flush` chạy chồng khi hàng đợi dài nên gửi trùng, dễ chạm `localLimit` 30/phút rồi để nguyên tiếng Việt; `lang.client` khi về tiếng Việt lần hai trong 30 giây không tải lại mà observer vẫn dịch, `router.afterEach` cộng dồn mỗi lần bật tiếng Anh; `i18n.mjs` giữ khóa `‖` cũ nếu bản tay bỏ `‖`.
- Cần người dùng: email liên hệ (T068), thời hạn giữ dữ liệu (T070), soát bảo mật (T081), duyệt bản dịch kho câu (T141).
- Việc tiếp: deploy cần người dùng đồng ý gắn tag; thêm `en` vào `NUXT_FEATURES` trên QCV. Khi Google hết chặn, chạy `node scripts/i18n.mjs` để điền nốt câu kho (bản dịch tay trong `en.tay.json` đã gộp vào `en.json`).

## Chuyển sang máy chủ QCV (2026-12-16)
- Bản thật chạy trên máy chủ QCV (Docker: app + srh + Redis, Caddy lo HTTPS), không còn chạy trên Vercel/Upstash. Dữ liệu đã chép hết từ Upstash (11.863 khóa, khớp từng khóa). Upstash giữ làm dự phòng tới ít nhất 15/01/2027.
- Deploy: gắn tag `v…` (push `main` chưa đổi game). Trạng thái ở `https://cybersafe.ai4education.tech/trien-khai.txt`. Chi tiết: [trien-khai/README.md](trien-khai/README.md).
- Các ghi chú về Vercel (`vercel logs`, biến Sensitive, hạn mức Upstash/Vercel) bên dưới là lịch sử, không còn áp dụng.
- Đã sửa footer trang giới thiệu và khối tên người ở trang chủ theo vai trò mới: Người hướng dẫn CN. Phạm Phúc Đức Anh; Hướng dẫn khoa học TS. Đinh Tuấn Long.
- Rà soát hệ thống 16/12 (bảo mật, tài khoản, nhật ký nghiên cứu) có danh sách việc cần sửa trong mã; thầy giữ bản báo cáo.

Lối vào cho agent: [AGENTS.md](AGENTS.md). Lệnh: [docs/_shared/van-hanh.md](docs/_shared/van-hanh.md). Hải tặc: đã chạy trên production với Gemini thật (8/10 sinh được, ~4 giây). Đọc log: `vercel logs -n 100 --non-interactive | grep 'hải tặc'` (gói hobby chỉ giữ 30 phút). Khoá Gemini là biến Sensitive, không kéo về máy được. Còn mở: T035 trong [tasks](specs/001-hai-tac-tan-cong/tasks.md) (duyệt 30 mẫu nội dung).

## Báo cáo toàn văn KHKT (2026-12-16, ngoài repo)
- File: `~/Downloads/Báo cáo toàn văn_CyberSafe.docx` (93 trang; thân bài khoảng 57 trang, phụ lục 24 trang). Dựng trên mẫu trường "Mau Bao cao toan van.docx", bố cục theo báo cáo mẫu của thầy, số liệu từ bài báo N = 940 và đề cương Ver7.
- Chỗ còn trống ghi `[CẦN BỔ SUNG]` (tô vàng): số liệu Pha 2 (SUS, Hỏi Ớt, người học ảo, thực nghiệm đối chứng), phần đánh giá của chuyên gia, κ gán nhóm thủ đoạn, mã hóa câu hỏi mở OP1-OP3, tên tạp chí của bài báo, trường/lớp thực nghiệm.
- "Người học ảo" giữ đúng câu chữ đề cương (người dùng chốt); không dùng kết quả `docs/mo-phong`.
- Bộ dựng nằm ở scratchpad phiên này `bc/` (`src/*.txt` dạng markup, `build.py`, `gen_pl.py`, `word.sh` cập nhật mục lục qua Word trong thư mục container của Word). Scratchpad có thể mất khi khởi động lại.

## Hồ sơ dự thi KHKT phần học sinh (2026-12-14, ngoài repo)
- File Word ở `~/Dữ liệu/Nghiên cứu KHKT năm 2026/Hồ sơ học sinh (bản điền)/`: IIIa báo cáo (10/15 trang, ẩn danh, không link), IIIb tóm tắt (283/300 chữ), IVb cam kết, V nhật ký (dựng từ thư Gmail gửi hai thầy + Google Form 940 phiếu).
- Thiết kế ghi theo đề cương (hai nhóm can thiệp/đối chứng, Pre/Post1/Post2 sau 2 tuần). Nhóm đối chứng không dùng web nên web chỉ thấy một nhóm.
- Người dùng chốt: không có mô phỏng. "Người học ảo" = người chơi thật vào web tự do, không kiểm soát danh tính; `scripts/mo-phong.mjs` không thuộc nghiên cứu gốc, không đưa vào báo cáo. Đề cương ghi AWA4/DET4/RES4/PRE4 là lỗi gõ, đúng là số 3.
- Còn trống: số liệu RQ4 (Bảng 7) và thực nghiệm (Bảng 8 IIIa, câu "Thực nghiệm trên người" IIIb, dòng 10–13 nhật ký), SĐT, chuyên môn thầy Đức Anh, hỗ trợ trả phí, mục V.1 ý kiến chuyên gia. Kế hoạch nghiên cứu: trường không có mẫu, bỏ qua. Phụ lục VI người dùng tự làm.
- Script dựng lại: scratchpad phiên này `bc/gen.js` (docx-js), không lưu repo.

## Tối ưu cho gói miễn phí + tài khoản bằng tên (2026-12-12, spec 004). Việc: [tasks](specs/004-toi-uu-goi-may-chu/tasks.md)
- Chưa commit, chưa deploy. Cùng đợt đã xoá toàn bộ comment trong mã nguồn.
- Tạo tài khoản: chỉ Tên đăng nhập (username, không trùng, 3–20 ký tự `a-z 0-9 . _`, không phân biệt hoa thường) + Mật khẩu (`/api/auth/register`), có dòng mô tả độ mạnh mật khẩu. Đăng nhập nhận email hoặc tên (tài khoản email cũ đăng nhập được bằng tên hiển thị nếu tên đó không trùng). Tài khoản tạo bằng tên không có email nên không tự đặt lại mật khẩu được. Mã email chỉ còn dùng để quên mật khẩu (tài khoản email cũ). Tên trùng giữa hai tài khoản email cũ thì phải đăng nhập bằng email.
- Bảng xếp hạng: ZSET `lb:<ngày>` + HASH `lb:names`, tự nạp từ dữ liệu cũ lần đầu (cờ `lb:init`). Nhật ký: RPUSH `ev:<ngày>`, gửi kèm `run/end`; admin vẫn đọc khoá `events:*` cũ.
- Mở app chỉ gọi `/api/session` (thay auth/me + me/progress + visit). Hải tặc luôn sinh tình huống mới (kho dùng lại đã gỡ theo yêu cầu). Gemini `thinkingLevel: low`, chat giữ 6 lượt.
- Benchmark (kho giả, `scripts/bench/`): 500/1000/2000 người đều chạy được, 0 lệnh SCAN, ~27 lệnh Upstash/bài (trước ~82), xếp hạng p95 ≤ 9 ms (trước 6 s ở 500, hỏng ở 1000+). 2000 người: CPU tb 31%, RAM 382 MB. Hạn mức 500K lệnh/tháng của Upstash ≈ 18.000 bài/tháng.
- Đã kiểm trên bản build: đăng ký, trùng tên (409), đăng nhập bằng tên khác hoa thường, chơi, kết thúc bài, chặn lượt người khác (403). Giao diện form tài khoản mới chưa xem bằng mắt (Safari bỏ cookie `Secure` qua http và trang bị che): cần xem lại trên bản preview Vercel.
- Gemini: hai khoá trong `.env` (`NUXT_GEMINI_API_KEY=k1,k2`, không commit), bộ định tuyến `server/utils/gemini.ts` (chia lượt, nghỉ khoá lỗi, chuyển ngay, xuống `gemini-3.1-flash-lite`). Đo thật: flash-lite không tốn token suy nghĩ (thinking 0) nên `thinkingLevel: low` chỉ để chặn khi đổi model; chat 6 lượt giảm prompt ~15% (679 → 580 token); Một lần Gemini trả 503 trong lúc đo, bộ định tuyến chuyển đường và vẫn ra tình huống.
- Giả lập tải một máy chủ (kho giả, cùng một Mac chạy bot): 4000 người cùng lúc ổn (answer p95 41 ms, CPU tb 71%), 6000 bắt đầu gãy (luồng JS 100%, 9,7% lỗi), 8000 gãy hẳn. Trên Vercel function tự nhân bản; trần thời gian thực là Upstash 10.000 lệnh/giây ≈ 40.000 người cùng lúc (mỗi người ~0,23 lệnh/giây). Trần thật vẫn là hạn mức tháng: 500K lệnh ≈ 19.000 bài.
- Safari (bản dev, kho giả): tạo tài khoản bằng tên, đăng xuất, đăng nhập bằng tên viết thường, chatbot trả lời qua khoá thật, vào bài và chấm câu đều chạy; mở app chỉ một lần gọi `/api/session`.
- Vercel: `NUXT_GEMINI_API_KEY` (Production + Preview) đã thay bằng hai khoá mới; khoá cũ không còn trong cấu hình.
- Sức tải (ước tính từ benchmark): gói miễn phí đủ ~18.500 bài/tháng (~600 bài/ngày, giới hạn bởi 500K lệnh Upstash). 200 người chơi liên tục 24/7 thì máy chủ chịu được về hiệu năng nhưng hết hạn mức Upstash sau ~3 giờ và Vercel 1M lần gọi sau ~15 giờ.
- Việc tiếp: xem lại trên điện thoại sau deploy; nếu cần giảm lệnh Upstash thêm thì đổi cách lưu lượt chơi (T028). Muốn giảm thêm lệnh Upstash/bài thì phải đổi cách lưu lượt chơi (mỗi câu trả lời đang một GET + một SET).

## Sửa lỗi lúc chơi và dọn mã (2026-12-11, spec 003). Việc: [tasks](specs/003-sua-loi-va-don-ma/tasks.md)
- **Đổi luật từ 2026-12-11 (ghi vào báo cáo nghiên cứu, áp dụng cho mọi tài khoản kể cả nhóm thực nghiệm):** câu sai trong bài chỉ quay lại một lần; sai cả lần làm lại thì bỏ qua, còn tim vẫn qua bài (`lessonWon` trong `app/utils/reward.ts`, hàng câu trong `choi.vue`). Một bài không lặp một tình huống (`taker` trong `app/utils/lessons.ts`).
- Crash khi thua trên iPhone: bản sao màn chơi của `ScreenBreak.vue` dựng một lần, không `fixed`/`contain` (đo GPU +694 MB → ~+300 MB). Lửa chuỗi đúng: đốm lửa có quầng, ngọn thấp (`StreakFire.vue`).
- Dọn mã (app/ + server/, không tính comment, dòng trống): 10.701 → 10.490 dòng (−211, −2%), 756,2 → 744,3 KB. Gồm bỏ mã/CSS/icon chết, gộp nhãn admin vào `app/utils/bkt.js`, `groupBy` dùng chung ở `server/utils/analysis.js`, `mmss` ở `course.ts`, `PageHead.vue` cho đầu trang Hồ sơ/Thử thách/Hàng ngày/Xếp hạng, `.page` vào `main.css`. Đích 50% không đạt được nếu giữ y nguyên giao diện và cơ chế; các hướng cắt lớn hơn (đều đổi hành vi) ở [research.md R1](specs/003-sua-loi-va-don-ma/research.md).
- Lỗi thật sửa kèm: vé đăng nhập dùng được hai lần (`takeTicket` lấy-và-xoá một lệnh, test `test/otp.test.ts`); ôn câu sai hỏng khi mã ải trùm không còn; xuất dữ liệu admin cỡ lô 20 (Upstash giới hạn cỡ phản hồi); hải tặc có giới hạn tần suất; cài đặt Hồ sơ có tác dụng ngay sau đăng nhập; admin gỡ trình nghe phím khi rời trang; bốn lỗi giao diện: ô Thời gian không tính màn chúc mừng, mini game thông báo hiện khiên xanh cho tin thật, thẻ cột phải không còn như nút, mẹo hôm nay đổi theo giờ Việt Nam.
- Bẫy: `server/api/admin/export.get.ts` phải import tay `datasets.js` và `sav.js` (Nitro không tự gắn `DATASETS`, bản build báo `DATASETS is not defined`).
- Kiểm: `npm test`, `npm run check`, build; so ảnh bản build trước/sau (Playwright WebKit, đồng hồ giả, phát lại API đã ghi; script ở scratchpad phiên này, không lưu repo); gọi thử 33 API trên hai bản build; chơi thử thật khổ iPhone 14 Pro Max và máy tính (thắng, thua, vỡ kính, Sửa sai) và Safari thật; 8 ván thua liền trong một trang: nút DOM không tăng, heap JS tăng nhẹ giống hệt bản gốc. Mẹo cột phải dùng `today()` (test ranh giới 0 giờ Việt Nam trong `test/reward.test.ts`).
- Nút "Chơi lại" (màn chơi, rương giải lao) không tải lại trang nữa: hai trang khoá theo `fullPath` (`definePageMeta`), nút đổi `?lan=<thời điểm>` bằng `router.replace` nên dựng lại lượt mới trong app; bấm đúp vẫn chỉ mở một lượt.
- Heap JS tăng khi chơi nhiều ván không phải rò rỉ: so heap snapshot ván 2/8/16, phần tăng gần hết là `(code)` (V8 biên dịch dần), còn lại là bộ đệm của trình duyệt (LayoutShift, PerformanceResourceTiming, danh sách giọng đọc); heap đứng ~7,1 MB từ ván 13, nút DOM và trình nghe không tăng. Script đo ở scratchpad phiên 2026-12-12 (`leak.mjs`, `heapdiff.mjs`), không lưu repo.

## Hồ sơ đăng ký quyền tác giả (2026-12-10)
- Soạn ở `~/Documents/CyberSafe-ban-quyen/` (ngoài repo vì sẽ chứa CCCD): Tờ khai Mẫu 03, Bản mô tả và cam đoan dùng AI (Claude Code), Bản sao tác phẩm (ảnh màn hình + trích mã), zip mã nguồn (`git archive HEAD`), `HUONG-DAN-NOP.md` điền form dichvucong.bvhttdl.gov.vn.
- Zip mã nguồn đã xóa comment và chỉ gồm app, server, scripts, test, public và file cấu hình (`_nguon/strip.js`); bản đó qua `npm test` và `nuxi build`.
- Ngày hoàn thành 09/12/2026, công bố 12/11/2026 (deploy Vercel đầu tiên). Người dùng tự điền nhân thân, ký, nộp.
- Script sinh lại: `~/Documents/CyberSafe-ban-quyen/_nguon/make.js` (cần `npm i docx@9`, chạy `node make.js <thư mục ra>`).

## Hồ sơ, thanh số, màn thua (2026-12-09)
- Làm lại: thẻ level (`ho-so.vue`, nền màu chủ đề, huy hiệu level vẽ bằng `BadgeArt`, đường mốc có huy chương), 3 ô thống kê, năng lực nhận diện (mỗi nhóm một thẻ, vạch ngưỡng thành thạo, nhãn trạng thái; nhóm chưa có dữ liệu ghi "Chưa gặp"), `StatChips.vue` (viên số có đĩa biểu tượng). Bong bóng chào ở Hồ sơ/Thử thách chỉ hiện từ 700px.
- Vỡ kính mượt hơn: rung chỉ lớp phủ (rung body làm tính lại mọi phần tử fixed, khựng 35–40ms mỗi cú đập); bỏ lớp đồ hoạ to bằng màn hình trong mỗi mảnh (`contain` thay `transform`); chuẩn bị mảnh dần 1 mảnh/khung trong lúc nứt; mảnh và vụn rơi hẳn khỏi mép dưới trước 2,6 giây; rơi xong thì bỏ bản sao. Đo trên Mac (Safari): 59 khung/giây, còn 2 khung ~45ms đúng lúc vỡ.
- `LoseHeart.vue`: tim rơi vào nén giãn trên quầng sáng, vết nứt có lằn sáng, vòng sóng và vụn tim lúc vỡ, hai nửa tách rồi rơi; vẹt buồn dựng sau 1,9 giây (Rive không giành luồng lúc nứt).
- Lửa chuỗi đúng (`StreakFire.vue`) đã gắn vào `choi.vue` theo `combo` (từ 3 câu), mọc từ mép trên thanh đáy (`footH`), `z-index:-1` nên chỉ lộ ở khe trống, không che nội dung. Trang mẫu `/zz-fire` đã xoá.
- Xếp hạng: ô "N người chơi đã tham gia" = số tài khoản (`players` trong `rankOf`, đếm cả tài khoản 0 KN; khách chưa đăng nhập không tính).
- Dải "Cộng đồng CyberSafe" ở trang giới thiệu (`SiteStats.vue`, trước Về chúng tôi): số tài khoản và số lượt truy cập, hỏi lại mỗi 30 giây khi đang xem. Máy chủ `server/utils/stats.ts`: tài khoản ở Redis SET `stat:players` (SADD khi tạo ở `auth/complete.post.ts`, SCARD để đếm; nạp tài khoản cũ một lần, cờ `stat:players:init`), lượt truy cập `stat:visitors` (INCR từ `app/plugins/visit.client.ts`, mỗi phiên tab một lần, tải lại không tính). Lượt ghé tính từ 2026-12-09 nên hiện max(lượt ghé, số tài khoản). Ai đổi IP vẫn thổi phồng được lượt ghé. Xoá tài khoản (chưa có) thì phải SREM.
- Typecheck: `npx nuxi typecheck` giờ báo thiếu vue-tsc; chạy tạm bằng `npx -p typescript@5 -p vue-tsc@3 vue-tsc -b --noEmit` thì có 42 lỗi cũ (thiếu @types/node, `.nuxt/imports.d.ts`), không phải do đợt này.
- graphify: `graphify-out/` (chỉ mã, dựng bằng `graphify extract . --code-only`, đã gitignore); sửa mã xong chạy `graphify update .`.

## Lỗi trên điện thoại, PWA, huy hiệu (2026-12-08 tối)
- Trắng trang khi thua (Safari iOS hết bộ nhớ, tự tải lại): `ScreenBreak.vue` từng nhân bản cả màn chơi vào ~55 lớp to bằng màn hình. Giờ mỗi mảnh chỉ to bằng khung bao của nó (tổng ≈1,8 màn), màn hẹp ít mảnh hơn, bỏ canvas khỏi bản sao.
- Xếp thứ tự đè nhau: phần câu hỏi trong khung flex 100% bị co (`.qa-side > * { flex-shrink: 0 }`, `.qa` cuộn); bước đã chọn rút khỏi danh sách (`QOrder.vue`). Khung cảnh tối thiểu ~52dvh.
- Khoá khung hình: `overscroll-behavior` đặt ở `html` (trên body không có tác dụng); trang chơi, giải lao, khảo sát thêm `html.lock` (useHead) → body đứng yên, chỉ vùng trong cuộn.
- Pre/Mid/Post: đầu trang đứng yên, chỉ vùng câu cuộn (trước đây sticky trên nền trong suốt nên chữ trượt dưới thanh tiến độ). Điền câu thiếu (từ rà soát hoặc nút Nộp): chọn xong tự sang câu thiếu kế tiếp, hết thì về trang nộp.
- Khung cuộc gọi: nút Nghe lại ra ngoài khung máy (màn hẹp: nút tròn cạnh khung, khung cắt đáy cho rộng); phụ đề nhanh hơn 30% (290ms/chữ); bỏ backdrop-filter và blur động; tên/nhãn một dòng.
- Audit gameplay (agent): QInbox kẹt khi máy chủ lỗi (thêm reset); màn kết cuộn được khi dài; thanh đáy đo chiều cao thật (ResizeObserver) để không đè lựa chọn; thông báo lỗi mạng tự gỡ và nổi trên thanh đáy; $fetch có timeout (12s, hải tặc 14s); màn "Đang lưu kết quả"; vẹt bật lên và vẹt cạnh câu chỉ dựng trên màn rộng (`useMedia`); localStorage ghi có try/catch; LevelUp/Boost cuộn được; mini game không nộp sau khi đã rời trang; dọn hẹn giờ.
- Huy hiệu "Hạ trùm" đếm theo nút cuối lộ trình (12 nút: -11), trước đây cứng `-5`.
- PWA: `public/manifest.webmanifest`, `public/sw.js` (tài nguyên băm: đệm trước; trang: mạng trước), `app/plugins/pwa.client.ts`, thẻ head trong `nuxt.config.ts`. Logo: `node scripts/make-icons.mjs` (mặt chia đôi vẹt Ớt / vẹt hải tặc; PNG qua qlmanage của macOS).
- Huy hiệu vẽ riêng: `app/components/BadgeArt.vue` (khung theo bậc + hình + hiệu ứng riêng từng cái, chỉ transform/opacity), dùng ở `ho-so.vue`.
- Sau /code-review (đọc mã, không chạy trên máy): đồng hồ cuộc gọi dừng khi hộp "muốn dừng?" mở; nút Lừa đảo chỉ rung khi đã có đáp án; Lưu lại thành công thì đếm lại KN; bắt đầu sửa sai gửi lại vẫn trả đúng lượt (`redeem-run:<id>`); hải tặc đọc lại lượt trước khi ghi (không đè câu vừa chấm); service worker chỉ đệm trước `/_nuxt/`, hình tĩnh tải mới ở nền (`cybersafe-v2`), không lưu trang `/h/`; vỡ kính chế độ nhẹ cho điện thoại/máy yếu (18 mảnh, không 3D); "Kỷ lục mới" chỉ khi vượt hẳn; kỷ lục trong lúc chơi theo điểm hiện tại; đếm tình huống khác nhau; Pre-test bấm Quay lại không bị kéo đi tiếp.
- Chưa làm: nhật ký sự kiện (tới 5000 dòng) vẫn ghi lại cả chuỗi vào localStorage mỗi lần; Pre-test chưa thử trên iPhone thật.

## Màn thua, sửa sai, khung cuộc gọi (2026-12-08, sau đợt 1)
- Sửa sai (kiểu "cơ hội thứ hai" của Duolingo), một lần mỗi lượt: `end.post.ts` cất câu ở `redeem:<id lượt>` (1 giờ); `index.post.ts` chế độ `sua-sai` kiểm chủ lượt rồi lấy-và-xoá; 1 tim (`LIVES`). Bài học thua: cất mọi câu chưa đúng, sửa đúng hết thì bài tính xong (+3 KN, `revived`). Bài thắng / thử thách: chỉ ôn câu từng sai, không đổi tiến độ hay kỷ lục. Logic ở `redeemItems` (`server/utils/runs.ts`) và `endRun` (`app/utils/reward.ts`); test `test/redeem.test.ts`.
- Màn kết (`choi.vue`): ô số liệu có khối; thẻ "Sửa N câu"; danh sách câu sai dạng thẻ mở/gập. Lượt sửa sai thua thì có nút "Học lại bài".
- Hiệu ứng thua: `ScreenBreak.vue` (mảnh to nhỏ, cạnh kính, vệt loá, vụn kính, nứt có nhánh), `LoseHeart.vue` (tim nứt rồi vỡ đôi, vẹt buồn).
- `CallScreen.vue`: cỡ bên trong theo bề rộng khung (`--px`, đơn vị cq) nên không còn tràn hàng phím, mất nút tắt máy; chữ phụ đề tối thiểu 15px.
- Chưa làm: lượt hồi sinh chưa tính vào nhiệm vụ "Xong 1 bài học".

## Đợt 1 spec 002 (2026-12-08): lộ trình 12 nút + cảnh Rive. Việc: [tasks](specs/002-lo-trinh-12-nut/tasks.md), còn T009 (người dùng duyệt hình)
- Lộ trình có phiên bản (`app/utils/course.ts`, `cv`): 12 nút/chương (rương ở nút 4, 9; trùm 12). Tài khoản đang thực nghiệm giữ 6 nút cũ (`courseFor`/`ensureCourse` trong `server/utils/runs.ts`); tài khoản và khách cũ tự chuyển một chiều, giữ thành quả (`migrateCourse`, trùm xong thì cả chương xong).
- 24 cảnh trang trí vẽ bằng mã thành Rive: `node scripts/make-scenes-riv.mjs` → `public/scenes/*.riv|svg` (~55 KB). Bộ dựng chung `scripts/rive-kit.mjs`; `scripts/riv.mjs` có màu chuyển tuyến tính. Màu kiểu CSS `#RRGGBBAA`, kit tự đảo sang `#AARRGGBB` cho Rive. Phong cách: phần lớn nhìn chính diện, chiều sâu bằng màu chuyển, viền sáng, dải tối, bóng hai lớp; chỉ xe, xe đẩy, laptop, vàng thỏi nhìn nghiêng.
- `PathScene.vue`: Rive dựng khi cảnh sắp vào màn, huỷ khi ra xa; chạm thì nảy + âm; SVG khi đang tải hoặc giảm chuyển động.
- Lộ trình (`index.vue`): dải tiêu đề chương màu chuyển + thanh tiến độ x/12; nút bài có gờ trong và bóng; nút khoá đặc, không mờ; vạch chia chương dạng thẻ. Vị trí cảnh/vẹt (`DECO_AT`/`VET_AT`) chọn sao cho hai thứ cùng phía cách nhau ≥1 ô (trước đây bong bóng vẹt đè cảnh). Thẻ "Lưu tiến độ" ở cột phải có cảnh két sắt.
- `scripts/bot.js`: nhận ra màn lên level, nhân đôi KN; chữ ký "kẹt" đọc cả trang (mini game không có `.body`). Chế độ `god` bỏ qua chấm ở máy chủ nên bài không được ghi xong, chỉ dùng để dò lỗi giao diện.
- Đã kiểm: bot chạy cả 12 nút chương 1 (đúng dạng từng nút, 0 lỗi console); bài 1-0 chơi thật được ghi xong; 390px không tràn; `npm test` 47/47, `npm run check`, build, links.
- Đợt sau: đợt 2 (landing, giới thiệu, hồ sơ, thử thách, vật phẩm), đợt 3 (mini game). Trang `/chao` cũng còn sơ sài.

## Đã làm (2026-12-08)
- Pre/Mid/Post-test (`app/pages/pre-test.vue`) làm lại: mỗi màn một câu, màn đầu phần, Likert vòng tròn, phím tắt 1–5/Enter/←, màn rà soát, sheet xác nhận, pháo giấy. Chữ câu hỏi giữ nguyên văn phiếu đo.
- Màn chơi trên máy tính ≥1280×760: điện thoại tới 460px, cột câu 600px, chữ ×1.14 (`--ku` là cỡ chữ người dùng, `--k` nhân theo màn), vẹt Ớt đứng cạnh câu chỉ có chữ.

## Đã làm (2026-12-07): sửa lỗi theo báo cáo học sinh (docs "[Feedback] Phản hồi của học sinh về CyberSafe" + CSV form)
- Cuộc gọi/rẽ nhánh luôn báo "Chưa đúng": watcher trong `app/pages/choi.vue` chạy lại khi `swap()` thay câu bằng bản đầy đủ và xoá `lastFinal`. Giờ watch theo key + turn. Đây cũng là gốc lỗi "Câu này đã trả lời" + bắt thoát: máy chủ đã ghi đúng, trình duyệt tưởng sai nên đưa câu lại cuối bài.
- `QChoice.vue`: phương án xáo trong computed nên bị xáo lại lúc hiện kết quả; giờ xáo một lần.
- "Trả lời nhanh bất thường": máy chủ trả 429 (`TOO_FAST` trong `server/utils/runs.ts`), `useRun.ts` tự chờ 1,6 s rồi gửi lại; không còn hộp thoại bắt thoát. Câu đầu tiên ngay sau khi vào bài cũng hay dính lỗi này.
- Rương (`end.post.ts`): kiểm "mở nhanh" trước khi lấy-và-xoá lượt, bị từ chối thì lượt vẫn còn.
- Hoạt ảnh giật/nhanh trên máy tính: `main.css` khi `prefers-reduced-motion` ép 1ms nhưng vòng lặp vô hạn vẫn chạy → nháy. Thêm `animation-iteration-count: 1`.
- Logo (SideNav, đầu trang lộ trình) dẫn tới `/ve-cybersafe` (trang landing có Liên hệ, Báo cáo lỗi), mở được cả khi đang bị chặn bởi Pre-test.
- Thiết kế lại màn ăn mừng (cùng ngày): `LevelUp.vue` vẽ khiên SVG nhiều lớp (vành vàng tự vẽ, men theo màu chủ đề, số level lật cũ→mới, ruy băng danh hiệu, vệt loé); `CelebrateSky.vue` (mới) thay tia xoay bằng vòng sóng quét, dùng chung cho `BoostScreen.vue`; màn chuỗi ngày trong `choi.vue` vẽ lửa ba lớp, chữ cam đậm `--flame-ink` (4,9:1 thay vì 2,3:1). Lỗi tương phản cũ: `h1` toàn cục ép `--heading` lên nền tối.
- Audit cơ chế + giao diện (cùng ngày, so mốc duolingo.com bằng designlang):
  - Cơ chế: Ví tiền bỏ giới hạn 10 lần sai ở máy chủ (`LIVES`); Ôn câu sai lọc mã cũ trước khi lấy 10; gửi lại bước cuộc gọi trả kèm câu thử thách (`have`); khách mất phản hồi lúc kết thúc lấy lại kết quả (`done:runs:<id>`, 10 phút); màn kết quả và rương có nút "Lưu lại" khi lưu lỗi; đóng băng nối chuỗi chạm mốc vẫn thưởng (`STREAK_BONUS`); nhãn nút bài bỏ số KN sai.
  - Giao diện: landing bỏ các tiêu đề dịch từ Duolingo ("miễn phí. vui. hiệu quả."…); thân chữ 600; tiêu đề `text-wrap: balance`; màn chơi luôn chừa chỗ thanh đáy (không nhảy) và cảnh luôn bên trái; bong bóng vẹt trên lộ trình không đè nút; cảnh trang trí lộ trình chỉ động khi rê/chạm; bỏ thẻ trùng ở cột phải; nút Xếp hạng; mũi tên Thử thách.
  - Chưa sửa (ghi nhận): rương tin `win` từ trình duyệt (mini game chạy ở máy); hai tab cùng kết thúc lượt có thể ghi đè tiến độ nhau (cần khoá theo uid).
- Đã cho bot chơi thật trong Safari (bài 1-3, ải trùm 1-5, ba mạng, thích ứng, ôn tập, rương): câu sai quay lại làm được, không còn hộp lỗi.

## Đã làm (2026-12-03)
- Mid-test và Post-test thật, theo file "Midtest/Post-test (Phuc Duc Anh commented).docx" thầy Phạm Phúc Đức Anh gửi qua mail.
  - Phần khảo sát giống hệt Pre-test, chỉ KT1–KT15 khác. Câu hỏi: `app/data/kt-mid-post.json`. Đáp án chỉ ở server: `server/utils/pretest.ts` (KEY_MID, KEY_POST).
  - Lịch: Mid mở sau 7 ngày (`MID_DAYS`), Post sau 14 ngày (`GAP_DAYS`), tính từ lúc nộp Pre. Vào trễ quá 14 ngày thì làm Mid rồi làm tiếp Post.
  - Tài khoản cũ: không cần chuyển dữ liệu, hạn tính từ `submittedAt` của Pre đã lưu. Bài Post nộp trước bản này là đề giữ chỗ (không có `ver`), không được tính; người đó phải làm lại Post bằng đề thật, bài cũ cất ở `pt-old:post:<uid>`. Bản nháp Post trên máy đổi khóa (`…:post-2`).
- Admin tab "Pre / Mid / Post": ô đếm (tới hạn, đang trễ, số ngày thực tế), biểu đồ, thống kê mô tả, ANOVA đo lặp (+ Greenhouse–Geisser, η²p), t cặp ba cặp (KTC 95%, d, Bonferroni), Wilcoxon (z, r), Cronbach α / KR-20, phân tích câu KT. Chỉ tính tài khoản đang đồng ý nghiên cứu. Logic: `server/utils/pretest-stats.ts`, công thức: `server/utils/research.js` (test đối chiếu số của scipy/pingouin trong `test/research.test.ts`).
- Admin tab "Giải thích": `app/components/AdminGlossary.vue`, giải thích mọi số liệu ở các tab và cách báo cáo.
- File xuất SPSS/Excel/CSV thêm cột `_mid`.
- Thống kê số người chơi đã có sẵn ở tab Tổng quan.

## Lệnh
- `npm test`, `npm run check`, `npx nuxt build`.
- Deploy: push `main` lên GitHub `ducna2010vn-afk/tinh-tao`, Vercel tự build (project `tinh-tao`, team ducanh14).
- Thử trên máy với dữ liệu giả: script seed trong scratchpad phiên 2026-12-03 (không lưu repo); dữ liệu nằm ở `.data/kv` (đã gitignore). Bản build đặt cookie Secure nên Safari trên http://localhost không đăng nhập được, dùng `nuxt dev`.

## Lưu ý
- Repo private của tài khoản gh `ducna2010vn-afk`; remote có credential helper lấy token bằng `gh auth token -u ducna2010vn-afk`.
- Chưa có nhóm đối chứng: ghi giới hạn này khi báo cáo (tab Giải thích có mục "Nên báo cáo thế nào").

## Soát đề cương KHKT Ver5 (15/12/2026)
- Đề cương (~/Downloads/Đề cương nghiên cứu_Ver5.docx) mô tả khác mã: BKT ước lượng bằng grid-search MLE (app/utils/bkt.js `fitBkt`, chặn S<0,3, G<0,4), không phải EM với G≤0,35; mô phỏng có 3 chiến lược (fixed/random/adaptive), không phải 4; kịch bản mô phỏng (simulate.js SCENARIOS) không có mô hình quên/bước nhảy; câu hợp pháp vẫn cập nhật P(L) (tacticOf theo cat); bài đo Pre/Mid/Post là trắc nghiệm kiến thức nên không tính được d′, c; đề đo thứ tự cố định; tính năng Hải tặc (AI đóng vai kẻ gian) chưa có trong đề cương. BFS có thật (scripts/check-data.mjs). Bản nhận xét: ~/Downloads/Phản biện đề cương Ver5.docx.
- 2026-12-16: đã sửa theo các mục tô vàng của bản phản biện → ~/Downloads/Đề cương nghiên cứu_Ver5 (đã sửa).docx. Mã sửa theo đề cương: fitBkt trần S ≤ 0,3, G ≤ 0,35; câu hợp pháp (scam === false) không cập nhật P(L) (masteryOf, bktSequences, useMastery). Phần còn lại sửa đề cương theo mã (dò lưới thay EM, 3 chiến lược, 9 kịch bản mô phỏng, luật từ khóa thay nhãn chuyên gia, Pre/Mid/Post ngày 0/7/14 thứ tự đề cố định, d′ c tính trong game, nhóm đối chứng không dùng web, bảng ánh xạ 5 nhóm với Bộ Công an, tiêu chí đánh giá Hỏi Ớt, nhắc Hải tặc). Đã commit, deploy 2026-12-16.
- Nguồn sai trong đề cương: Ho et al. 2025 (DOI đúng 10.1109/SP61157.2025.00076, tác giả Ho, Mirian, Luo...), Reinheimer 2022 (thực ra SOUPS 2020; bài USEC 2022 là Berens et al.).

## Đề cương Ver8 (2026-12-19)
- Nguồn: `~/Downloads/Đề cương nghiên cứu_Ver7_Commented (1).docx`. Thầy không dùng comment, mà sửa có theo dõi và gõ nhận xét trong ngoặc.
- Đã nhận toàn bộ chỗ thầy sửa. Đoạn kiến trúc sư phạm thêm trích dẫn (Wood et al., 1976) cho giàn giáo và (Vygotsky, 1978) cho vùng phát triển gần nhất; danh mục có thêm 2 mục này.
- Gộp cơ chế 1 và 2 của Hỏi Ớt thành "cơ chế giàn giáo phân tầng theo rủi ro"; bỏ ví dụ câu hỏi và phần giải thích mức Khẩn cấp để giữ đúng 15 trang.
- Ra: `~/Downloads/Đề cương nghiên cứu_Ver8.docx` và bản `(tô vàng)`. Script sửa: scratchpad `v7c/tools/fix.py` (tạm, có thể mất).

- 2026-12-19 (chiều): soát 25 nguồn (đúng cả). Không gắn URL vì mẫu kế hoạch nghiên cứu của Bộ (các Sở dùng lại) yêu cầu dạng "Tên tác giả, tên tài liệu, nơi xuất bản, năm xuất bản"; bỏ luôn DOI của Ho và Wood cho đồng bộ. Thêm mã arXiv cho Bada, trang 259-284 cho Reinheimer. Còn mở: cỡ mẫu Pha 2 lệch (60-100 tổng vs 40-60/nhóm), trạng thái dòng 5-6 Bảng 2.

## 2026-12-19: Phụ lục dự thi theo mẫu CV 7292 (IIIa, IIIb, IVb, V)
- Đầu ra: `~/Downloads/Phụ lục KHKT 2026-2027/` (IIIa có thêm PDF 15 trang). Phụ lục VI người dùng tự làm.
- IIIa dựng từ XML Ver8, ẩn danh, TNR 13, lề trái 3 cm, các lề còn lại 2 cm, hình có dòng nguồn. Pha 2 (mục 3.3–3.5, kết luận H1–H3) để `[…]`.
- IIIb 294 chữ, kể cả tên đề tài; số liệu Pha 2 để `[…]`. IVb điền tên HS và hai thầy, phần ký để trống.
- V: 16 dòng nhật ký, ngày khớp Ver8; các dòng Pha 2 để `…`; tick ☒2, ☒4b, ☒ có trả phí (người dùng tự ghi chi tiết). Còn trống: đơn vị dự thi, số điện thoại, mục 6, chuyên môn thầy Đức Anh ("Cử nhân …").
- Script dựng lại: scratchpad `pl/tools/{b3a,b3b4b,b5,common}.py`, `pl/pdf.sh` (xuất PDF qua Word). Scratchpad có thể bị xoá.
- Bổ sung (19/12): theo CV 7292 mục d2, "Kế hoạch nghiên cứu đã được Hiệu trưởng phê duyệt" không có phụ lục mẫu riêng. Đã dựng `1a` (đề cương Ver8 kèm khối ký Hiệu trưởng, người hướng dẫn, học sinh) và `1b` IVa (Hiệu trưởng ký xác thực kế hoạch; mục 8 về đánh giá rủi ro để trống cho Hiệu trưởng). Script ở `pl/tools/b1.py` và `b4a.py`. Các file đặt tên theo số thứ tự trong danh sách hồ sơ.
- Cảnh báo: CV 7292 cho dự án tối đa 12 tháng tính đến 09/01/2027, nhưng Ver8 có Post-test 06–11/01 và phân tích đến 20/01/2027, nên kế hoạch phải dời lịch sớm hơn.
