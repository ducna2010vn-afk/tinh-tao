# Tasks: Làm theo góp ý của A05

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md) (R1–R16), [data-model.md](data-model.md) (§1–§11), [contracts/api.md](contracts/api.md), [contracts/cli.md](contracts/cli.md), [COMMIT-SHEET.md](COMMIT-SHEET.md), [quickstart.md](quickstart.md)

**Tests**: có. Constitution VI bắt buộc test cho logic mới; người dùng yêu cầu test vàng, kiểm `.riv` giống từng byte, chụp 10 cỡ màn, test chặn `inExperiment`.

**Thứ tự**: phase đi theo đợt gắn tag ở plan (0 → 6), không theo số user story. US5 (P3) làm trước US3, US4 vì chưa biết ngày A05 đăng; US4 làm sau cùng để không phải dịch lại chữ của các đợt trước.

## Quy ước cho mọi task

- `[P]`: làm song song được (khác file, không chờ task chưa xong). `[USn]`: thuộc user story n.
- Không viết comment trong mã (quy tắc người dùng 2026-12-12). Lý do ghi vào HANDOVER hoặc spec.
- Chữ mới hiện cho người chơi luôn bọc `t('…')` từ `useT()` (có từ T016), kể cả trước đợt 6.
- API mới: dòng đầu `localLimit(…)`, dòng sau kiểm `featuresFor(ts)` (contracts/api.md, mục Chung).
- Sửa `app/utils/` hoặc `server/` xong: `npm test`. Sửa `app/data/`: `npm run check`. Sửa tài liệu: `python3 -I _tools/links.py`. Xong mỗi ngày làm: `graphify update .`.
- "Cổng" = mục "Cổng trước khi gắn tag" trong plan.md. "Deploy" = theo [van-hanh](../../docs/_shared/van-hanh.md): gắn tag `v…` sau 22 giờ, chờ `/trien-khai.txt` báo THÀNH CÔNG đúng tag.
- Bật cờ = nhắn quản trị máy chủ QCV sửa `NUXT_FEATURES` trong `/srv/cybersafe/.env`, khởi động lại container. Không tự sửa `.env` trên máy chủ.

---

## Phase 1: Setup (đợt 0)

**Mục tiêu**: công cụ và tài liệu nền để mọi đợt sau đọc đúng một file là làm được.

- [X] T001 Ở gốc repo chạy `npm ci`; thêm hai dòng `.tools/` và `.cache/` vào `.gitignore`. Kiểm: tạo thử `.cache/x`, `git status` không hiện.
- [X] T002 Cài Playwright riêng theo research R3: `npm i --prefix .tools playwright@1` rồi `npx --prefix .tools playwright install webkit chromium`. Kiểm: `node -e "require('./.tools/node_modules/playwright')"` không lỗi; `git diff package.json package-lock.json` rỗng.
- [X] T003 [P] Viết `docs/_shared/hoat-anh.md`: (1) quy tắc nhịp ở research R6 (chuẩn bị 6–10 khung `anticip`, chính 12–24 khung `out`, lắng 8–16 khung, trễ phụ 2–4 khung, co giãn ≤ 6% giữ thể tích, giữ tư thế ≥ 24 khung, ≤ 3 nhấp nháy/giây); (2) bảng thời lượng, đường cong ở COMMIT-SHEET §5 "Chuyển động"; (3) 10 mục Rig QA: khớp gập quá, tay rời thân, pivot sai, mặt không đọc ra cảm xúc ở 64 px, miệng không khớp lúc nói, chớp mắt trùng nhịp thở, bóng không theo chân, chuyển động thẳng đều ở vị trí, tư thế đổi không chuẩn bị, giảm chuyển động vẫn chạy hoạt ảnh. Kiểm: `python3 -I _tools/links.py`.
- [X] T004 [P] Viết `docs/_shared/giao-dien.md`: 10 cỡ màn (research R3), bảng 7 mẫu sửa (research R4), cách chạy `node scripts/chup-man.mjs` và đọc `bao-cao.json` (contracts/cli.md).
- [X] T005 [P] Viết `docs/_shared/thuat-ngu-en.md` với hai mục. "Dịch": KN → XP; Ớt → Chili; Hải tặc → the Pirate; lừa đảo → scam; kẻ gian → scammer; dấu hiệu → red flag; rương → chest; ải trùm → boss round; thử thách cuối chương → chapter challenge; chuỗi ngày → streak; huy hiệu → badge; nhiệm vụ → quest; Hỏi Ớt → Ask Chili; công an → police; Bộ Công an → Ministry of Public Security; mã OTP → OTP code; chuyển khoản → bank transfer; tiền → `5,500,000 VND`; tên người viết không dấu (Lan, Minh, Hung); địa danh dạng tiếng Anh (Hanoi, Ho Chi Minh City, Da Nang). "Giữ nguyên": CyberSafe, VNeID, OTP, QR, VND, mọi tên miền và tên ứng dụng giả trong câu gốc.
- [X] T006 [P] ICM gốc: tạo `docs/san-xuat/CONTEXT.md` (bảng ba dây chuyền 01-phim, 02-thieu-nhi, 03-dich: đầu vào, đầu ra, lệnh kiểm, ai duyệt), `docs/san-xuat/_templates/phim.json` (5 nhịp rỗng đúng thứ tự id ở data-model §4 Film.beats), `docs/san-xuat/_templates/nhi-muc.json` (mảng 5 mục mẫu, mỗi `kind` một mục, đúng ràng buộc data-model §5).
- [X] T007 [P] Viết `docs/san-xuat/01-phim/CONTEXT.md`: đầu vào (mẹo chương trong `app/utils/course.ts`, KQ tổng hợp tình huống trong `~/Dữ liệu/Nghiên cứu KHKT năm 2026/`, COMMIT-SHEET §3, §8); chép nguyên "Bảng phim" ở cuối `specs/005-gop-y-a05/tasks.md`; 6 bước làm: chép khung `_templates/phim.json` → điền 5 nhịp theo cột "Tình huống", "Mẹo" → đếm chữ (`say` ≤ 30 chữ, `nho` ≤ 14 chữ) → lấy vị trí cụm bằng `node -e "const s=process.argv[1];console.log(s.indexOf(process.argv[2]))" "<câu>" "<cụm>"` → điền `marks` → `npm run check`; đầu ra `app/data/phim/c<N>.json`; kiểm `node scripts/chup-man.mjs phim --chi /phim?c=<N>`.
- [X] T008 [P] Viết `docs/san-xuat/02-thieu-nhi/CONTEXT.md`: nguồn theo chương (research R10, bảng 4 chương); số mục mỗi dạng (data-model §5); hai tình huống loại (1.2, 8.3); danh sách chữ cấm (data-model §5 hàng "chữ cấm"); cách viết: câu ngắn, người gửi là "bạn cùng lớp", "admin game", "người lạ", không tên thương hiệu thật; cách thêm id câu có sẵn vào `app/data/nhi-dung-lai.json`; kiểm `npm run check`.
- [X] T009 [P] Viết `docs/san-xuat/03-dich/CONTEXT.md`: thứ tự bộ `ui → questions → scenarios → nhi → phim → cases`; lệnh `dich.mjs` thử `--toi-da 10` trước rồi chạy hết; lệnh `duyet.mjs`; 5 luật duyệt (giữ nghĩa và mức nguy hiểm, giữ đủ cụm dấu hiệu, tiền kiểu `VND`, tên không dấu, câu ngắn như bản Việt); ước lượng giờ ở T141; kiểm `npm run check` in 100%.
- [X] T010 `AGENTS.md`: thêm 4 dòng vào bảng "Đi đâu theo việc": làm phim bài học → `docs/san-xuat/01-phim/CONTEXT.md`; viết câu Thiếu nhi → `docs/san-xuat/02-thieu-nhi/CONTEXT.md`; dịch tiếng Anh → `docs/san-xuat/03-dich/CONTEXT.md`; sửa giao diện nhiều cỡ màn → `docs/_shared/giao-dien.md`. Kiểm: `python3 -I _tools/links.py`.

---

## Phase 2: Foundational (đợt 0, tag `v1.1.0`)

**Mục tiêu**: lưới an toàn và cờ. Chưa xong phase này thì không làm user story nào.

