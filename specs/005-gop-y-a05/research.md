# Research: Làm theo góp ý của A05

Mỗi mục: quyết định, lý do, cách khác đã cân nhắc. Số liệu đo trên mã ngày 2026-12-20.

## R1. Cờ tính năng do máy chủ quyết

**Decision**: `runtimeConfig.features` (biến `NUXT_FEATURES`, danh sách cách nhau dấu phẩy, mặc định `''`). Sáu cờ: `cai`, `phim`, `nhi`, `src`, `gopy`, `en`. Hàm `featuresFor(ts)` trong `server/utils/features.ts` trả về `{ cai, phim, nhi, src, gopy, en }`, mỗi cờ = có trong biến **và** `!inExperiment(ts)`. `/api/session` trả kèm `features` (cả khách). Ba công tắc riêng không phụ thuộc thực nghiệm: `NUXT_AI_OFF`, `NUXT_SIGNUP_CLOSED`, `NUXT_BENCH_TOKEN`.

**Rationale**: `inExperiment` đã là điểm quyết duy nhất cho lộ trình 6 nút (`users.ts:57`, `run/index.post.ts:17`) và chặn Hải tặc (`pirate.post.ts:10`). Biến môi trường đổi được mà không build lại (FR-002); mặc định rỗng nên deploy mã xong vẫn tắt hết, bật dần từng cờ.

**Alternatives**: cờ trong Redis sửa từ admin (đổi tức thì nhưng thêm API, thêm chỗ sai); cờ build-time (vi phạm FR-002).

## R2. Test vàng chặn hồi quy bài học

**Decision**: trước khi sửa `course.ts`/`lessons.ts`, chạy `GHI=1 node --test test/golden.test.ts` một lần để ghi `test/golden/lessons-vi.json`: với mỗi `cv ∈ {1,2}`, chương 1–6, mọi nút, tuổi `[undefined,'<13','13-17','18-59','60+']`, 3 seed, ghi băm FNV-1a của `JSON.stringify(buildLesson(...))`; thêm 200 câu đầu của `challengeStream` và `tacticPicker` cho từng tuổi. `test/golden.test.ts` so lại; khác một mục là trượt.

**Rationale**: be-delusional "khẳng định cho mọi trường hợp, không thử vài mẫu": chứng minh lộ trình chính và nhóm thực nghiệm nhận đúng bài cũ sau mọi đợt (SC-007, constitution IV). Hàm `rng(seed)` tất định nên băm được.

**Alternatives**: so tay vài bài (bỏ sót); snapshot đầy đủ (file vài MB, diff khó đọc).

## R3. Công cụ chụp nhiều cỡ màn

**Decision**: Playwright (thư viện, không dùng test runner), cài riêng: `npm i --prefix .tools playwright@1` rồi `npx --prefix .tools playwright install webkit chromium`. `scripts/chup-man.mjs` nạp bằng `createRequire(new URL('../.tools/package.json', import.meta.url))('playwright')`; thiếu thì in đúng hai lệnh trên rồi thoát mã 2. WebKit thay cho Safari iPhone, Chromium thay cho Chrome Android, `isMobile`/`hasTouch` bật với cỡ ≤ 932 px. mcp-safari dùng để soát bằng mắt trên Safari thật (constitution VI).

Mười cỡ màn: `320x568, 360x800, 390x844, 430x932, 844x390, 768x1024, 1024x768, 1280x800, 1440x900, 1920x1080`.

Kiểm tự động mỗi trang (chạy trong `page.evaluate`): (1) `scrollWidth > innerWidth + 1` là tràn ngang, kèm 5 phần tử có mép phải vượt màn (đường dẫn CSS ngắn); (2) nút, link, `[role=button]` đang hiện mà cạnh nhỏ < 44 px; (3) phần tử chữ có `overflow: hidden|clip`, không `text-overflow: ellipsis`, mà `scrollWidth > clientWidth + 1` hoặc `scrollHeight > clientHeight + 1` là cắt chữ; (4) nút nằm ngoài khung nhìn sau khi cuộn hết trang; (5) lỗi console. Ảnh và `bao-cao.json` ghi vào `.cache/man-hinh/<thời điểm>/`, thêm `tong.html` (lưới ảnh nhỏ) và `tong.png` chụp từ chính trang đó.

