# Implementation Plan: Làm theo góp ý của A05

**Branch**: `005-gop-y-a05` (làm trên `main`; push không deploy, gắn tag `v…` mới deploy) | **Date**: 2026-12-20 | **Spec**: [spec.md](spec.md)

## Summary

Sáu user story, mỗi cái một lần gắn tag, đều nằm sau cờ do máy chủ quyết. Không thêm thư viện chạy trong app. Mọi thứ mới dựng trên cái đã có:

| Góp ý | Cách làm | Dùng lại |
|---|---|---|
| Phim bài học | Trang `/phim` phát kịch bản JSON 5 nhịp: nhân vật Rive dựng bằng script, màn hình điện thoại giả, kính lúp soi dấu hiệu, phụ đề, giọng đọc máy | `PhoneScene.vue`, `CallScreen.vue`, `Vet.vue`, `VetSay.vue`, `scripts/riv.mjs` + `rive-kit.mjs`, `useSound().speak`, `useMedia` |
| Nhiều cỡ màn, app | Script chụp 10 cỡ màn × mọi trang ra tờ ghép ảnh và báo lỗi; sửa CSS theo báo cáo; lời mời cài app; chạy khi mất mạng | `public/sw.js`, `manifest.webmanifest`, `pwa.client.ts` |
| Độ tuổi | Lộ trình Thiếu nhi: chương 7–10, 8 nút, kho riêng `app/data/nhi/`; suy ra từ tuổi "<13", không thêm mã tuổi | `buildLesson`, `lessonStatus`, `index.vue`, `allowed()` |
| Tiếng Anh | `t('chuỗi tiếng Việt')` kiểu gettext cho giao diện; file phủ `app/data/en/*.json` cho kho; file đôi `.en.js` cho nội dung viết bằng mã; script dịch bằng Gemini free + trang duyệt chạy trên máy | `server/utils/gemini.ts` (cách gọi), `.env` khoá sẵn có |
| Bộ Công an giới thiệu | Trang chính sách dữ liệu, nguồn nội dung, công tắc tắt AI và khoá đăng ký, đo tải trên máy chủ thật, xoá tài khoản theo yêu cầu | `chat-all`, `pirate-all` (đã giới hạn ngày), `scripts/bench/` |
| Lan toả Facebook | `?src=` đếm theo mã; form góp ý; tab Lan toả trong admin; bộ tài liệu đăng bài | cách đếm `stat:visitors`, `rateLimit`, admin TABS |

Cờ chung: `featuresFor(ts)` trả về tính năng nào bật, đọc biến `NUXT_FEATURES` (mặc định rỗng, tức là deploy xong vẫn tắt hết), luôn tắt khi `inExperiment(ts)`.

## Technical Context

**Language/Version**: TypeScript + Vue 3.5 SFC, Nuxt ^4.6.4 SPA (`ssr: false`) + Nitro preset `node-server`; Node 24 trên máy, Node 22-alpine trong Docker
**Primary Dependencies**: `nuxt`, `vue`, `@rive-app/canvas-lite` ^2.50, `@upstash/redis`, `write-excel-file` (không thêm). Công cụ dev ngoài `package.json`: Playwright cài vào `.tools/` (research R3)
**Storage**: Redis trên máy chủ QCV qua cổng REST `srh` (unstorage driver upstash + client `kv`); `.data/kv` khi chạy máy. Khoá mới: xem [data-model.md](data-model.md) mục 9
**Testing**: `npm test` (node --test, `test/_kv.ts` giả kho), `npm run check`, `npx nuxt build`, `docker build`, `scripts/bot.js`, script chụp màn mới `scripts/chup-man.mjs`, xem bằng mcp-safari
**Target Platform**: máy chủ QCV, container app 2 CPU / 1 GB; trình duyệt Safari iOS 16+, Chrome Android 10+, trình duyệt trong app Facebook/Zalo, máy tính
**Project Type**: web app một repo (`app/` + `server/` + `scripts/`)
**Performance Goals**: phim chạy trong 2 s trên 4G, thêm ≤ 300 KB mỗi phim; 55+ khung/giây trên Mac Retina; 2.000 người cùng lúc trên máy chủ thật, p95 trả lời < 1 s
**Constraints**: 0 đồng; Gemini gói free (hai khoá trong `.env`); không làm lệch số liệu Pha 2 (23/12/2026 → 11/01/2027); không comment trong mã nguồn (quy tắc người dùng 2026-12-12); chữ theo humanizer
**Scale/Scope**: 10 phim, 96+ mục Thiếu nhi, ~880 mục kho + 46 khuôn + 6 ải trùm + ~700 chuỗi giao diện cần tiếng Anh; 13 trang người chơi × 10 cỡ màn