- [X] T011 Tạo `app/utils/hash.ts` xuất `fnv(s: string): string` (FNV-1a 32 bit, `>>> 0`, `toString(36)`). Kiểm: thêm `test/hash.test.ts` 3 dòng: `fnv('')` cố định, hai chuỗi khác cho kết quả khác, chuỗi có dấu tiếng Việt chạy được.
- [X] T012 Test vàng **trước khi sửa** `course.ts`/`lessons.ts` (research R2): `test/golden.test.ts` lặp `cv ∈ {1,2}` × chương 1–6 × mọi chỉ số nút `n` có `courseOf(cv).nodes[n] !== 'ruong'` × tuổi `[undefined,'<13','13-17','18-59','60+']` × seed `[1, 77, 4242]`, khoá `cv|c|n|tuổi|seed`, giá trị `fnv(JSON.stringify(buildLesson(c, n, nodes[n] === 'trum', seed, age, [], cv)))`; thêm khoá `chal|tuổi|seed` cho 200 mục đầu của `challengeStream(seed, age)` và `tac|tuổi|seed` cho `tacticPicker(seed, age)`. Có biến `GHI=1` thì ghi `test/golden/lessons-vi.json`; không có thì so từng khoá, in khoá lệch. Chạy `GHI=1 node --test test/golden.test.ts` trên mã chưa sửa, commit file vàng. Kiểm: `npm test` qua; đổi tạm một chữ trong `app/data/cases.json` thì test trượt; hoàn lại.
- [X] T013 `nuxt.config.ts` → `runtimeConfig` thêm `features: ''`, `aiOff: ''`, `signupClosed: ''`, `benchToken: ''` (Nuxt tự đọc `NUXT_FEATURES`, `NUXT_AI_OFF`, `NUXT_SIGNUP_CLOSED`, `NUXT_BENCH_TOKEN`). Tạo `server/utils/features.ts`: `FLAGS = ['cai','phim','nhi','src','gopy','en'] as const`; `flagsOn()` tách `useRuntimeConfig().features` theo dấu phẩy, `trim`, giữ tên có trong `FLAGS`; `featuresFor(ts, on = flagsOn())` theo data-model §1 Features.
- [X] T014 [P] `test/features.test.ts`: `featuresFor(null, ['phim'])` chỉ `phim` đúng; `featuresFor({research:true}, FLAGS)` mọi cờ sai; `featuresFor({research:true, post:{}}, FLAGS)` mọi cờ đúng; danh sách `'phim, ,xx'` qua `flagsOn` chỉ còn `phim` (giả `useRuntimeConfig` bằng `globalThis` như `test/_kv.ts`).
- [X] T015 `server/utils/users.ts:57` `accountPayload` thêm `features: featuresFor(a.ts)`; `server/api/session.get.ts` nhánh khách trả `{ user: null, features: featuresFor(null) }` (contracts/api.md `GET /api/session`). Login và đăng ký dùng chung `accountPayload` nên tự có. Kiểm: `curl -s localhost:3000/api/session` có `features`, mọi giá trị `false` khi `NUXT_FEATURES` rỗng.
- [X] T016 Tạo `app/utils/i18n.ts` xuất `fill(s, p, dict)` (tra `dict[s] || s`, thay `{k}` bằng `p.k`); tạo `app/locales/en.json` là `{}`; tạo `app/composables/useT.ts`: `lang = computed(() => features.en && state.settings.lang === 'en' ? 'en' : 'vi')`, `dict` là `ref({})` có `ver`, `t(s, p)` đọc `ver` rồi gọi `fill`, `loadLang(l)` `import('~/locales/en.json')` khi `l === 'en'`. Kiểm: `test/i18n.test.ts` cho `fill` (có dict, thiếu dict, tham số).
- [X] T017 Tạo `app/composables/useFeatures.ts`: `useState('features')` mặc định mọi cờ `false`; `useAccount.ts` → `init()` và `signedIn()` gán `features` từ phản hồi và lưu `localStorage['tinhtao:co']`; lỗi mạng thì đọc lại bản đã lưu. Kiểm: đặt `NUXT_FEATURES=phim`, mở trang, `useState('features').value.phim === true` (xem bằng Vue devtools hoặc `console.log` tạm, xoá sau).
- [X] T018 Tạo `server/api/dem.post.ts` theo contracts/api.md `POST /api/dem` (danh sách `k`, khoá tháng `stat:cai`, `stat:doi`, bỏ qua khi `inExperiment`). Ghi bằng `kv.hincrby` (`server/utils/guard.ts` xuất `redis as kv`). Kiểm: `test/dem.test.ts` dùng `kvSetup()`: `k` lạ → 400; `cai:hoi` → `stat:cai` có `<tháng>:hoi = 1`; tài khoản đang thực nghiệm → không ghi.
- [X] T019 [P] Tạo `server/api/admin/tien-do.get.ts` theo contracts/api.md và `scripts/so-tien-do.mjs` theo contracts/cli.md. Kiểm: `test/account.test.ts` thêm một test: hai lần gọi trên cùng dữ liệu trả cùng `h`; đổi `xp` một tài khoản thì `h` đổi.
- [X] T020 Tạo `scripts/chup-man.mjs` chế độ mặc định theo contracts/cli.md (10 cỡ màn, 13 trang, 5 kiểm, `bao-cao.json`, `tong.html`, `tong.png`, `--so`). Đặt `localStorage['tinhtao:v2']` bằng `page.addInitScript` để bỏ qua màn chào khi trang không phải `/chao`.
- [X] T021 Chạy `node scripts/chup-man.mjs` trên mã hiện tại (dev, `NUXT_FEATURES` rỗng); chép thư mục kết quả thành `.cache/man-hinh/goc`; viết `specs/005-gop-y-a05/man-hinh-goc.md`: bảng trang × cỡ màn, số lỗi từng loại, 5 phần tử lỗi đầu mỗi ô. Đây là danh sách việc của US1.
- [ ] T022 Cổng + deploy `v1.1.0` (không bật cờ nào). Trước khi gắn tag tải `/api/admin/tien-do` thành `.cache/tien-do-truoc.json`; sau deploy tải `.cache/tien-do-sau.json`; `node scripts/so-tien-do.mjs …` phải `khớp Y/Y`. Ghi kết quả vào HANDOVER.

**Checkpoint**: cờ chạy, test vàng chặn hồi quy, có ảnh gốc 10 cỡ màn.

---

## Phase 3: User Story 1, nhiều cỡ màn và cài app (P1, đợt 1, tag `v1.2.0`) 🎯 MVP

**Goal**: mọi trang người chơi đúng ở 10 cỡ màn; mời cài app; chạy được khi mất mạng.

**Independent Test**: quickstart §2.

- [X] T023 [US1] Sửa mọi lỗi trong `man-hinh-goc.md` của `/` và `/choi` (`app/pages/index.vue`, `app/pages/choi.vue`, component chúng dùng trong `app/components/`), chỉ dùng mẫu ở `docs/_shared/giao-dien.md`. Sửa xong mỗi lỗi: `node scripts/chup-man.mjs --chi /,/choi?bai=1-0 --so .cache/man-hinh/goc`.
- [X] T024 [US1] Như T023 cho `/chao`, `/giai-lao`, `/hang-ngay`, `/thu-thach`.
- [X] T025 [US1] Như T023 cho `/ho-so`, `/xep-hang`, `/hoi`, `/gioi-thieu`, `/ve-cybersafe`.
- [X] T026 [US1] `app/assets/main.css`: khối `@media (orientation: landscape) and (max-height: 430px)` cho trang chơi (cảnh và câu hai cột, thanh đáy thấp lại) theo research R4. Kiểm: ảnh `844x390` của `/choi`.
- [X] T027 [US1] Màn 1920: thử `zoom: 1.2` trên `html` thì `100dvh` bị phóng theo, trang chơi tràn đáy; bỏ. Giữ bố cục 1280+ đang có (`--k` × 1,14 ở trang chơi, ba cột ở trang chủ). Ảnh `1920x1080` không có lỗi tự động.
- [X] T028 [US1] `app/components/PhoneScene.vue`: `attr(r)` thêm `'data-region': r.id` (cần cho T050); giờ hiển thị dùng locale theo `useT().lang` (`vi-VN` / `en-GB`); chữ `Tin nhắn văn bản`, `Hôm nay` bọc `t()`. Kiểm: golden không đổi; chơi một bài Soi màn hình vẫn chấm đúng.
- [X] T029 [US1] `app/plugins/pwa.client.ts`: nghe `beforeinstallprompt` (gọi `preventDefault()`, lưu sự kiện vào `useState('cai')`) và `appinstalled` (gọi `$fetch('/api/dem', { method: 'POST', body: { k: 'cai:da-cai' } })`).
- [X] T030 [US1] Tạo `app/components/InstallPrompt.vue` theo research R11: điều kiện hiện, ba nhánh (Android có sự kiện, iPhone hai bước vẽ SVG, trình duyệt trong app có nút chép link), lưu `localStorage['cai:hoi']`, đếm `cai:hoi`/`cai:dong-y`/`cai:tu-choi` qua `/api/dem`. Dạng tấm trượt từ đáy, dùng lại CSS của modal mẹo chương trong `index.vue`; không emoji (COMMIT-SHEET §7).
- [X] T031 [US1] `app/pages/index.vue`: gắn `<InstallPrompt v-if="features.cai" />`.
- [X] T032 [US1] Mất mạng: `app/composables/useAccount.ts` `init()` phân biệt lỗi mạng (không có `e.response` hoặc `!navigator.onLine`) với chưa đăng nhập; lỗi mạng thì giữ `state.account` đang có và đặt `useState('offline', () => true)`. Tạo `app/components/OfflineBar.vue` (một dòng "Đang ngoại tuyến. Bài đã mở vẫn xem lại được."), gắn ở `index.vue`; `start(n)` khi ngoại tuyến hiện "Cần mạng để vào bài" thay vì gọi API. Nghe `online` để tắt dải.
- [X] T033 [US1] `public/sw.js`: `CACHE = 'cybersafe-v3'`; `STATIC` thêm `nguoi\/`. Kiểm: build, mở, tắt mạng trong DevTools, tải lại `/` vẫn hiện.
- [X] T034 [US1] Chụp lại: `node scripts/chup-man.mjs --so .cache/man-hinh/goc` và `--may chromium` đều `0 lỗi`; mở `tong.png` soát; mcp-safari 390 và 1440 trang chủ + một bài (`document.documentElement.scrollWidth <= innerWidth`).
- [ ] T035 [US1] Thử trên máy thật theo quickstart §2 (Android Chrome, iPhone Safari, Messenger, Zalo, mất mạng); ghi kết quả từng dòng vào `specs/005-gop-y-a05/kiem-thiet-bi.md`.
- [ ] T036 [US1] Cổng + deploy `v1.2.0`; so tiến độ; nhắn bật `NUXT_FEATURES=cai`; ghi HANDOVER.