**Rationale**: Playwright ghi rõ từ v1.38 cài gói `playwright` không tự tải trình duyệt, phải `npx playwright install` (context7, playwright.dev). Đặt ngoài `package.json` để Docker `npm ci` không đổi. Dự án đã từng dùng Playwright WebKit (HANDOVER 2026-12-11) nhưng script nằm ở scratchpad nên mất; lần này lưu vào repo.

**Alternatives**: mcp-safari (không chạy được không người, không thu xuống 320 px); `devDependencies` (Docker build nặng thêm).

## R4. Sửa giao diện nhiều cỡ màn

**Decision**: sửa theo báo cáo của R3, mỗi lỗi một chỗ, dùng các mẫu cố định trong `docs/_shared/giao-dien.md`:

| Lỗi | Sửa |
|---|---|
| Tràn ngang do chữ dài (link, số tài khoản) | `overflow-wrap: anywhere` trên khối chữ đó |
| Tràn do con flex/grid | `min-width: 0` trên con; grid dùng `minmax(0, 1fr)` |
| Ảnh, canvas rộng hơn khung | `max-width: 100%; height: auto` |
| Nút < 44 px | `min-height: 44px; min-width: 44px` (giữ hình, nới vùng chạm bằng padding) |
| Điện thoại ngang thấp | khối `@media (orientation: landscape) and (max-height: 430px)`: cảnh và câu chia hai cột, thanh đáy thấp lại |
| Máy tính bảng 768–1024 | cột giữa `max-width: 640px` căn giữa, `RightRail` ẩn dưới 1100 px như hiện nay |
| Màn 1920 | khung ngoài `max-width: 1280px`, `--k` không vượt 1.14 |

Không đổi `--ku`/`--k` (cỡ chữ người dùng chọn). Không viết lại bố cục.

**Rationale**: hiện có 25 điều kiện `@media` rải rác (380 → 1280 px), đã ổn ở 390 px và ≥ 1280 × 760; phần thiếu là máy tính bảng, ngang, 320 px, 1920 px. Sửa theo đo, không đoán.

## R5. Trình phát phim bài học

**Decision**: phim là kịch bản JSON phát trong trình duyệt, không phải video. Kiến trúc:

- `app/utils/film.ts` (hàm thuần, có test): `beatDur(beat, speechMs)`, `timeline(film, speech)` → `[{start, end}]`, `beatAt(tl, t)`, `pctOf(tl, t)`.
- `app/composables/useFilm.ts`: trạng thái `idle | playing | paused | waiting | ended`, đồng hồ bằng `requestAnimationFrame` cộng dồn (dừng được), nhịp đánh dấu `stop: true` thì chuyển `waiting` cho tới khi chạm; tua theo nhịp (trước, sau, chạm vạch nhịp trên thanh), không tua giữa nhịp.
- `FilmPlayer.vue`: các lớp xếp chồng theo `COMMIT-SHEET.md`; chuyển cảnh, camera, dấu hiệu sáng lên bằng `element.animate()` (Web Animations API) với các đường cong trong `docs/_shared/hoat-anh.md`.
- Giọng đọc: `useSound().speak` sửa thành trả về Promise xong khi đọc hết (sự kiện `end`), nhận `lang`. Nhịp kéo dài tới `max(dur, đọc xong + 400 ms)`. Phim chỉ bắt đầu sau một cú chạm (nút Bắt đầu bài) nên được phát tiếng.
- Giảm chuyển động (`useMedia('(prefers-reduced-motion: reduce)')`) hoặc Rive lỗi: mỗi nhịp hiện khung tĩnh (SVG của nhân vật, điện thoại đã có chữ, dấu hiệu đã sáng), tự sang nhịp sau sau `max(3500, số chữ × 380) ms`.
- Mất mạng: kịch bản lưu `localStorage['phim:<id>:<lang>:<v>']` lần đầu xem; `.riv` đã được service worker đệm (thêm `nguoi/` vào `STATIC`).

**Rationale**: dùng lại đúng màn hình giả người chơi sắp gặp trong bài (`PhoneScene`, `CallScreen`), nhân vật Rive đang có, nên phim và bài tập cùng một thế giới. Mỗi phim chỉ thêm kịch bản ~5 KB và một nhân vật ~20 KB (SC-002 ≤ 300 KB). Dịch được bằng cùng đường dịch kho (R8). Web Animations API đủ cho dòng thời gian tuần tự, không cần thư viện.