## Constitution Check

| Nguyên tắc | Đánh giá |
|---|---|
| I. Dùng lại, nhỏ nhất | Không thêm thư viện chạy trong app. Phim dựng từ `PhoneScene`, `CallScreen`, `Vet`, `VetSay`, kit Rive hiện có; chuyển cảnh bằng Web Animations API sẵn trong trình duyệt (bỏ GSAP, research R5). i18n tự viết ~25 dòng (bỏ `@nuxtjs/i18n`, R7). Playwright chỉ là công cụ dev, không vào `package.json` (R3). |
| II. Máy chủ giữ đáp án | Bản tiếng Anh được ghép ở máy chủ trước `redact`, chấm theo đúng bản đã gửi (lưu `lang` trong lượt). Kho Thiếu nhi đi cùng đường `prep`/`redact`. Phim không chứa đáp án bài tập. Script dịch chạy trên máy học sinh, khoá không lên trình duyệt. Hỏi Ớt và Hải tặc tiếng Anh vẫn qua máy chủ, giữ giới hạn ngày. |
| III. Nội dung an toàn | Kho Thiếu nhi qua bộ kiểm riêng (độ dài, từ cấm, không bắt cóc, không ảnh riêng tư) trong `npm run check`. Hải tặc tiếng Anh có danh sách từ cấm tiếng Anh, vẫn kiểm tên thương hiệu thật. Mọi bản dịch phải có người duyệt mới dùng. Hải tặc tắt ở lộ trình Thiếu nhi. |
| IV. Không lệch số liệu | `featuresFor` kiểm ở máy chủ, luôn tắt với `inExperiment`; tài khoản thực nghiệm bị ép tiếng Việt, không đổi được tuổi. Người chơi tiếng Anh không được hỏi đồng ý nghiên cứu. Nhật ký mới ở khoá riêng (`evphim:`, `stat:src:*`, `gy:list`, `stat:cai`, `stat:phim`). Test vàng (R2) chứng minh bài sinh cho lộ trình chính không đổi một byte. |
| V. Ít chữ | Phụ đề ≤ 30 chữ mỗi nhịp; Thiếu nhi tin ≤ 40 chữ, giải thích ≤ 25 chữ. Tiếng Việt vẫn gọi "KN"; tiếng Anh gọi "XP" vì luật "không trộn" áp cho từng ngôn ngữ (ghi ở Complexity Tracking). |
| VI. Kiểm chứng | Test mới: cờ, lộ trình Thiếu nhi, phim (dòng thời gian), ghép bản dịch, dấu vân tay, mã nguồn, góp ý, xoá tài khoản. `npm run check` thêm kiểm phim, kho Thiếu nhi, bản dịch, khuôn đôi. Chụp 10 cỡ màn cả hai ngôn ngữ. Xem bằng Safari ở khổ máy tính và điện thoại, kiểm tương phản, bật giảm chuyển động. |

Không có vi phạm. Năm chỗ cần giải thích ghi ở Complexity Tracking.

**Kiểm lại sau thiết kế** (sau khi viết data-model, contracts, COMMIT-SHEET): API mới nào cũng kiểm `featuresFor` ở máy chủ (IV); các khoá Redis mới không trùng khoá nghiên cứu `ev:*`, `pt:*` (IV); phim không có chữ vẽ trong canvas, phụ đề là chữ thật nên dịch và đọc màn hình được (V, VI); không thư viện mới (I). Vẫn đạt.

## Thứ tự làm và gắn tag

Mỗi đợt xong thì qua "Cổng trước khi gắn tag" (cuối mục này) rồi mới gắn tag. Tag gắn sau 22 giờ; tuần Post-test 06–11/01/2027 chỉ gắn tag sửa lỗi chặn.

| Đợt | Nội dung | Tag | Bật cờ |
|---|---|---|---|
| 0 | Nền: cờ, test vàng, script chụp màn, `useT()` rỗng, quy tắc hoạt ảnh, khung ICM | `v1.1.0` | không có gì để bật |
| 1 | US1 cỡ màn + cài app + mất mạng | `v1.2.0` | `cai` |
| 2 | US2 phim 6 chương chính + nhân vật Rive | `v1.3.0` | `phim` |
| 3 | US5 sẵn sàng giới thiệu (làm sớm vì chưa biết ngày A05 đăng) | `v1.4.0` | công tắc `NUXT_AI_OFF`, `NUXT_SIGNUP_CLOSED` sẵn sàng |
| 4 | US3 lộ trình Thiếu nhi + 4 phim Thiếu nhi | `v1.5.0` | `nhi` |
| 5 | US6 mã nguồn + góp ý + tab Lan toả, rồi mới đăng bài | `v1.6.0` | `src`, `gopy` |
| 6 | US4 tiếng Anh (sau cùng để không dịch hai lần) | `v1.7.0` | `en` |