**Checkpoint**: US1 chạy độc lập, là MVP.

---

## Phase 4: User Story 2, phim bài học (P1, đợt 2, tag `v1.3.0`)

**Goal**: mỗi chương chính có phim 60–90 giây trước bài đầu.

**Independent Test**: quickstart §3; mọi hàng `CINEMA-QA.md` PASS.

### Nhân vật và bộ dựng

- [X] T037 [US2] `scripts/riv.mjs`: thêm bộ nội suy `out`, `in`, `inOut`, `sine`, `anticip` (giá trị ở research R6), chỉ ghi vào file khi có keyframe dùng; `ease`, `spring` giữ thứ tự id cũ. Kiểm: `node scripts/make-vet-riv.mjs && node scripts/make-pirate-riv.mjs && node scripts/make-scenes-riv.mjs && git status --short public/` rỗng (giống từng byte).
- [X] T038 [US2] Tạo `scripts/make-nguoi-riv.mjs` dùng `kit()` của `scripts/rive-kit.mjs`: hợp đồng rig ở research R6 (artboard 240×300, cây nút `root → hips → torso → head → face{eyes, brows, mouth}`, `armL → handL`, `armR → handR → phone`, pivot ở khớp), tham số hoá 4 nhân vật `be`, `teen`, `nguoi-lon`, `ba` (tỉ lệ đầu/thân, tóc, áo, màu da); hoạt ảnh `idle` (thở 4 s, `sine`) và lớp `blink`; xuất `public/nguoi/<tên>.riv` và `.svg` (tư thế 0). Kiểm: mỗi `.riv` ≤ 40 KB; mở `/xem-hoat-anh?f=nguoi/be` (T040) thấy thở và chớp.
- [X] T039 [US2] `scripts/make-nguoi-riv.mjs`: thêm tư thế 1–7 (`phone`, `surprised`, `worried`, `think`, `relieved`, `no`, `point`) và lớp `talk` (miệng 3 hình, 5 khung mỗi hình); state machine `Nguoi`, input số `pose` (0–7) và `talk` (0/1); mỗi lần đổi tư thế có chuẩn bị, chính, lắng, trễ phụ theo `docs/_shared/hoat-anh.md`.
- [X] T040 [US2] Tạo `app/pages/xem-hoat-anh.vue`: không phải `import.meta.dev` thì `navigateTo('/')`; đọc `?f=`, nạp Rive như `app/components/Vet.vue`, hiện nút cho từng tư thế, nút bật tắt `talk`, và 12 tâm trạng của Ớt khi `f=vet`.
- [X] T041 [US2] `scripts/chup-man.mjs`: thêm chế độ `hoat-anh` và `phim` (contracts/cli.md).
- [X] T042 [US2] Rig QA: `node scripts/chup-man.mjs hoat-anh`, soát 10 mục ở `docs/_shared/hoat-anh.md` cho 4 nhân vật, sửa tới khi đạt; ghi bảng kết quả vào `specs/005-gop-y-a05/CINEMA-QA.md` mục "Nhân vật".

### Lõi phim

- [X] T043 [P] [US2] Tạo `app/utils/film.ts` (hàm thuần, chạy cả máy chủ): `beatDur(beat, speechMs)`, `timeline(film, speech)`, `beatAt(tl, t)`, `pctOf(tl, t)`, `validateFilm(f)` trả mảng lỗi cho mọi ràng buộc ở data-model §4 (Film.beats, Film.src, Film.scene, Film.cast, Film.nho, Beat.say, Beat.marks, Beat.outcomes, tổng `dur`).
- [X] T044 [P] [US2] `test/film.test.ts`: nhịp kéo dài khi đọc lâu hơn `dur`; `beatAt` ở đúng mép nhịp; `pctOf` 0 và 100; `validateFilm` bắt từng lỗi (thiếu nhịp, sai thứ tự, tổng `dur` 59 000 và 91 000, `marks` chồng nhau, `marks` vượt `phone.say`, `say` 31 chữ, `nho` 15 chữ, `src` rỗng, chương 7–10 mà `cast.who !== 'be'`).
- [X] T045 [US2] `app/composables/useSound.ts`: `speak(text, force = false, lang = 'vi')` trả `Promise<void>` xong ở sự kiện `end` hoặc `error` (không đọc thì xong ngay); chọn giọng theo `lang` (`vi` như cũ, `en` lấy giọng `en-*` đầu tiên). Chỗ gọi cũ không cần sửa.
- [X] T046 [US2] Tạo `app/composables/useFilm.ts` theo data-model §10: trạng thái, đồng hồ `requestAnimationFrame` cộng dồn, gọi `speak` mỗi nhịp, `seek(i)`, `pause()`, `resume()`, `skip()` trả giây đã xem; giảm chuyển động (`useMedia('(prefers-reduced-motion: reduce)')`) thì mỗi nhịp `max(3500, số chữ × 380)` ms.
- [X] T047 [US2] Tạo `app/components/FilmActor.vue`: chép cách nạp Rive của `Vet.vue` (`RuntimeLoader.setWasmUrl`, `Layout`, `cleanup`), state machine `Nguoi`, props `who`, `pose`, `talk`; Rive lỗi hoặc giảm chuyển động thì hiện `<img src="/nguoi/<who>.svg">`.
- [X] T048 [US2] Tạo `app/components/FilmLens.vue` theo COMMIT-SHEET §4: nhận `rects` (DOMRect các cụm) và `active`; kính đi bằng `element.animate()` đường cong `inOut`; lớp chữ phóng to bằng `clip-path: circle()`; gạch chân đỏ `stroke-dashoffset`; chip "why" bay ra mép phải điện thoại.
- [X] T049 [US2] Tạo `app/components/FilmPlayer.vue` theo COMMIT-SHEET §1–§8: lớp ground + hạt phim, ảnh SVG cảnh nền, `FilmActor`, `PhoneScene` (nhịp `toi`/`soi`, item dựng từ `phone`: `{ kind:'hotspot', channel, sender, message: phone.say, cues: marks }`) hoặc `CallScreen` (khi `phone.type === 'call'`), `FilmLens`, `VetSay` góc dưới, phụ đề DOM, hai thẻ `outcomes`, dấu `nho` + nút "Vào bài"; HUD: Bỏ qua, Dừng/Tiếp, Âm thanh, 5 vạch nhịp là `<button aria-label>`; tối đa 2 canvas. Mọi chữ bọc `t()`.
- [X] T050 [US2] Trong `FilmPlayer.vue`, đo vị trí cụm: lấy `regions` qua `ref` của `PhoneScene`, lọc `type === 'cue'`, tìm `[data-region="<id>"]`, `getBoundingClientRect()` tương đối với sân khấu; đo lại khi `resize`.
- [X] T051 [US2] Tạo `app/pages/phim.vue` theo contracts/api.md "Trang mới": kiểm cờ, nạp `/api/phim/c<c>` (đệm `localStorage['phim:<id>:<lang>:<v>']`, mất mạng thì dùng đệm), gửi `/api/phim/<id>/xem` lúc mở (`pct: 0`), lúc hết (`pct: 100`), lúc bỏ qua (`pct`, `bo`); cập nhật `state.seen` (data-model §3 Progress.seen); hết phim sang `/choi?bai=<tiep>` khi `tiep` khớp `/^\d{1,2}-\d$/`, còn lại về `/`.
- [X] T052 [US2] `app/utils/reward.ts`: `PROGRESS_KEYS` thêm `'seen'`; `guestProgress` nhận `seen` khi là object, khoá khớp `/^c\d{1,2}$/`, giá trị số 0–100 (data-model §3 Progress.seen); `freshProgress()` không đổi. `app/composables/useStore.ts` thêm kiểu. Kiểm: `test/reward.test.ts` thêm một test; golden qua.