**Alternatives**: video MP4 (nặng, không dịch được, không chạm dừng được, mỗi ngôn ngữ render lại); Remotion (render video, cùng nhược điểm, giấy phép phải xét); Lottie (thêm runtime, phải vẽ bằng After Effects); GSAP (awwwards-auteur-director khuyên dùng cho cuộn trang; phim không có cuộn, constitution I cấm thêm thư viện khi API trình duyệt làm được).

## R6. Nhân vật người và chất lượng hoạt ảnh

**Decision**: một bộ dựng tham số `scripts/make-nguoi-riv.mjs` (dùng `kit()` của `rive-kit.mjs`) sinh 4 nhân vật: `be` (trẻ 10 tuổi), `teen` (học sinh), `nguoi-lon`, `ba` (người cao tuổi) → `public/nguoi/<tên>.riv|svg`. Rig theo skill `2d-character-rig-animation`:

- Hợp đồng rig: artboard 240 × 300, gốc toạ độ ở giữa bàn chân, các nút cha theo thứ tự `root → hips → torso → (head → face{eyes, brows, mouth}) , (armL → handL), (armR → handR → phone)`; pivot ở khớp; phần cứng ghép (rigid cutout), miệng và lông mày dùng phần thay thế (bật tắt bằng opacity).
- Thư viện tư thế (state machine `Nguoi`, input số `pose`): 0 `idle` (thở 4 s), 1 `phone` (cúi nhìn điện thoại), 2 `surprised`, 3 `worried`, 4 `think`, 5 `relieved`, 6 `no` (lắc đầu), 7 `point`. Lớp `blink` riêng (chớp 6 khung mỗi 4–6 s), lớp `talk` (input số `talk` 0/1, miệng 3 hình luân phiên 5 khung).
- `scripts/riv.mjs` thêm bộ nội suy: `out (0.22,1,0.36,1)`, `in (0.55,0,1,0.45)`, `inOut (0.65,0,0.35,1)`, `sine (0.37,0,0.63,1)`, `anticip (0.36,0,0.66,-0.56)`; giữ `ease`, `spring` như cũ và chỉ ghi bộ mới khi có hoạt ảnh dùng, nên `vet.riv`, `pirate.riv`, `scenes/*` sinh lại giống từng byte.
- Quy tắc nhịp (rút từ skill `2d-character-rig-animation` và `motion-design`, ghi ở `docs/_shared/hoat-anh.md`): mỗi đổi tư thế có chuẩn bị 6–10 khung (60 fps) theo `anticip`, động tác chính 12–24 khung `out`, lắng 8–16 khung; bộ phận phụ (tay, tóc, điện thoại) trễ 2–4 khung (overlap); co giãn ≤ 6% và giữ thể tích (`sx × sy ≈ 1`); không chuyển động thẳng đều cho vị trí; giữ tư thế ≥ 24 khung trước khi đổi; ba lớp chuyển động (chính, phụ, nền); không quá 3 lần nhấp nháy/giây (WCAG 2.3.1).
- Kiểm: trang dev `/xem-hoat-anh?f=nguoi/be` hiện từng tư thế; `node scripts/chup-man.mjs hoat-anh` chụp mỗi tư thế 6 khung ra tờ ghép; soát theo 10 mục "Rig QA" của skill (khớp gập quá, tay rời, mặt không đọc được cảm xúc).

**Rationale**: người dùng yêu cầu giữ cách dựng hiện tại và nâng lên mức animator chuyên nghiệp; hai skill đã cài đúng việc này. Rig tham số cho 4 nhân vật một bộ mã, đồng bộ phong cách với Ớt và 24 cảnh (màu chuyển, viền sáng, bóng hai lớp).

**Alternatives**: ảnh `nguoi-trong.png` tĩnh (không diễn được); vẽ tay trong Rive editor (người dùng muốn dựng bằng script; file nhị phân khó soát diff).

## R7. Đa ngôn ngữ cho giao diện

**Decision**: kiểu gettext. Chuỗi tiếng Việt là khoá: `t('Bắt đầu')`. `app/locales/en.json` là bảng `"tiếng Việt": "English"`. `useT()` trả `{ t, lang }`; `t` đọc một `ref` phiên bản để Vue vẽ lại khi đổi ngôn ngữ; thiếu bản dịch thì trả nguyên tiếng Việt; tham số dạng `{ten}`. `en.json` tải bằng `import()` chỉ khi chọn English. Ngôn ngữ lưu ở `settings.lang` và cookie `lang` (máy chủ đọc). Máy chủ: `tr(event, s)` dùng cùng `en.json`. Chuỗi nằm trong dữ liệu mã (`CHAPTERS`, tên huy hiệu, nhiệm vụ, `cat`) giữ tiếng Việt trong mã và bọc `t()` lúc hiển thị.