Bật cờ = báo quản trị máy chủ QCV sửa `NUXT_FEATURES` trong `/srv/cybersafe/.env` rồi khởi động lại container (không build lại).

**Cổng trước khi gắn tag** (mọi đợt): `npm test`, `npm run check`, `npx nuxt build`, `docker build -t cybersafe-app:thu .`, `node scripts/chup-man.mjs` không lỗi mới, bot chơi đủ 12 nút chương 1 không lỗi console, xem bằng Safari những trang đợt đó sửa, so tiến độ 100 tài khoản (quickstart mục 8) sau khi deploy.

## Project Structure

### Documentation (this feature)

```text
specs/005-gop-y-a05/
├── spec.md
├── plan.md              # file này
├── research.md          # R1–R16: quyết định công nghệ và lý do
├── data-model.md        # dữ liệu, file JSON, khoá Redis
├── COMMIT-SHEET.md      # hướng nghệ thuật cho phim và lộ trình Thiếu nhi (awwwards-auteur-director)
├── CINEMA-QA.md         # ghi khi dựng xong phim (cổng Phase 7)
├── quickstart.md        # cách kiểm từng user story
├── contracts/
│   ├── api.md           # API mới và API đổi
│   └── cli.md           # lệnh script mới
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

`MỚI` là file tạo mới, `SỬA` là file có sẵn.

```text
app/
├── components/
│   ├── FilmPlayer.vue        MỚI  sân khấu phim: lớp nền, nhân vật, điện thoại, kính lúp, phụ đề, thanh điều khiển
│   ├── FilmActor.vue         MỚI  nhân vật Rive (nguoi/*.riv), có SVG dự phòng
│   ├── FilmLens.vue          MỚI  kính lúp SVG quét qua dấu hiệu
│   ├── InstallPrompt.vue     MỚI  mời cài app (Android, iPhone, trình duyệt trong Facebook/Zalo)
│   ├── FeedbackSheet.vue     MỚI  form góp ý
│   ├── OfflineBar.vue        MỚI  dải báo đang ngoại tuyến
│   ├── PhoneScene.vue        SỬA  chỉ bọc chữ bằng t()
│   ├── CallScreen.vue        SỬA  chỉ bọc chữ bằng t()
│   ├── RightRail.vue         SỬA  mẹo theo lộ trình
│   └── *.vue                 SỬA  bọc chữ bằng t() (đợt 6)
├── composables/
│   ├── useT.ts               MỚI  t(), lang, loadLang()
│   ├── useFeatures.ts        MỚI  đọc cờ từ /api/session
│   ├── useFilm.ts            MỚI  điều khiển phim (dựa trên utils/film.ts)
│   ├── useAccount.ts         SỬA  lưu cờ, giữ trạng thái khi mất mạng, gửi src
│   ├── useStore.ts           SỬA  settings.lang, seen
│   └── useSound.ts           SỬA  speak(text, force, lang) trả về Promise kết thúc
├── utils/
│   ├── course.ts             SỬA  Track, KID_CHAPTERS, KID_COURSE, chaptersOf, courseFor, chapterInfo, lessonStatus(…, track)
│   ├── lessons.ts            SỬA  buildKidLesson, bể theo ngôn ngữ (đợt 6)
│   ├── film.ts               MỚI  hàm thuần: thời lượng nhịp, nhịp tại thời điểm t, % đã xem
│   ├── en.ts                 MỚI  fp(), translatable(), overlay(), markers⇄spans
│   ├── templates.en.js       MỚI  khuôn tin nhắn, cuộc gọi tiếng Anh (cùng id)
│   └── bosses.en.js          MỚI  ải trùm tiếng Anh
├── data/
│   ├── nhi/c7.json … c10.json MỚI  ≥24 mục Thiếu nhi mỗi chương
│   ├── nhi-dung-lai.json     MỚI  id câu có sẵn được dùng ở lộ trình Thiếu nhi
│   ├── gioi-thieu.en.ts      MỚI  nội dung trang giới thiệu tiếng Anh
│   ├── phim/c1.json … c10.json  MỚI  kịch bản phim
│   └── en/{questions,scenarios,cases,nhi,phim}.json  MỚI  bản dịch phủ
├── locales/en.json           MỚI  chuỗi giao diện "tiếng Việt" → "English"
├── pages/
│   ├── phim.vue              MỚI  /phim?c=N&tiep=<bài>
│   ├── chinh-sach.vue        MỚI  chính sách dữ liệu
│   ├── xem-hoat-anh.vue      MỚI  chỉ chạy ở dev: xem từng tư thế nhân vật để chụp kiểm
│   ├── index.vue             SỬA  lộ trình theo track, nút xem phim, mời cài app, OfflineBar
│   ├── chao.vue              SỬA  chọn ngôn ngữ, mặc định Thiếu nhi, bỏ hỏi đồng ý khi tiếng Anh
│   ├── choi.vue              SỬA  chapterInfo, chữ "thử thách" cho Thiếu nhi
│   ├── ho-so.vue             SỬA  đổi tuổi, đổi ngôn ngữ, tổng bài theo track
│   ├── gioi-thieu.vue        SỬA  mục Nguồn nội dung, link chính sách
│   └── admin/index.vue       SỬA  tab Lan toả, nút xoá tài khoản
└── plugins/pwa.client.ts     SỬA  giữ sự kiện beforeinstallprompt, appinstalled

server/
├── utils/
│   ├── features.ts           MỚI  featuresFor(ts), flagsOn()
│   ├── lang.ts               MỚI  langOf(event, ts), tr(event, s)
│   ├── guard.ts              SỬA  clientIp nhận khoá đo tải
│   ├── runs.ts               SỬA  RunRec.lang, RunRec.track
│   ├── stats.ts              SỬA  addSource(), addSourceAccount()
│   ├── pirate.ts             SỬA  lời nhắc tiếng Anh
│   └── pirate-guard.ts       SỬA  từ cấm tiếng Anh, bỏ kiểm dấu khi en
├── api/
│   ├── session.get.ts        SỬA  trả features, đếm src
│   ├── run/index.post.ts     SỬA  track, lang
│   ├── phim/[id].get.ts      MỚI
│   ├── phim/[id]/xem.post.ts MỚI
│   ├── gop-y.post.ts         MỚI
│   ├── dem.post.ts           MỚI  đếm ẩn danh (cài app)
│   ├── admin/tien-do.get.ts  MỚI  băm tiến độ 200 tài khoản để so trước/sau deploy
│   ├── admin/lan-toa.get.ts  MỚI
│   ├── admin/xoa-tai-khoan.post.ts MỚI
│   ├── chat.post.ts          SỬA  SYSTEM_EN, AI_OFF
│   ├── auth/register.post.ts SỬA  SIGNUP_CLOSED, src
│   └── me/progress.put.ts    SỬA  chặn đổi tuổi khi đang thực nghiệm
└── (mọi createError)         SỬA  message: tr(event, '…') (đợt 6)

scripts/
├── riv.mjs                   SỬA  thêm bộ nội suy out/in/inOut/sine/anticip (chỉ ghi khi dùng)
├── make-nguoi-riv.mjs        MỚI  4 nhân vật người: be, teen, nguoi-lon, ba
├── make-scenes-riv.mjs       SỬA  4 cảnh Thiếu nhi: gamepad, tablet, diamond, backpack
├── chup-man.mjs              MỚI  chụp 10 cỡ màn, báo lỗi, tờ ghép; chế độ phim, en, bộ ảnh
├── i18n.mjs                  MỚI  quét chữ chưa bọc t(), gộp khoá vào en.json
├── dich.mjs                  MỚI  dịch bằng Gemini (lô 5 mục, chạy lại được)
├── duyet.mjs                 MỚI  trang duyệt bản dịch ở localhost:4177
├── so-tien-do.mjs            MỚI  so hai file xuất người chơi trước và sau deploy
├── check-data.mjs            SỬA  kiểm phim, nhi, bản dịch, khuôn đôi
├── bench/players.mjs         SỬA  REMOTE=1, TOKEN= cho đo tải máy chủ thật
└── bench/xoa-bench.mjs       MỚI  xoá tài khoản bot sau khi đo

test/
├── golden.test.ts + golden/lessons-vi.json  MỚI  bài sinh ra không đổi
├── features.test.ts, kid.test.ts, film.test.ts, en.test.ts, src.test.ts  MỚI
└── lessons.test.ts, course.test.ts           SỬA  thêm trường hợp track

docs/
├── _shared/hoat-anh.md       MỚI  quy tắc hoạt ảnh (rút từ 2 skill đã cài)
├── _shared/giao-dien.md      MỚI  cỡ màn chuẩn, cách sửa tràn
├── _shared/thuat-ngu-en.md   MỚI  bảng thuật ngữ dịch
├── san-xuat/CONTEXT.md       MỚI  ICM: ba dây chuyền nội dung
│   ├── 01-phim/CONTEXT.md, 02-thieu-nhi/CONTEXT.md, 03-dich/CONTEXT.md
│   └── _templates/phim.json, nhi-muc.json
├── lan-toa/                  MỚI  bài đăng mẫu, câu hỏi góp ý, mã nguồn, danh sách kiểm
└── gioi-thieu-bca/           MỚI  một trang tiếng Việt, tiếng Anh, bộ ảnh

AGENTS.md                     SỬA  thêm 4 dòng định tuyến
.gitignore                    SỬA  .tools/, .cache/
```

**Structure Decision**: giữ một repo, đúng các lớp hiện có (`app/utils` dùng chung cho máy chủ, `server/api` mỏng, `scripts/` dựng tài nguyên). Nội dung mới là file dữ liệu, không phải mã. Dây chuyền làm nội dung đặt trong `docs/san-xuat/` theo ICM (mỗi bước có CONTEXT.md ghi đầu vào, cách làm, đầu ra, cách kiểm), để người làm hoặc agent đọc đúng một file là làm được.

## Rủi ro và cách chặn

| Rủi ro | Chặn bằng |
|---|---|
| Sửa `lessons.ts` làm đổi bài của người chơi cũ hay nhóm thực nghiệm | Test vàng R2 ghi đầu ra trước khi sửa; mọi đợt phải khớp 100% |
| Nhóm thực nghiệm thấy tính năng mới | `featuresFor` một chỗ, test `features.test.ts`; quickstart mục 7 truy vấn nhật ký |
| Sinh lại file `.riv` cũ làm đổi hình | Bộ nội suy mới chỉ ghi khi có hoạt ảnh dùng; sinh lại `vet.riv`, `pirate.riv`, `scenes/*` phải giống từng byte (`git diff --stat public/` rỗng) |
| iPhone hết bộ nhớ khi phim có nhiều canvas | Tối đa 2 canvas Rive cùng lúc (Ớt dùng `Vet.vue` + 1 nhân vật); huỷ khi đổi nhịp; đo như HANDOVER 2026-12-08 |
| Bản dịch sai làm chấm "Soi màn hình" lệch | Dịch theo dấu ⟦c0⟧…⟦/c0⟧, `npm run check` kiểm số cụm và vị trí; người duyệt xem tô màu |
| Gemini free hết hạn mức giữa chừng khi dịch | `dich.mjs` ghi sau mỗi lô, chạy lại tiếp chỗ dừng, gặp 429 thì nghỉ theo `Retry-After` |
| Đo tải làm phiền người chơi thật | Chỉ sau 23 giờ hoặc sau 11/01/2027; khoá đo tải chỉ đặt trong lúc đo rồi xoá |

## Complexity Tracking

| Chỗ cần giải thích | Vì sao cần | Cách đơn giản hơn bị loại vì |
|---|---|---|
| Playwright cài vào `.tools/` (công cụ dev) | FR-011 cần một lệnh chụp 10 cỡ màn có kiểm tự động; Safari qua mcp-safari không thu cửa sổ xuống 320 px và không chạy được trong script | Thêm vào `devDependencies` thì `npm ci` trong Docker tải thêm gói không dùng; mcp-safari vẫn dùng để soát bằng mắt |
| File đôi `templates.en.js`, `bosses.en.js`, `gioi-thieu.en.ts` | Ba file này là mã sinh nội dung ngẫu nhiên, chuỗi nằm trong hàm | File phủ theo id chỉ dùng được cho dữ liệu tĩnh; dịch đầu ra đã sinh thì mất tính ngẫu nhiên |
| Bể câu theo ngôn ngữ trong `lessons.ts` (đợt 6) | FR-043: bài tiếng Anh chỉ lấy mục đã duyệt | Lọc sau khi sinh làm bài thiếu câu; test vàng giữ nguyên bài tiếng Việt |
| `COMMIT-SHEET.md` đặt trong thư mục spec thay vì gốc repo | Gốc repo chỉ giữ file định tuyến (ICM); tài liệu của một tính năng nằm cùng tính năng | Đặt ở gốc thì lẫn giữa các đợt, agent sau đọc nhầm |
| "XP" trong bản tiếng Anh | Constitution V cấm trộn hai tên trong cùng một ngôn ngữ | Dùng "KN" trong tiếng Anh thì người nước ngoài không hiểu |