### Máy chủ và nối vào trang chủ

- [X] T053 [US2] Tạo `app/data/phim/index.ts` xuất `FILMS: Record<string, Film>` (import tĩnh từng `c<N>.json` đã có); tạo `server/api/phim/[id].get.ts` theo contracts/api.md (404, 403 theo cờ, `Cache-Control`, `localLimit`).
- [X] T054 [US2] Tạo `server/api/phim/[id]/xem.post.ts` theo contracts/api.md: ép `pct`, `bo`; `HINCRBY stat:phim`; `RPUSH evphim:<ngày>` chỉ khi đồng ý và tuổi khác `<13` (tài khoản: `prefs.profile`; khách: `body.guest`); đang thực nghiệm không ghi.
- [X] T055 [P] [US2] `test/film-api.test.ts` (dùng `kvSetup()`): tài khoản đang thực nghiệm gọi `GET /api/phim/c1` → 403 và `xem` không ghi khoá nào; khách cờ bật → 200; khách `<13` xem hết → có `stat:phim c1:xong`, không có `evphim:*`; `c7` khi cờ `nhi` tắt → 403.
- [X] T056 [US2] `app/pages/index.vue`: `start(n)` khi `features.phim`, nút là bài đầu của chương (chỉ số 0) và `!state.seen['c' + chương]` thì `router.push('/phim?c=<chương>&tiep=<id>')`; băng tiêu đề chương thêm nút "Xem phim" (icon có sẵn, `aria-label`) mở `/phim?c=<chương>`.
- [X] T057 [US2] `scripts/check-data.mjs`: import `FILMS` và `validateFilm`, in lỗi theo id phim, thoát 1 khi có lỗi; kiểm `scene` có trong `public/scenes/`, `cast.who` có trong `public/nguoi/`.

### Nội dung 6 phim (song song, mỗi phim một file)

Làm theo `docs/san-xuat/01-phim/CONTEXT.md` và "Bảng phim" cuối file này. Mỗi phim xong: `npm run check`, `node scripts/chup-man.mjs phim --chi /phim?c=<N>`.

- [X] T058 [P] [US2] Viết `app/data/phim/c1.json` (Ở nhà).
- [X] T059 [P] [US2] Viết `app/data/phim/c2.json` (Ngân hàng).
- [X] T060 [P] [US2] Viết `app/data/phim/c3.json` (Mua sắm).
- [X] T061 [P] [US2] Viết `app/data/phim/c4.json` (Gia đình).
- [X] T062 [P] [US2] Viết `app/data/phim/c5.json` (Mạng xã hội).
- [X] T063 [P] [US2] Viết `app/data/phim/c6.json` (Kiếm tiền).

### Kiểm và phát hành

- [ ] T064 [US2] Cổng hoạt ảnh trên bản build (`npx nuxt build`, `node .output/server/index.mjs`): `node scripts/chup-man.mjs phim` 0 lỗi; mcp-safari 390/768/1440; đo `avgFps` trong nhịp `soi` trên Mac Retina ≥ 55; bật Reduce motion (nhờ người dùng bật trong Cài đặt hệ thống) xem khung tĩnh; `read_console` 0 lỗi; HEAD các `.riv` 200; `rg -n "transition: all|background-clip: text|backdrop-filter|scale\(0\)" app/components/Film*.vue app/pages/phim.vue` rỗng. Điền mọi hàng `specs/005-gop-y-a05/CINEMA-QA.md` (COMMIT-SHEET §9) là PASS.
- [ ] T065 [US2] Đo dung lượng lần xem đầu trong DevTools (Fast 4G, tắt đệm): kịch bản + nhân vật ≤ 300 KB, bắt đầu chạy < 2 s (SC-002). Ghi số vào `CINEMA-QA.md`.
- [ ] T066 [US2] Kiểm chặn: tài khoản thực nghiệm (quickstart mục 0) không thấy nút phim, `curl` có cookie `/api/phim/c1` → 403.
- [ ] T067 [US2] Cổng + deploy `v1.3.0`; so tiến độ; nhắn bật `NUXT_FEATURES=cai,phim`; ghi HANDOVER kèm ngày bật để đo SC-003.

**Checkpoint**: US1 + US2 chạy độc lập.

---

## Phase 5: User Story 5, sẵn sàng khi Bộ Công an giới thiệu (P3, đợt 3, tag `v1.4.0`)

**Goal**: chính sách dữ liệu, nguồn nội dung, công tắc khẩn, đo tải thật, bộ giới thiệu.

**Independent Test**: quickstart §6.

- [ ] T068 [US5] Hỏi chủ dự án email liên hệ cho việc xin xoá dữ liệu (không tự đặt), điền vào `app/data/chinh-sach.ts`. Chưa có thì dừng T069–T071 ở bản nháp, không deploy trang.
- [ ] T069 [US5] Tạo `app/data/chinh-sach.ts` xuất `{ vi, en }`, mỗi bản 6 mục: thu gì, để làm gì, giữ bao lâu, ai xem, xin xoá thế nào, riêng cho trẻ dưới 13 tuổi; nội dung lấy đúng dữ kiện ở research R13; thời hạn giữ ghi bản đề xuất.
- [ ] T070 [US5] Gửi bản nháp T069 cho thầy hướng dẫn duyệt thời hạn giữ; ghi ý kiến, ngày duyệt vào `specs/005-gop-y-a05/duyet-chinh-sach.md`; sửa T069 theo ý kiến.
- [ ] T071 [US5] Tạo `app/pages/chinh-sach.vue` hiện `vi` hoặc `en` theo `useT().lang`; thêm link tới trang ở chân `app/pages/gioi-thieu.vue`, ở `app/pages/chao.vue` (cạnh câu hỏi đồng ý) và `app/pages/ho-so.vue`.
- [ ] T072 [US5] `app/pages/gioi-thieu.vue` + `app/data/gioi-thieu.ts`: thêm mục "Nguồn nội dung" liệt kê nguồn đã dùng (bản tổng hợp tình huống đã chỉnh theo góp ý, tài liệu "25 kịch bản lừa đảo năm 2026" của Bộ Công an đã trích trong đề cương Ver8, bản án dùng cho kịch bản); câu chữ lấy từ `noi-dung-landing.md` trong thư mục nghiên cứu.
- [ ] T073 [US5] `NUXT_AI_OFF`: `server/api/chat.post.ts` và `server/api/pirate.post.ts` trả 503 theo contracts/api.md; `schedulePirate` (`server/utils/pirate.ts`) không hẹn. Kiểm: `test/pirate.test.ts` thêm test AI tắt → bài vẫn tạo được, `run.pirate` rỗng.
- [ ] T074 [US5] `NUXT_SIGNUP_CLOSED`: `server/api/auth/register.post.ts` trả 503 theo contracts/api.md. Kiểm: `test/account.test.ts` thêm test; đăng nhập tài khoản cũ vẫn được.
- [ ] T075 [US5] Tạo `server/api/admin/xoa-tai-khoan.post.ts` theo contracts/api.md và research R13; `server/utils/store.ts` `readEvents()` bỏ dòng có `uid` trong `xoa:uid`; `app/pages/admin/index.vue` tab Người chơi thêm ô nhập tên + nút "Xoá tài khoản", bắt gõ lại tên để xác nhận. Kiểm: `test/account.test.ts` thêm test: sau khi xoá mọi khoá trong danh sách biến mất, đăng nhập báo sai, `readEvents` không còn dòng của uid đó.
- [ ] T076 [US5] Đo tải: `server/utils/guard.ts` `clientIp` nhận header bench theo contracts/api.md; `scripts/bench/players.mjs` thêm `REMOTE`, `TOKEN`, `REG_N` (contracts/cli.md); tạo `scripts/bench/xoa-bench.mjs`. Kiểm: `test/features.test.ts` thêm test `clientIp` (khớp khoá → `bench-<id>`, sai khoá → IP thật, không đặt khoá → IP thật); chạy thử `REMOTE=1 BASE=http://127.0.0.1:3000 TOKEN=x N=20` ở máy.
- [ ] T077 [US5] Đo tải máy chủ thật sau 23 giờ (hoặc sau 11/01/2027): nhờ quản trị đặt `NUXT_BENCH_TOKEN`, chạy `N=500`, `1000`, `2000` (`RAMP=120 LESSONS=2`), ghi `docs/mo-phong/tai-that-<YYYYMMDD>.md` (p95 từng API, mã lỗi, RSS container từ `docker stats`); đạt SC-008 (p95 < 1 s ở 2000, 0 lỗi 5xx). Xong: nhờ xoá biến, chạy `xoa-bench.mjs`. Không đạt: ghi API chậm nhất vào HANDOVER, mở task sửa riêng.
- [ ] T078 [US5] `docs/_shared/van-hanh.md` thêm mục "Khi lượt truy cập tăng đột biến": hai công tắc `NUXT_AI_OFF`, `NUXT_SIGNUP_CLOSED`, người chơi thấy gì, cách bật tắt, link kết quả T077.
- [ ] T079 [US5] `scripts/chup-man.mjs` thêm chế độ `bo-anh`; tạo `docs/gioi-thieu-bca/README.md` (một trang tiếng Việt: game là gì, cho ai, nguồn nội dung, chi phí 0 đồng, liên hệ) và `docs/gioi-thieu-bca/en.md` (bản tiếng Anh); chạy `bo-anh` lấy 5 ảnh (ảnh tiếng Anh thêm ở T145).
- [ ] T080 [US5] Thẻ chia sẻ chung: `nuxt.config.ts` `app.head.meta` thêm `og:title`, `og:description`, `og:image` = `/og.png`; tạo `public/og.png` 1200×630 từ ảnh `bo-anh` trang chủ (ghép bằng script Playwright, không dùng ảnh kho).
- [ ] T081 [US5] Bản soát bảo mật 16/12/2026: xin thầy danh sách mục; mỗi mục làm theo `/speckit-bug-assess` → `/speckit-bug-fix` → `/speckit-bug-test`; ghi trạng thái từng mục vào HANDOVER. Chưa xong hết thì chưa đăng bài lan toả (T116).
- [ ] T082 [US5] Cổng + deploy `v1.4.0`; so tiến độ; không bật cờ mới.