Công cụ `scripts/i18n.mjs`: đọc `.vue` bằng `parse` của `vue/compiler-sfc`, duyệt `descriptor.template.ast` (nút TEXT = 2, ATTRIBUTE = 6, INTERPOLATION = 5) và phần script; báo mọi chuỗi có chữ tiếng Việt chưa nằm trong `t(`; gom mọi khoá `t('…')` + chuỗi của `CHAPTERS`, huy hiệu, nhiệm vụ, `cat` vào `en.json` (giá trị rỗng = chưa dịch). Bỏ qua: `pages/admin/`, `pages/pre-test.vue`, `AdminGlossary.vue`, `AdminChart.vue`, `app/data/pretest*`.

**Rationale**: ít đổi mã nhất (chỉ bọc chuỗi, không đặt tên khoá), thiếu dịch vẫn hiện được, người duyệt đọc thẳng hai cột. Ước tính ~633 chuỗi trong trang người chơi + 49 thông báo máy chủ.

**Alternatives**: `@nuxtjs/i18n` (thêm thư viện, route `/en/...` không cần cho SPA, constitution I); khoá đặt tên (`home.start`) phải nghĩ tên cho 700 chuỗi.

## R8. Dịch kho câu hỏi

**Decision**: file phủ theo id, mỗi bộ một file `app/data/en/<bộ>.json`:

```json
{ "kb-1068448": { "fp": "1x9k2q", "ok": false, "by": "", "at": "", "v": { "sender": "…", "message": "…", "cues": [{ "start": 21, "end": 35, "why": "…" }], "feedback": "…" } } }
```

- `fp` = FNV-1a 32 bit (cơ số 36) của bản tiếng Việt chuẩn hoá (các trường dịch được, R8 bảng dưới). Sửa câu tiếng Việt thì `fp` lệch: `npm run check` báo, lúc chạy bỏ qua mục đó (FR-042).
- Cụm dấu hiệu: trước khi gửi đi dịch, `message` được chèn dấu `⟦c0⟧…⟦/c0⟧`, `⟦d0⟧…⟦/d0⟧`; bản dịch trả về có dấu, `en.ts` tính lại `start/end`. Thiếu hay thừa dấu thì mục đó hỏng, phải dịch lại.
- `scripts/dich.mjs --bo cases`: chọn mục chưa có hoặc lệch `fp`, gửi lô 5 mục tới Gemini REST `generateContent` với `responseMimeType: application/json` + `responseSchema`, `systemInstruction` chứa `docs/_shared/thuat-ngu-en.md`; ghi file sau mỗi lô (`ok: false`); gặp 429/503 thì nghỉ theo `Retry-After` (mặc định 60 s) rồi đi tiếp; khoá lấy từ `NUXT_GEMINI_API_KEY` trong `.env` (hai khoá, xoay vòng). Mô hình mặc định `NUXT_GEMINI_MODEL`, đổi bằng `--model`.
- `scripts/duyet.mjs`: máy chủ `node:http` ở `http://localhost:4177`, hai cột Việt/Anh, tô màu cụm dấu hiệu cả hai bên, sửa trực tiếp, phím `A` duyệt (ghi `ok: true`, `by`, `at`), `J/K` qua lại, lọc "chưa duyệt / lệch fp / hỏng dấu".

| Dạng | Trường dịch | Giữ nguyên |
|---|---|---|
| choice | `prompt`, `options[]`, `feedback`, `scene.say`, `scene.ask`, `scene.ctx` | `answer`, tên người trong `scene.sender` |
| order | `prompt`, `steps[]`, `feedback` | `answer` |
| hotspot / inbox | `message` (+ cụm), `cues[].why`, `decoys[].why`, `feedback`, `senderWhy`, `ctx`, `sender` nếu là tên mô tả | `channel`, `scam` |
| branch | `intro`, `feedback`, `steps[].say`, `steps[].choices[].t/.fb/.say` | `good`, `to`, `loss`, `caller.name` |
| phim | `beats[].say`, `beats[].phone.say`, `beats[].marks[].why`, `nho` | thời lượng, tư thế |

