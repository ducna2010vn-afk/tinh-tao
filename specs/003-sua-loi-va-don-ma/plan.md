# Implementation Plan: Sửa lỗi lúc chơi và dọn mã

**Branch**: `main` (như 001, 002) | **Date**: 2026-12-11 | **Spec**: [spec.md](spec.md)

## Summary

Hai phần. Phần một (Story 1–3) đã làm trong working tree và có mốc stash `moc-1 sua loi`:
- câu sai quay lại một lần, ở cả `choi.vue` (`skipped`, `seen`) và `lessonWon` (reward.ts, dùng chung với máy chủ);
- `buildLesson` không lấy trùng tình huống (`taker` có tập `mine`, mượn khuôn chương khác khi hết);
- vỡ kính dựng bản sao giao diện một lần, đổi `fixed` thành `absolute`, vùng cuộn thành `overflow: hidden`, bỏ `contain` (đo trên WebKit @3x: +694 MB còn khoảng +300 MB);
- lửa chuỗi dùng đốm lửa có quầng (sprite vẽ sẵn), dải lửa thấp.

Phần hai (Story 4–5): dọn mã theo năm báo cáo audit, sửa các lỗi audit tìm ra. Mỗi đợt dọn xong đều chạy test và so ảnh với bộ mốc, rồi mới sang đợt sau.