---

## Phase 6: User Story 3, lộ trình Thiếu nhi (P2, đợt 4, tag `v1.5.0`)

**Goal**: người "<13" có 4 chương, 8 nút, kho, phim riêng; mọi người khác không đổi.

**Independent Test**: quickstart §4.

### Lõi lộ trình

- [ ] T083 [US3] `app/utils/course.ts`: thêm `Track`, `KID_FIRST`, `trackOf`, `KID_CHAPTERS` (tiêu đề, phụ đề, màu ở data-model §2; mẹo ở "Mẹo Thiếu nhi" cuối file này), `KID_COURSE`, `chaptersOf`, `chapterInfo`, `courseFor`, `courseForChapter`; `lessonStatus(id, done, loggedIn, cv, track = 'chinh')` duyệt `chaptersOf(track)` và `courseFor(track, cv)`; `totalLessons(cv, track = 'chinh')`; `migrateCourse` bỏ qua khoá có chương ≥ `KID_FIRST`. Không đổi `CHAPTERS`, `COURSES`.
- [ ] T084 [P] [US3] `test/course.test.ts` thêm: bảng `trackOf` (4 tuổi × đang/không thực nghiệm × cờ bật/tắt); `lessonStatus` cho `7-0` mở, `7-1` khoá khi chưa xong `7-0`, `8-0` khoá khi chưa xong chương 7; `migrateCourse({'7-3':1,'1-2':1})` giữ `7-3`, đổi `1-2` thành `1-3`. Golden qua.
- [ ] T085 [US3] `app/utils/lessons.ts`: `KID_BANK` (gộp `app/data/nhi/c7.json`…`c10.json` và mục trong `app/data/nhi-dung-lai.json` gán chương theo file đó); `buildKidLesson(chapter, node, seed, did = [], lang = 'vi')` lấy dạng câu từ `KID_COURSE.kinds`, 6 câu (nút 7: 8 câu), `freshFirst` như `buildLesson`, không dùng khuôn tin nhắn, không `call`. Không sửa `buildLesson`. Golden qua.
- [ ] T086 [P] [US3] `test/kid.test.ts` (SC-004): sinh 1 000 bài (chương 7–10, nút khác 3, seed 0–999): mọi id thuộc `KID_BANK`, không trùng id trong một bài, dạng câu đúng nút, không `call`; 200 bài `buildLesson` chương 1–6 tuổi `<13` không có id `nhi-`.
- [ ] T087 [US3] `server/api/run/index.post.ts` theo contracts/api.md `POST /api/run` (nhánh `c >= KID_FIRST`, 403, `buildKidLesson`, không `schedulePirate`, rương chương 7–10 kiểm theo `KID_COURSE.nodes`); `server/utils/runs.ts` `RunRec.track` (data-model §3 RunRec.track). Kiểm: `test/kid.test.ts` thêm: khách `18-59` gọi `7-0` → 403; khách `<13` cờ bật → 200, item đều `KID_BANK`; tài khoản thực nghiệm → 403.
- [ ] T088 [US3] `server/api/me/progress.put.ts`: đang thực nghiệm mà đổi `profile.age` → 403 (contracts/api.md). Kiểm: `test/account.test.ts` thêm test.
- [ ] T089 [US3] `app/composables/useFeatures.ts` thêm `useTrack()` = `computed(() => trackOf(state.profile?.age, false, features.nhi))`; `app/app.vue` theo dõi và đặt `document.documentElement.dataset.track`.
- [ ] T090 [US3] `app/assets/main.css`: khối `[data-track='nhi']` theo COMMIT-SHEET §6.

### Giao diện

- [ ] T091 [US3] `app/pages/index.vue`: đường đi dùng `chaptersOf(track)`, `courseFor(track, cv)`, `lessonStatus(…, track)`; vị trí trang trí và Ớt cho 8 nút; băng chương và modal mẹo dùng `chapterInfo`; nút 7 của chương Thiếu nhi có icon khiên và nhãn "Thử thách".
- [ ] T092 [US3] `app/pages/choi.vue:23-24` và `app/pages/giai-lao.vue:14-16`: dùng `chapterInfo(c)` và `courseForChapter(c, cv)`; chương ≥ 7 câu mở bài là "Thử thách cuối chương!" ở nút 7.
- [ ] T093 [US3] `app/utils/badges.ts:21-22`: đếm "Hạ trùm" theo nút cuối của `courseForChapter(chương, cv)` cho từng khoá; `server/api/badges.get.ts:10`, `app/components/RightRail.vue:7`, `app/pages/ho-so.vue:11-12`: dùng `chapterInfo`/`totalLessons(cv, track)`. Kiểm: `test/reward.test.ts` thêm test: xong `7-7` có huy hiệu `boss`.
- [ ] T094 [US3] `app/pages/ho-so.vue`: ô chọn tuổi 4 nhóm; đổi sang `<13` đặt `profile.consent = false`; gọi `/api/dem` `doi:nhi` hoặc `doi:chinh`; ẩn khi đang thực nghiệm. `app/pages/chao.vue`: chọn `<13` lần đầu thì `settings.speak = true`, `settings.size = 'lg'`.
- [ ] T095 [US3] `scripts/make-scenes-riv.mjs`: thêm cảnh `gamepad`, `tablet`, `diamond`, `backpack` cùng kit, cùng ánh sáng 24 cảnh cũ. Kiểm: `git status --short public/scenes/` chỉ thấy 8 file mới.

### Nội dung (song song, mỗi chương một file)

Làm theo `docs/san-xuat/02-thieu-nhi/CONTEXT.md`. Mỗi file xong: `npm run check`.