Khối lượng: cases 790, questions 39, scenarios 8, nhi ≥ 96, phim 10. Lô 5 mục → ~190 lần gọi. Duyệt ước 1 phút/mục, khoảng 15 giờ người duyệt; chia 30 mục/ngày nếu làm song song việc khác.

**Rationale**: người dùng chọn dịch hết kho; dịch máy có kiểm cấu trúc + người duyệt là cách 0 đồng mà vẫn đúng. Chấm "Soi màn hình" dựa trên vị trí ký tự (`grade.ts`), nên phải dịch theo dấu thay vì đoán vị trí.

**Alternatives**: dịch lúc chạy (tốn hạn mức, không duyệt được, vi phạm FR-042); bảng tính (khó tô cụm dấu hiệu).

## R9. Nội dung viết bằng mã: file đôi

**Decision**: `app/utils/templates.en.js` xuất `MSG`, `CALL` cùng id, cùng `cat`, `scam`, `w`, `diff`, `aud`, `chap`; `gen(R)` viết lại bằng tiếng Anh, cùng số cụm `cue` trong `parts`. `app/utils/bosses.en.js` xuất `BOSSES` cùng khoá, cùng số bước, cùng thứ tự lựa chọn. `app/data/gioi-thieu.en.ts` cùng hình dạng với `gioi-thieu.ts`. `npm run check` kiểm: cùng tập id; với 30 seed, mỗi khuôn sinh ra cùng tập khoá và cùng số cụm; đầu ra tiếng Anh không có chữ có dấu ngoài danh sách tên riêng cho phép.

## R10. Lộ trình Thiếu nhi

**Decision**: lộ trình là "track", suy ra từ tuổi: `trackOf(age, exp, on) = on && !exp && age === '<13' ? 'nhi' : 'chinh'`. Chương Thiếu nhi đánh số 7–10, mã bài `7-0` … `10-7`, nên tiến độ hai lộ trình nằm chung `done` mà không đụng nhau (FR-035), KN/huy hiệu/chuỗi ngày dùng chung.

| Chương | Tên | Phụ đề | Nguồn (bản tổng hợp tình huống đã chỉnh theo góp ý) |
|---|---|---|---|
| 7 | Game và quà ảo | Kim cương miễn phí, admin giả, nạp thẻ rẻ | 10.3; 3.1 (bản cho trẻ: làm nhiệm vụ nhận vật phẩm); dòng Nhóm 3 [B16] "nhắm cả trẻ em dịp hè" |
| 8 | Bạn trên mạng | Nick bạn bị chiếm, nhờ khôi phục, hỏi chuyện nhà | 6.1, 6.2, 6.3 |
| 9 | Link và ứng dụng lạ | Game miễn phí, app chỉnh ảnh, link bình chọn | 9.5, 6.1 |
| 10 | Điện thoại của bố mẹ | Mã OTP, quét mã, "xác nhận giúp" | 10.3, 9.1–9.4 |

Khung 8 nút `['bai','bai','bai','ruong','bai','bai','bai','bai']`; dạng câu: nút 0, 4 `inbox`; 1, 5 `hotspot`; 2, 6, 7 `mixed` (branch, choice, order). Nút cuối là "Thử thách cuối chương": kiểu `bai`, 8 câu, không có ải trùm cuộc gọi.

Kho riêng `KID_BANK` = `app/data/nhi/c7.json` … `c10.json` + các mục trong `nhi-dung-lai.json` (id câu có sẵn, gán sang chương Thiếu nhi). `buildKidLesson()` là hàm riêng, chỉ đọc `KID_BANK`, nên bài lộ trình chính không đổi (R2). Không Hải tặc, không khuôn tin nhắn người lớn. Mặc định khi chọn "<13": `settings.speak = true`, `settings.size = 'lg'`.

Câu có sẵn dùng lại được (đã soát nhãn): 6 câu `audience: "TE"` trong `questions.json`, 3 câu `cat: "Tài khoản, vật phẩm game"` trong `cases.json`; người viết nội dung bổ sung danh sách theo `docs/san-xuat/02-thieu-nhi/CONTEXT.md`.

Bỏ khỏi Thiếu nhi theo constitution III: 1.2 (bắt cóc online), 8.3 (xin ảnh riêng tư rồi đe doạ).