**Con số thật**: app/ và server/ có 10.701 dòng mã thật (136 file, không tính comment và dòng trống). Các đề xuất giữ y nguyên hiển thị và hành vi cộng lại khoảng 300 dòng, tức khoảng 3%. Vì vậy đích 50% không đạt được nếu vẫn giữ y nguyên. Theo lựa chọn của người dùng, đợt này dừng ở mức an toàn tối đa và báo số đo cuối. Những hướng cắt lớn hơn đều phải đổi hành vi, liệt kê ở [research.md](research.md#r1).

## Technical Context

**Language/Version**: TypeScript/JS, Vue 3 SFC, Node 24 (chạy .ts trực tiếp cho test)
**Primary Dependencies**: Nuxt 4 (SPA, `ssr: false`), Nitro, unstorage (Upstash Redis), @rive-app/canvas-lite
**Storage**: Upstash Redis trên Vercel, `.data/kv` khi chạy máy. Không đổi khoá nào.
**Testing**: `npm test` (node:test, 54 test), `npm run check` (dữ liệu), `npx nuxt build`, so ảnh `vr2.mjs` + `cmp.mjs` (Playwright WebKit, trong scratchpad, không vào repo)
**Target Platform**: trình duyệt điện thoại (Safari iOS) và máy tính; máy chủ Vercel
**Project Type**: web app (Nuxt: `app/` giao diện, `server/` API)
**Performance Goals**: không tăng thời gian tải; vỡ kính không làm Safari iOS tải lại trang
**Constraints**: ảnh trước/sau giống hệt từng điểm ảnh; API giữ nguyên đường dẫn, mã trạng thái, dạng phản hồi, giới hạn tần suất, kiểm quyền; nội dung sinh từ seed giữ nguyên (thứ tự gọi RNG không đổi)
**Scale/Scope**: 136 file mã; một người bảo trì

## Constitution Check

| Nguyên tắc | Đánh giá |
|---|---|
| I. Dùng lại, thay đổi nhỏ nhất | Đạt. Dọn mã chủ yếu là xoá, gộp, dùng lại cái có sẵn (`useMedia`, `formatMoney`, `rng`, `kv`, `--ease`). Chỉ thêm một component (`PageHead`) vì nó thay bốn bản chép. |
| II. Máy chủ giữ đáp án | Đạt. `lessonWon` vẫn chạy ở máy chủ. Gộp kiểm thực nghiệm ở `/api/run` cho cùng kết quả, chỉ bớt số lần đọc. Thêm giới hạn tần suất cho `/api/run/pirate`. |
| III. Nội dung an toàn | Không đụng nội dung. Gộp khuôn trong templates.js phải cho ra y nguyên kết quả (so trên 3000 seed). |
| IV. Không lệch số liệu | **Lệch có chủ ý**: luật quay lại một lần áp dụng cho cả tài khoản thực nghiệm. Người dùng đã chọn ngày 2026-12-11; mốc đổi luật ghi vào HANDOVER để báo cáo nghiên cứu nêu. Xem Complexity Tracking. |
| V. Ít chữ | Không thêm chữ giao diện. |
| VI. Kiểm chứng | Test mới cho luật quay lại, cho dựng bài không trùng, cho lỗi ải trùm 500 và vé đăng nhập. Thêm `npm run check`, build, so ảnh, chơi thử Safari. |

Gate: đạt, có một lệch đã được người dùng chấp thuận.

## Project Structure

### Documentation (this feature)

```text
specs/003-sua-loi-va-don-ma/
├── spec.md
├── plan.md          # file này
├── research.md      # vì sao không tới 50%, cách đo, cách so ảnh, bộ nhớ iOS
├── data-model.md    # luật lượt chơi sau sửa
├── quickstart.md    # lệnh kiểm
└── tasks.md         # /speckit-tasks
```

Không có `contracts/`: không route nào đổi đường dẫn, dạng vào hay dạng ra.

### Source Code (repository root)

```text
app/
├── pages/        # choi.vue, index, ho-so, thu-thach, hang-ngay, xep-hang, admin/index ...
├── components/   # Q*.vue, PhoneScene, CallScreen, ScreenBreak, StreakFire, GameNotify, RightRail, + PageHead.vue (mới)
├── composables/  # useStore, useRun, useMastery ...
├── utils/        # lessons.ts, reward.ts, templates.js, course.ts, bosses.js, simulate.js
└── assets/main.css
server/
├── api/          # run/*, auth/*, admin/*, help/*, pretest/*
└── utils/        # runs.ts, pirate.ts, pirate-guard.ts, otp.ts, guard.ts, store.ts, pretest.ts, analysis.js, research.js
test/             # *.test.ts
```

**Structure Decision**: giữ nguyên cấu trúc Nuxt hiện có. Chỉ thêm `app/components/PageHead.vue`; không thêm thư mục hay thư viện.

## Các đợt dọn mã

Thứ tự theo rủi ro tăng dần. Đợt nào làm ảnh lệch thì sửa ngay, không gộp sang đợt sau.

| Đợt | Phạm vi | Ước bớt | Kiểm |
|---|---|---|---|
| D1 Máy chủ | import thừa (Nitro tự import), gộp kiểm thực nghiệm ở `/api/run`, `kv` dùng chung, `getMany`, `AGES` một chỗ, `AbortSignal.timeout`, export và alias chết | ~45 | test + replay ảnh (API phát lại) + gọi thử các route |
| D2 Utils | mã chết trong lessons.ts, `gen` dạng mũi tên, khuôn cuộc gọi thật gộp bằng helper có tên trường, `rng` thay `mulberry`, `formatMoney`, `Tier` | ~75 | so kết quả dựng bài và sinh khuôn trên nhiều seed, test |
| D3 Thống kê admin | `corr`/`median` trùng, `Map.groupBy`, `num` chết, nhãn dùng chung, CSS chết | ~30 | test số liệu (khớp scipy) + ảnh admin |
| D4 Màn chơi | ô thống kê `v-for`, rule CSS lặp, keyframe chung ở main.css, guard `import.meta.client` thừa, nút trùng ở màn kết, `logSession`/`endRun` | ~45 | ảnh các bước chơi |
| D5 Trang | `PageHead`, khối giảm chuyển động trùng main.css, dọn GameNotify, `useMedia`, CSS và icon chết, `useRive` nếu ảnh vẫn khớp | ~90 | ảnh mọi trang |
| D6 Lỗi audit | bảng trong spec Story 5 | +vài dòng | test cho lỗi có logic, ảnh cho lỗi giao diện (lệch có chủ đích, xem từng ảnh) |

## Complexity Tracking

| Lệch | Vì sao cần | Cách đơn giản hơn bị loại vì |
|---|---|---|
| Nguyên tắc IV: luật quay lại một lần áp dụng cho cả nhóm thực nghiệm | Người dùng chọn "áp dụng cho tất cả" (2026-12-11) | Giữ luật cũ cho nhóm thực nghiệm phải thêm nhánh theo phiên bản lộ trình ở cả trình duyệt và máy chủ; người dùng không chọn cách này |