- [ ] T096 [US3] `scripts/check-data.mjs`: kiểm mục Thiếu nhi theo data-model §5 (mọi trường: `id`, `chapter`, `kind`, `src`, `aud`, `diff`, độ dài `message`/`say`/`feedback`/`why`/`fb`, chữ cấm, số mục mỗi dạng mỗi chương) và mục trong `nhi-dung-lai.json`. Làm trước T097–T101.
- [ ] T097 [P] [US3] Viết `app/data/nhi/c7.json` (Game và quà ảo, nguồn KQ 10.3, 3.1 và dòng Nhóm 3 [B16] "nhắm cả trẻ em dịp hè").
- [ ] T098 [P] [US3] Viết `app/data/nhi/c8.json` (Bạn trên mạng, nguồn KQ 6.1, 6.2, 6.3).
- [ ] T099 [P] [US3] Viết `app/data/nhi/c9.json` (Link và ứng dụng lạ, nguồn KQ 9.5, 6.1).
- [ ] T100 [P] [US3] Viết `app/data/nhi/c10.json` (Điện thoại của bố mẹ, nguồn KQ 10.3, 9.1–9.4).
- [ ] T101 [US3] Viết `app/data/nhi-dung-lai.json`: soát 6 câu `audience: "TE"` trong `app/data/questions.json` và 3 câu `cat: "Tài khoản, vật phẩm game"` trong `app/data/cases.json`; câu nào qua bộ kiểm T096 thì gán chương.
- [ ] T102 [P] [US3] Viết `app/data/phim/c7.json`.
- [ ] T103 [P] [US3] Viết `app/data/phim/c8.json`.
- [ ] T104 [P] [US3] Viết `app/data/phim/c9.json`.
- [ ] T105 [P] [US3] Viết `app/data/phim/c10.json`.

### Kiểm và phát hành

- [ ] T106 [US3] `node scripts/chup-man.mjs --tuoi '<13'` 0 lỗi; mcp-safari 390 trang chủ Thiếu nhi + một bài + một phim; người lớn (`--tuoi 18-59`) ảnh giống `.cache/man-hinh` lần trước.
- [ ] T107 [US3] Xuất dữ liệu nghiên cứu ở admin: cột tuổi vẫn 4 mã cũ (`app/utils/bkt.js` `AGE_CODE` không đổi), 0 dòng của người `<13`.
- [ ] T108 [US3] Cổng + deploy `v1.5.0`; so tiến độ; nhắn bật thêm `nhi`; ghi HANDOVER.

---

## Phase 7: User Story 6, lan toả qua nhóm IT Facebook (P3, đợt 5, tag `v1.6.0`)

**Goal**: biết lượt ghé, tài khoản mới, góp ý đến từ bài đăng nào.

**Independent Test**: quickstart §9.

- [ ] T109 [US6] `server/utils/stats.ts`: `srcOf(v)` (khớp `/^[a-z0-9-]{1,24}$/` thì giữ, rỗng thì `''`, còn lại `khac`) và `addSource(kind, src)` (`HINCRBY stat:src:<kind>`); `server/api/session.get.ts` gọi khi `v=1`, cờ `src` bật, có `src`; `server/api/auth/register.post.ts` nhận `src` (contracts/api.md).
- [ ] T110 [US6] `app/composables/useAccount.ts`: lần đầu mỗi tab đọc `useRoute().query.src`, lưu `sessionStorage['src']`, gửi kèm `/api/session` (chỉ khi `v=1`) và thân `register`.
- [ ] T111 [US6] Tạo `server/api/gop-y.post.ts` theo contracts/api.md, kiểm từng trường theo data-model §8 (Feedback.diem, Feedback.thich, Feedback.sua, Feedback.lienhe, Feedback.src, Feedback.man, Feedback.lang, Feedback.track); thêm `uid` khi đã đăng nhập.
- [ ] T112 [P] [US6] `test/src.test.ts` (dùng `kvSetup()`): `srcOf` cho mã đúng, mã có khoảng trắng, mã 25 ký tự; `stat:src:ghe` tăng; góp ý sai từng trường → 400; lần 6 trong giờ → 429; tài khoản thực nghiệm → 403; tuổi `<13` → 403; hợp lệ → có dòng trong `gy:list`.
- [ ] T113 [US6] Tạo `app/components/FeedbackSheet.vue` (5 mức điểm, hai ô chữ, ô liên hệ tuỳ chọn, gửi kèm `src` từ `sessionStorage`, `man` = `innerWidth x innerHeight`); gắn nút "Góp ý" ở `app/pages/ho-so.vue` và `app/components/RightRail.vue`, ẩn khi `!features.gopy` hoặc tuổi `<13`.
- [ ] T114 [US6] Tạo `server/api/admin/lan-toa.get.ts` theo contracts/api.md; `server/utils/datasets.js` thêm bộ `gop-y`; `app/pages/admin/index.vue` thêm tab "Lan toả" vào `TABS` (`:27`): bảng nguồn, 200 góp ý mới nhất, số liệu phim và cài app, nút tải xlsx.
- [ ] T115 [US6] Bỏ (2026-12-20): người dùng không đăng bài lên nhóm Facebook nên không làm `docs/lan-toa/`. Mã nguồn `?src=` và form góp ý vẫn giữ để đo lượt từ trang Bộ Công an (mã `bca`).
- [ ] T116 [US6] Cổng + deploy `v1.6.0`; nhắn bật thêm `src,gopy`; mở `https://cybersafe.ai4education.tech/?src=thu` từ máy khác, trong 1 phút tab Lan toả có `thu = 1` (SC-010).

---

## Phase 8: User Story 4, tiếng Anh (P2, đợt 6, tag `v1.7.0`)

**Goal**: người nước ngoài chơi trọn bằng tiếng Anh; nhóm thực nghiệm không đổi.

**Independent Test**: quickstart §5.

### Đổi cách làm (2026-12-20, người dùng yêu cầu xong trong ngày)

Thay vì bọc `t()` từng component và ghép bản dịch theo `fp` (T117–T138), dùng bộ dịch trên DOM:
- `scripts/i18n.mjs` gom mọi chuỗi tiếng Việt (template, script, máy chủ, kho câu hỏi, phim, cụm `bodyRegions`), chuẩn hoá số thành `{#}` (`keyOf` ở `app/utils/i18n.ts`), máy dịch bằng Google Translate miễn phí (`server/utils/gtx.ts`), ghi `app/locales/en.json`. Chuỗi giao diện ngắn dịch tay ở `app/locales/en.tay.json` (đè lên máy dịch).
- `app/plugins/lang.client.ts`: khi `lang = en`, MutationObserver dịch nút chữ và `placeholder`, `aria-label`, `title`, `alt`; bỏ qua `[data-no-tr]` (tên người chơi, tin tự gõ); `[data-tr-all]` (khung điện thoại) dịch cả tin không dấu.
- Chuỗi động không có trong từ điển: `trAsync` gom lô gọi `/api/dich` (cờ `en`, chặn tài khoản thực nghiệm, `localLimit` 30/phút, đệm RAM 20 000 mục), đệm thêm ở `localStorage['tinhtao:mt']`.
- `speak()` tự dịch và đọc giọng `en-US`; Hỏi Ớt gửi `lang` để Gemini trả lời tiếng Anh.
- Nút chọn ngôn ngữ: `LangSwitch` cạnh nút KN (đầu trang và cột phải) và trên Landing; Landing mời "Switch to English" khi trình duyệt không phải tiếng Việt.
- Đợt sửa phim 2 (2026-12-20 chiều): lời đọc tiếp tục sau dừng/2×/đổi tốc độ, bỏ Ớt khỏi phim, bỏ filter để máy yếu đạt 60 fps, bố cục container query cho 320 px dọc và điện thoại ngang, bỏ mọi dấu "·" làm dấu ngăn trên web. Chi tiết ở HANDOVER.
- Còn lại: T141 duyệt bản dịch kho câu hỏi (máy dịch, chưa duyệt), T144 chơi thử trọn bằng tiếng Anh trên máy thật, T132–T134 (khuôn, ải trùm, giới thiệu) đang dịch bằng máy lúc chạy.

### Nền đa ngôn ngữ

- [ ] T117 [US4] Tạo `server/utils/lang.ts`: `langOf(event, ts)` (cookie `lang`, cờ `en`, đang thực nghiệm → `vi`) và `tr(event, s, p?)` dùng `fill` + `app/locales/en.json`.
- [ ] T118 [US4] Máy khách: `app/composables/useStore.ts` thêm `settings.lang` (data-model §3 Settings.lang); `useT` gọi `loadLang` khi khởi động và khi đổi; đổi ngôn ngữ thì đặt cookie `lang` (contracts/api.md, mục Chung) và gọi `/api/dem` `doi:en`/`doi:vi`; tạo `app/plugins/lang.client.ts` xử lý `?lang=en` rồi `router.replace` bỏ tham số (FR-040); `<html lang>` theo `lang`.
- [ ] T119 [US4] Tạo `scripts/i18n.mjs` theo contracts/cli.md: `parse` của `vue/compiler-sfc`, duyệt `descriptor.template.ast` (nút TEXT = 2, INTERPOLATION = 5, ATTRIBUTE = 6) và chuỗi trong `<script>`; nhận ra tiếng Việt bằng `/[ăâđêôơưàáảãạ…]/i` (đủ bảng nguyên âm có dấu); `--gop`, `--kiem`.