**Rationale**: thêm `cv: 3` sẽ hỏng: `ensureCourse(p, 2)` gặp `cv !== 2` sẽ gọi `migrateCourse`, ánh xạ nút theo bảng 6 → 12 và xoá tiến độ Thiếu nhi khi trẻ đổi tuổi. Đánh số chương riêng tránh hẳn việc chuyển dữ liệu. Mã tuổi trong dữ liệu nghiên cứu không đổi (FR-034).

## R11. Cài app, mất mạng, trình duyệt trong Facebook/Zalo

**Decision**: `pwa.client.ts` giữ sự kiện `beforeinstallprompt` vào `useState('cai')` và nghe `appinstalled`. `InstallPrompt.vue` hiện ở trang chủ khi: cờ `cai`, màn cảm ứng (`pointer: coarse`), chưa cài (`display-mode: standalone` sai và `navigator.standalone` sai), đã xong ≥ 1 bài, lần mời trước cách ≥ 14 ngày (`localStorage['cai:hoi']`). Ba nhánh: Android/Chrome có sự kiện → nút Cài gọi `prompt()`; iPhone → hai bước hình (nút Chia sẻ, Thêm vào MH chính) vẽ SVG; trình duyệt trong app (`/FBAN|FBAV|FB_IAB|Instagram|Zalo/` trong user agent) → "Mở bằng trình duyệt để cài" + nút chép link. Đếm `stat:cai` (hỏi, đồng ý, từ chối, đã cài).

Mất mạng: `useAccount.init()` phân biệt lỗi mạng với "chưa đăng nhập": lỗi mạng thì giữ trạng thái đã lưu, đặt `offline = true`; `OfflineBar.vue` hiện trên trang chủ; bắt đầu bài khi mất mạng báo "Cần mạng để vào bài" thay vì treo. `sw.js` đã có đệm trang `/` khi mất mạng; thêm `nguoi/` vào đệm tĩnh, đổi tên đệm `cybersafe-v3`.

Chợ ứng dụng: chỉ khi `stat:cai` "đã cài" ≥ 300/tháng hai tháng liền thì làm Android bằng Trusted Web Activity (bọc chính web), phí Google Play một lần; cần người dùng duyệt chi. iOS bỏ (phí năm).

## R12. Mã nguồn truy cập và góp ý

**Decision**: link dạng `https://cybersafe.ai4education.tech/?src=fb-ten-nhom`. `useAccount.init()` đọc `route.query.src` lần đầu mỗi tab, lưu `sessionStorage['src']`, gửi kèm `/api/session?v=1&src=…`; máy chủ kiểm `/^[a-z0-9-]{1,24}$/`, sai thì ghi `khac`, rồi `HINCRBY stat:src:ghe <mã> 1`. Đăng ký gửi `src` → `HINCRBY stat:src:tk`. Góp ý `POST /api/gop-y` → `RPUSH gy:list` + `LTRIM gy:list -5000 -1` + `HINCRBY stat:src:gy`. Giới hạn: `localLimit` 5 lần/giờ/IP, `rateLimit` `gopy-all` 500/ngày. Không nhận góp ý từ tài khoản đang thực nghiệm (FR-001) và người "<13" (FR-003, form không hiện).

**Rationale**: dùng lại cách đếm lượt ghé đã có (`stats.ts`, mỗi tab một lần), HASH một khoá cho mỗi loại số đếm nên admin đọc một lệnh.

## R13. Sẵn sàng khi Bộ Công an giới thiệu