### Bọc chữ (mỗi task một nhóm file, làm song song được)

Mỗi task: chạy `node scripts/i18n.mjs` lọc theo file, bọc từng chuỗi bằng `t('…')`, chuỗi có số thì dùng tham số `{n}`; không đổi câu tiếng Việt. Xong: golden qua, `chup-man.mjs --chi <trang>` không lỗi mới.

- [ ] T120 [P] [US4] `app/pages/index.vue`, `app/pages/choi.vue`, `app/pages/giai-lao.vue`.
- [ ] T121 [P] [US4] `app/pages/chao.vue`, `app/pages/ho-so.vue`, `app/pages/xep-hang.vue`, `app/pages/hang-ngay.vue`, `app/pages/thu-thach.vue`.
- [ ] T122 [P] [US4] `app/pages/hoi.vue`, `app/pages/phim.vue`, `app/pages/chinh-sach.vue`, `app/pages/ve-cybersafe.vue`; `app/pages/gioi-thieu.vue` chọn `gioi-thieu.ts` hoặc `gioi-thieu.en.ts` theo `lang`.
- [ ] T123 [P] [US4] Mọi file trong `app/components/` trừ `Admin*.vue`.
- [ ] T124 [P] [US4] Chuỗi hiển thị lấy từ dữ liệu mã: `CHAPTERS`, `KID_CHAPTERS`, `K` (`app/utils/course.ts`), huy hiệu (`app/utils/badges.ts`), nhiệm vụ và thử thách (`app/utils/reward.ts`), `TACTIC_LABEL`, `cat`: giữ tiếng Việt trong mã, bọc `t()` ở chỗ hiển thị.
- [ ] T125 [US4] Máy chủ: mọi `createError({ message: '…' })` trong `server/api/**` (trừ `admin/`, `pretest/`) đổi thành `message: tr(event, '…')`.
- [ ] T126 [US4] `node scripts/i18n.mjs --gop` sinh khoá vào `app/locales/en.json`; `node scripts/i18n.mjs` không còn dòng nào ngoài danh sách bỏ qua.
- [ ] T127 [US4] `app/utils/course.ts` `formatMoney(n, lang = 'vi')`: `en` trả `n.toLocaleString('en-US') + ' VND'`; chỗ gọi trong khuôn tiếng Anh dùng `'en'`.

### Dịch kho

- [ ] T128 [US4] Tạo `app/utils/en.ts` theo data-model §6: `TRANSLATABLE` (bảng trường theo dạng ở research R8), `fpOf(item)` dùng `fnv`, `toMarked`, `fromMarked`, `overlay(item, en)` trả bản đã ghép hoặc `null` khi không dùng được (EnFile.ok, EnFile.fp, cụm hỏng).
- [ ] T129 [P] [US4] `test/en.test.ts`: `fpOf` ổn định và đổi khi sửa một chữ tiếng Việt; `toMarked`/`fromMarked` khứ hồi đúng với câu có dấu; `fromMarked` báo lỗi khi thiếu, thừa, lồng dấu; `overlay` trả `null` khi `ok: false` hoặc lệch `fp`; một mục hotspot tiếng Anh qua `prep` + `redact` + chấm trong `app/utils/grade.ts` cho kết quả đúng như bản Việt.
- [ ] T130 [US4] Tạo `scripts/dich.mjs` theo contracts/cli.md và research R8 (lô, `responseSchema`, ghi sau mỗi lô, nghỉ khi 429/503, xoay khoá, bộ `ui`).
- [ ] T131 [US4] Tạo `scripts/duyet.mjs` theo contracts/cli.md (chỉ nghe `127.0.0.1:4177`, tô cụm hai bên, phím tắt, ghi ngay).
- [ ] T132 [US4] Viết tay `app/utils/templates.en.js`: 46 khuôn cùng id và trường như `app/utils/templates.js`, `gen(R)` viết lại bằng tiếng Anh, cùng số `cue`, tiền dùng `formatMoney(n, 'en')`, tên theo `docs/_shared/thuat-ngu-en.md`. Ước 5 giờ.
- [ ] T133 [US4] Viết tay `app/utils/bosses.en.js`: cùng khoá, cùng số bước, cùng thứ tự lựa chọn như `app/utils/bosses.js`. Ước 1,5 giờ.
- [ ] T134 [US4] Viết `app/data/gioi-thieu.en.ts` cùng hình với `app/data/gioi-thieu.ts`. Ước 1 giờ.
- [ ] T135 [US4] `scripts/check-data.mjs`: kiểm bản dịch, khuôn đôi, tỉ lệ duyệt theo contracts/cli.md (bảng `check-data.mjs`).
- [ ] T136 [US4] `app/utils/lessons.ts`: `poolsFor(lang)` (nhớ kết quả); `vi` trả đúng các mảng hiện có, `en` = mục qua `overlay` (bỏ `null`) + khuôn `templates.en.js` + `bosses.en.js`; `buildLesson`, `buildKidLesson`, `challengeStream`, `tacticPicker`, `buildPractice` thêm tham số cuối `lang = 'vi'`. Golden qua (bài tiếng Việt giữ nguyên từng byte).
- [ ] T137 [US4] Máy chủ chơi: `server/api/run/index.post.ts` lấy `langOf`, lưu `run.lang` (data-model §3 RunRec.lang), truyền vào hàm sinh bài; `server/api/help/index.post.ts` trả lời theo `run.lang`. Kiểm: `test/en.test.ts` thêm: cookie `lang=en` + cờ bật → item tiếng Anh; tài khoản thực nghiệm + cookie `lang=en` → item tiếng Việt.
- [ ] T138 [US4] Hỏi Ớt và Hải tặc tiếng Anh theo research R14: `server/api/chat.post.ts` `SYSTEM_EN`; `server/utils/pirate.ts` `SYSTEM_EN` + tình huống mẫu tiếng Anh; `server/utils/pirate-guard.ts` `BANNED_EN`, `checkDiacritics` chỉ khi `vi`; `server/routes/h/[id].get.ts` hiện chữ theo `lang` đã lưu. Kiểm: `test/pirate.test.ts` thêm: tình huống tiếng Anh có từ cấm bị chặn, tình huống tiếng Anh sạch qua.
- [ ] T139 [US4] `app/pages/chao.vue`: bước đầu chọn "Tiếng Việt" / "English" (hai nút lớn, chỉ hiện khi `features.en`); chọn English thì `profile.consent = false`, `profile.asked = true`, không hiện câu hỏi đồng ý (FR-044). `app/pages/ho-so.vue`: ô đổi ngôn ngữ.

### Chạy dịch và duyệt

- [ ] T140 [US4] Chạy `dich.mjs` theo thứ tự ở `docs/san-xuat/03-dich/CONTEXT.md`, mỗi bộ thử `--toi-da 10` rồi chạy hết; mục hỏng dấu trong `.cache/dich-hong-<bộ>.json` chạy lại bằng `--lai`. Khối lượng ~190 lần gọi, gói free nên tính 1–2 ngày.
- [ ] T141 [US4] Duyệt hết bằng `duyet.mjs`. Ước lượng: kho ~950 mục (cases 790, questions 39, scenarios 8, nhi ≥ 96, 10 phim) × ~1 phút ≈ 16 giờ; giao diện ~700 chuỗi × ~15 giây ≈ 3 giờ; cộng ~7,5 giờ viết khuôn, ải trùm, giới thiệu ở T132–T134, tổng ~26 giờ. Chia 2 giờ/ngày thì ~13 ngày. Xong khi `npm run check` in 100% mọi bộ (SC-005).
- [ ] T142 [US4] `node scripts/chup-man.mjs --lang en` và `--lang en --tuoi '<13'`: mọi dòng `viet` rỗng (SC-005); sửa chỗ lọt rồi chụp lại.
- [ ] T143 [US4] `node scripts/i18n.mjs --kiem` thoát 0; tài khoản thực nghiệm đặt cookie `lang=en` vẫn thấy tiếng Việt ở mọi trang và mọi bài.
- [ ] T144 [US4] Chơi thử bằng tiếng Anh từ đầu: màn chào, 2 bài chương 1, một ải trùm, một phim, Hỏi Ớt, Hải tặc (`PIRATE_FORCE=1`); ghi lỗi gặp vào `kiem-thiet-bi.md`.
- [ ] T145 [US4] `chup-man.mjs bo-anh` thêm ảnh tiếng Anh; cập nhật `docs/gioi-thieu-bca/en.md`.
- [ ] T146 [US4] Cổng (thêm `node scripts/i18n.mjs --kiem`) + deploy `v1.7.0`; so tiến độ; nhắn bật thêm `en`; ghi HANDOVER.

---

## Phase 9: Polish và việc xuyên suốt

- [ ] T147 Sau mỗi tag: cập nhật `HANDOVER.md` ngắn (đợt nào xong, cờ đang bật, việc tiếp là task nào), trỏ về file này.
- [ ] T148 Sau mỗi tag: `graphify update .`; `python3 -I _tools/links.py`.
- [ ] T149 Hai tuần sau khi bật `phim`: đọc `stat:phim`, tính `xong / mo` từng phim (SC-003 ≥ 60%); phim nào dưới mức ghi vào HANDOVER để sửa kịch bản.
- [ ] T150 Sau 11/01/2027: chạy truy vấn quickstart §7 cho mọi uid thực nghiệm (SC-006 = 0 dòng); ghi kết quả vào `docs/mo-phong/kiem-tach-thuc-nghiem.md`.
- [ ] T151 Mỗi đầu tháng: đọc `stat:cai` `<tháng>:da-cai`; hai tháng liền ≥ 300 thì báo người dùng xét làm app Android (FR-014, cần duyệt chi phí); ghi số từng tháng vào `HANDOVER.md`.
- [ ] T152 Chạy `/speckit-converge` tới khi báo `Converged`; task nó thêm nằm cuối `specs/005-gop-y-a05/tasks.md`.

---

## Bảng phim

Dùng cho T007, T058–T063, T102–T105. Nguồn "KQ" là bản tổng hợp tình huống đã chỉnh theo góp ý.

| Phim | Chương | Nhân vật (`cast.who`, tên) | Cảnh | Điện thoại | Tình huống | Mẹo dùng cho `nho` |
|---|---|---|---|---|---|---|
| c1 | Ở nhà | `ba`, Bà Hoa | `house` | `call`, video, "Cán bộ điều tra" | KQ 1.1: giả công an gọi video báo liên quan vụ án, đòi chuyển tiền vào "tài khoản tạm giữ", dặn không kể ai | tips 0 và 2 của chương 1 |
| c2 | Ngân hàng | `nguoi-lon`, Anh Tuấn | `bank` | `msg`, SMS, tên ngân hàng giả | KQ 2.1 + 9.1: tin báo tài khoản bị khoá, link cập nhật, rồi gọi xin mã OTP | tip 0 chương 2 |
| c3 | Mua sắm | `teen`, Lan | `cart` | `msg`, SMS, đơn vị giao hàng giả | KQ 5.1: báo đơn hàng bị giữ, trả phí qua link lạ | tip 0 chương 3 |
| c4 | Gia đình | `nguoi-lon`, Chị Mai | `family` | `call`, video mờ, "Con trai" | KQ 7.1: video ngắn, mờ, báo mạng yếu, xin chuyển tiền gấp | tip 0 và 1 chương 4 |
| c5 | Mạng xã hội | `teen`, Minh | `chat` | `msg`, tin nhắn mạng xã hội, "bạn cùng lớp" | KQ 6.1 + 9.1: nick bạn nhờ đọc mã đăng nhập vừa gửi về máy | tip 0 chương 5 |
| c6 | Kiếm tiền | `teen`, Hùng | `briefcase` | `msg`, nhóm chat "tuyển cộng tác viên" | KQ 3.1: việc like video, trả thưởng nhỏ đầu, rồi bắt nạp tiền để rút | tip 0 và 1 chương 6 |
| c7 | Game và quà ảo | `be`, Bin | `gamepad` | `msg`, tin trong game, "Admin game" | KQ 10.3: tặng kim cương, đăng nhập qua link để nhận | mẹo 1 chương 7 |
| c8 | Bạn trên mạng | `be`, Na | `backpack` | `msg`, tin nhắn, nick "bạn thân" | KQ 6.1 + 6.2: nick bạn bị chiếm nhờ bình chọn, đòi mật khẩu | mẹo 1 chương 8 |
| c9 | Link và ứng dụng lạ | `be`, Bin | `tablet` | `msg`, tin nhắn, "Game miễn phí" | KQ 9.5: link tải game miễn phí, cài vào xin quyền lạ | mẹo 1 chương 9 |
| c10 | Điện thoại của bố mẹ | `be`, Na | `house` | `call`, "Người lạ" | KQ 10.3 + 9.1: nhờ đọc mã vừa gửi về điện thoại mẹ để "nhận quà" | mẹo 1 chương 10 |

Câu chữ phim theo constitution III: không tên tổ chức, thương hiệu, người thật; không số điện thoại, số tài khoản, link chạy được (tên miền giả dạng `*.top`, `*-vn.xyz` như kho hiện có).

## Mẹo Thiếu nhi

Dùng cho T083 (`KID_CHAPTERS[i].tips`, mỗi mẹo ≤ 14 chữ).

| Chương | Mẹo 1 | Mẹo 2 | Mẹo 3 |
|---|---|---|---|
| 7 | Kim cương miễn phí qua link lạ là bẫy. | Admin game không bao giờ hỏi mật khẩu. | Chỉ nạp thẻ trong game, không qua người lạ. |
| 8 | Nick bạn nhắn lạ thì gọi hỏi bạn trước. | Không ai cần mật khẩu của em để khôi phục nick. | Chuyện nhà mình không kể cho người trên mạng. |
| 9 | Chỉ tải game từ CH Play hoặc App Store. | Link bình chọn bắt đăng nhập là bẫy lấy nick. | Hỏi bố mẹ trước khi cài bất cứ thứ gì. |
| 10 | Mã gửi về máy bố mẹ là bí mật của bố mẹ. | Người lạ nhờ đọc mã thì từ chối và kể bố mẹ. | Không quét mã QR giúp người khác. |

---

## Dependencies & Execution Order

### Phụ thuộc giữa phase

- Phase 1 → Phase 2 → mọi phase sau.
- Phase 2 phải xong T012 (test vàng) trước khi đụng `app/utils/course.ts`, `app/utils/lessons.ts`.
- US1 (Phase 3) không phụ thuộc story khác.
- US2 (Phase 4) cần T028 (`data-region` trong `PhoneScene`) của US1; còn lại độc lập.
- US5 (Phase 5) độc lập; T081 phải xong trước T116 (đăng bài).
- US3 (Phase 6) cần lõi phim (T043–T057) cho 4 phim Thiếu nhi T102–T105; phần còn lại của US3 làm được không cần phim.
- US6 (Phase 7) độc lập về mã; đăng bài cần T081.
- US4 (Phase 8) cần mọi trang đã có (phim, Thiếu nhi, chính sách, góp ý) để bọc chữ một lần; T136 cần T128.

### Trong một phase

- Test viết cùng lúc hoặc trước mã nó kiểm (T044 trước T046, T086 trước T087).
- Hàm thuần (`app/utils/*`) → API (`server/api/*`) → giao diện (`app/pages`, `app/components`) → nội dung (`app/data`) → kiểm → tag.

### Song song

- Phase 1: T003–T009 cùng lúc.
- US2: T043 + T044 song song với T038–T042 (nhân vật); T058–T063 sáu phim cùng lúc khi T043 và T057 xong.
- US3: T097–T100 bốn chương cùng lúc sau T096; T102–T105 bốn phim cùng lúc.
- US4: T120–T124 cùng lúc; T132–T134 cùng lúc với T130–T131.

## Parallel Example: User Story 2

```text
Nhóm A (người dựng hoạt ảnh): T037 → T038 → T039 → T040 → T042
Nhóm B (người viết mã):       T043 + T044 → T045 → T046 → T047 → T048 → T049 → T050 → T051
Nhóm C (người viết nội dung): T058, T059, T060, T061, T062, T063 (mỗi người một phim, sau T057)
```

## Implementation Strategy

### MVP

Phase 1 + Phase 2 + Phase 3 (US1). Dừng, deploy `v1.2.0`, bật `cai`, xem `stat:cai` và phản hồi về cỡ màn.

### Giao dần

Mỗi đợt một tag, mỗi tag qua Cổng và so tiến độ. Cờ bật sau khi tag chạy ổn ít nhất một ngày. Có lỗi thì tắt cờ (không cần build lại), sửa, gắn tag mới.

### Trong Pha 2 thực nghiệm (23/12/2026 → 11/01/2027)

Mọi tag đều an toàn với nhóm thực nghiệm nhờ `featuresFor` và test vàng. Tuần Post-test (06–11/01/2027) chỉ gắn tag sửa lỗi chặn. Đo tải thật (T077) làm sau 23 giờ hoặc sau 11/01/2027.