**Decision**:
- Trang `/chinh-sach`, nội dung lấy từ đúng những gì mã đang thu: tên đăng nhập, mật khẩu băm, tiến độ, nhóm tuổi, cài đặt; nhật ký câu trả lời chỉ khi đồng ý và từ 13 tuổi (`events.post.ts` từ chối "<13"); câu hỏi gửi Hỏi Ớt và tình huống Hải tặc đi qua Gemini của Google, không kèm danh tính; IP chỉ dùng để giới hạn tần suất (khoá `rl:` có hạn). Thời gian giữ đề xuất: tài khoản tới khi xin xoá; nhật ký nghiên cứu tới 31/12/2027 rồi xoá định danh. **Thầy hướng dẫn duyệt câu chữ thời hạn trước khi bật** (task riêng).
- Xin xoá: email liên hệ ở trang chính sách → admin bấm "Xoá tài khoản" ở tab Người chơi → `POST /api/admin/xoa-tai-khoan`: xoá `users:<uid>`, `prefs:<uid>`, `uname:<khoá>`, `pt:*:<uid>`, `pt-start:*:<uid>`, `pt-old:*:<uid>`, `pirate:<uid>`; `SREM stat:players`; `HDEL lb:names`; `ZREM` khỏi `lb:<ngày>` 60 ngày gần nhất; `SADD xoa:uid` để `readEvents()` lọc dòng nhật ký cũ.
- `NUXT_AI_OFF=1`: Hỏi Ớt trả 503 "Ớt đang nghỉ, mai hỏi tiếp nhé", Hải tặc không xuất hiện. Đã có trần ngày `chat-all` 1000, `pirate-all` 500.
- `NUXT_SIGNUP_CLOSED=1`: đăng ký trả 503 "Tạm dừng tạo tài khoản mới, bạn vẫn chơi được không cần tài khoản".
- Đo tải máy chủ thật: `scripts/bench/players.mjs --url https://cybersafe.ai4education.tech --token <khoá>`; máy chủ đặt `NUXT_BENCH_TOKEN` trong lúc đo; `clientIp()` thấy header `x-bench` khớp khoá thì trả `bench-<x-bench-id>` (mỗi bot một "IP", giới hạn tần suất vẫn chạy). Đo 500, 1000, 2000 bot; sau 23 giờ hoặc sau 11/01/2027; xong xoá biến, xoá tài khoản bot bằng tiền tố `bench_`.
- Bộ giới thiệu `docs/gioi-thieu-bca/`: một trang tiếng Việt, một trang tiếng Anh, 6 ảnh (chụp bằng `chup-man.mjs bo-anh`).

**Alternatives**: Cloudflare miễn phí đứng trước (chống DDoS, đệm tĩnh) bị hoãn vì tên miền và DNS do nhà trường quản lý, không phải việc của repo; ghi vào HANDOVER để thầy cân nhắc.

## R14. Hỏi Ớt và Hải tặc bằng tiếng Anh

**Decision**: `chat.post.ts` có `SYSTEM_EN` cùng luật (Ớt, ≤ 120 từ, gạch đầu dòng, không hướng dẫn phạm tội), chọn theo `langOf(event, ts)`. `pirate.ts` thêm `SYSTEM_EN` và câu nhắc người dùng tiếng Anh; `pirate-guard.ts`: `checkDiacritics` chỉ chạy khi `vi`; thêm `BANNED_EN` (cùng nhóm nghĩa với `BANNED`); `BRANDS` kiểm cả hai. Tình huống mẫu khi không có khoá: thêm bản tiếng Anh cạnh bản tiếng Việt. Trang chia sẻ `/h/<id>` lưu `lang` khi tạo, hiện chữ theo đó.

## R15. Áp dụng awwwards-auteur-director và stageshow

**Decision**: register `build` cho bề mặt phim và lộ trình Thiếu nhi (không phải landing cuộn). Chạy Phase 2 (COMMIT-SHEET), Phase 6 (18 luật chống "slop" + sàn số), Phase 7 (soát trên bản build bằng mcp-safari: 390/768/1440, DPR 2 ≥ 55 khung/giây, giảm chuyển động). Không dùng Lenis, GSAP, Three.js: trang không có cuộn kể chuyện, constitution I. Stageshow áp cho màn hình điện thoại giả trong phim: chỉ chữ thật ở chỗ kể chuyện, còn lại vạch xám; điện thoại chiếm ≥ 2/3 sân khấu và chạy ra mép, không lơ lửng giữa bốn khoảng trống; một vật tiêu điểm mỗi nhịp; chip dấu hiệu nằm vắt qua mép điện thoại (mẫu "corner chip", "annotations"); khung tĩnh (poster) của mỗi nhịp tự kể được chuyện. Chi tiết ở [COMMIT-SHEET.md](COMMIT-SHEET.md).

## R16. Không làm trong đợt này

Video, thu âm giọng, dịch vụ giọng đọc trả phí; app iOS; ngôn ngữ thứ ba; Cloudflare (R13); lộ trình người cao tuổi; đổi bộ đo Pre/Mid/Post; thư email tiếng Anh (đăng ký giờ chỉ bằng tên, email chỉ còn cho tài khoản cũ quên mật khẩu).
