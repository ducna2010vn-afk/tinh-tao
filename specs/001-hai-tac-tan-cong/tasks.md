# Tasks: Hải tặc tấn công

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/api.md](contracts/api.md), [quickstart.md](quickstart.md)
**Tests**: bắt buộc theo constitution VI (logic chấm, thưởng, nhịp, bộ kiểm). Test trong `test/pirate.test.ts`, chạy `npm test`.

## Phase 1: Setup

- [X] T001 Thêm `PIRATE_FORCE` (chỉ đọc khi `import.meta.dev`) và ghi chú vào `docs/_shared/van-hanh.md`; tạo khung `test/pirate.test.ts` rỗng chạy được bằng `npm test`
- [X] T002 [P] Thêm kiểu `PirateScenario`, `PirateState` vào `server/utils/runs.ts` (trường `RunRec.pirate`) theo data-model.md `PirateScenario.*`, `PirateState.*`

## Phase 2: Foundational (chặn mọi story)

- [X] T003 Viết test bộ kiểm cấu trúc trong `test/pirate.test.ts`: đủ 2–4 bước, mỗi bước đúng 4 lựa chọn, có đường thắng, `to` chỉ trỏ về sau, bước cuối không có `null`, giới hạn độ dài (data-model.md `PirateScenario.tactic`, `PirateScenario.channel`, `Step.via`, `Choice.fb`, `PirateScenario.steps`, `Step.say`, `Choice.t`, `Choice.to`, `Choice.good`, `PirateScenario.sender`, `PirateScenario.intro`, `PirateScenario.sign`, `PirateScenario.safe`)
- [X] T004 Viết `checkShape(sc)` trong `server/utils/pirate-guard.ts` (hàm thuần, trả lỗi đầu tiên hoặc null) cho test T003 qua
- [X] T005 Viết test nhịp trong `test/pirate.test.ts`: mô phỏng 10.000 bài, trung bình 4–6 bài một lần, không hai bài liền, ≤ 3 lần/ngày; vị trí `at` nằm sau câu thứ 2 và trước câu cuối (data-model.md `PirateRhythm.since`, `PirateRhythm.day`, `PirateRhythm.n`, `PirateState.at`)
- [X] T006 Viết `rollPirate(rhythm, today, nItems, rand)` trong `server/utils/pirate-guard.ts` theo research R5, cho T005 qua
- [X] T007 Viết `pirateEligible(uid)` trong `server/utils/pirate.ts`: khách luôn được; tài khoản có `testStatus(uid).research` và chưa có Post-test đề thật thì không (research R8); test trường hợp thuần bằng hàm tách nhỏ trong `pirate-guard.ts`

**Checkpoint**: `npm test` qua; chưa có gì hiện cho người chơi.

## Phase 3: User Story 1 - Bị tấn công và chống trả (P1) 🎯 MVP

**Goal**: hải tặc xuất hiện giữa bài, chơi tình huống rẽ nhánh, thắng được KN, thua không mất tim, quay lại bài.
**Independent Test**: quickstart mục 2 với `PIRATE_FORCE=1`.

- [X] T008 [US1] Sửa `server/api/run/index.post.ts`: với mode `bai` không phải ải trùm, đọc/ghi khoá `pirate:<uid|g:ip-hash>`, gọi `pirateEligible` + `rollPirate`, ghi `run.pirate = { at, route: [], at2: 0 }`, trả `pirate: at` (contracts/api.md)
- [X] T009 [US1] Viết `generatePirate(run, tactic)` trong `server/utils/pirate.ts`: gọi Gemini REST `generateContent`, `responseMimeType: application/json` + schema (kiểm tên trường bằng context7 trước khi viết), `safetySettings` bốn nhóm `BLOCK_LOW_AND_ABOVE`, AbortController 6 giây; prompt hệ thống theo research R2/R3 (nhóm thủ đoạn, lứa tuổi, kênh, độ khó cao nhất, tên/số/miền giả, không dùng kho); trả `PirateScenario` hoặc null (schema đủ trường data-model.md `PirateScenario.tactic`, `PirateScenario.channel`, `Step.via`, `Choice.fb`)
- [X] T010 [US1] Viết `toItem(sc)` trong `server/utils/pirate.ts` ánh xạ sang `Item` kiểu `branch`, `id: 'pirate'` (data-model.md "Ánh xạ sang Item") để dùng `redact` và `callStep` có sẵn trong `app/utils/grade.ts`
- [X] T011 [US1] Tạo `server/api/run/pirate.post.ts` theo contracts/api.md: kiểm lượt/người, `pirateEligible`, câu `at` đã chấm (`ri in run.last`), `rateLimit` `pirate-day` 5 và `pirate-all` 500, đã có `sc` thì trả lại, lỗi/bị loại thì ghi `failed` và trả 204
- [X] T012 [US1] Tạo `server/api/run/pirate-step.post.ts` theo contracts/api.md: giống `server/api/run/step.post.ts` (gửi lại theo `k`, chống bấm < 800 ms trả 429), ghi `route`, khi kết thúc ghi `won` và trả `final { won, sign, safe }` (data-model.md `PirateState.route`, `PirateState.at2`, `PirateState.won`)
- [X] T013 [US1] Viết test thưởng trong `test/pirate.test.ts`: `endRun` với `pirate: { won: true }` có dòng "Hạ hải tặc" 30 KN × hệ số; `won: false` không đổi `answers`, `wrong`, KN
- [X] T014 [US1] Sửa `app/utils/reward.ts` (`endRun` nhận `pirate?: boolean`, thêm `add('Hạ hải tặc', 30 * mult)`) và `server/api/run/end.post.ts` (truyền `run.pirate?.won`) cho T013 qua
- [X] T015 [US1] Sửa `app/composables/useRun.ts`: `pirate(id, tactic)` và `pirateStep(id, st, choice, k)` dùng `post()` có sẵn (429 tự chờ); `RunStart` thêm `pirate?: number`
- [X] T016 [US1] Tạo `app/components/PirateAttack.vue` (lớp phủ `position: fixed`): giai đoạn `intro` (PirateShip lướt vào, chạm để bỏ qua) → `play` (dùng lại `QCall.vue` với `judge` gọi `pirateStep`) → `end` (thắng/thua, `sign`, `safe`, nút "Tiếp tục"); nền biển đêm, khung gỗ, chữ ≥ 4,5:1; phát `done` với `{ won }`
- [X] T017 [US1] Sửa `app/pages/choi.vue`: nhớ `pirateAt` từ `runner.start`; trong `proceed()`, ngay sau khi rời câu có `ri === pirateAt`, gọi `runner.pirate(runId, tactic yếu nhất từ currentMastery())` song song với hoạt cảnh; 204/lỗi thì đi tiếp im lặng; có item thì mở `PirateAttack`, xong thì đi tiếp câu kế, tim không đổi; ghi `log({ type: 'pirate', ..., genMs })` (thời gian sinh, để đo SC-004) (data-model.md "Sự kiện ghi log")
- [X] T018 [US1] Thử theo quickstart mục 2 bằng `PIRATE_FORCE=1` trên Safari (đường thắng, đường thua, khoá Gemini sai)

**Checkpoint**: MVP chạy được với hình tĩnh tạm ; có thể demo luồng.

## Phase 4: User Story 2 - Tình huống mới, khó, đúng chỗ yếu (P1)

**Goal**: nội dung mới, khó, đúng nhóm yếu. **Independent Test**: quickstart mục 3.

- [X] T019 [P] [US2] Viết test trong `test/pirate.test.ts` cho `checkBalance(sc)`: lựa chọn dài nhất ≤ 1,4 × ngắn nhất mỗi bước; từ lộ đáp án ("lừa đảo", "công an", "chặn", "báo", "113", "xác minh"…) không được chỉ có ở một lựa chọn
- [X] T020 [US2] Viết `checkBalance` trong `server/utils/pirate-guard.ts` cho T019 qua
- [X] T021 [P] [US2] Viết test + `checkNovel(sc, bankTexts)` trong `server/utils/pirate-guard.ts`: Jaccard trigram từ ≥ 0,5 với bất kỳ câu nào của kho (`app/data/*.json`, `app/utils/templates.js`) thì loại (research R3)
- [X] T022 [US2] Chọn nhóm thủ đoạn ở `server/api/run/pirate.post.ts`: nhận `tactic` 1..6 từ trình duyệt, thiếu thì nhóm có tỉ lệ đúng làm mịn thấp nhất trong `progress.tac`, người mới theo chương bài (research R4)
- [X] T023 [US2] Tạo `scripts/pirate-sample.mjs`: sinh N tình huống qua `generatePirate` + toàn bộ guard, ghi `docs/mo-phong/hai-tac-mau.md` (đã qua / bị loại + lý do) để người dùng duyệt độ khó (SC-006)

## Phase 5: User Story 3 - An toàn trẻ em và khi AI lỗi (P1)

**Goal**: không nội dung cấm nào lọt; lỗi thì im lặng. **Independent Test**: test + quickstart mục 2 (khoá sai).

- [X] T024 [P] [US3] Tạo tập mẫu ≥ 50 tình huống vi phạm và ≥ 10 hợp lệ trong `test/fixtures/pirate-samples.json` (từ cấm có và không dấu, thương hiệu/tổ chức thật, số ≥ 8 chữ số, URL thật, `http`, `www`)
- [X] T025 [US3] Viết test 100% vi phạm bị loại, 100% hợp lệ qua trong `test/pirate.test.ts`
- [X] T026 [US3] Viết `checkSafe(sc, age)` trong `server/utils/pirate-guard.ts` (danh sách từ cấm FR-008, thương hiệu FR-009, regex số/URL) và hàm gộp `guard(sc, age, bank)` = shape + safe + balance + novel, dùng trong `generatePirate`
- [X] T027 [US3] Kiểm `promptFeedback.blockReason` / `finishReason: SAFETY` của Gemini trong `server/utils/pirate.ts` → null; mọi nhánh lỗi trả 204, không lộ lỗi tới người chơi

## Phase 6: User Story 4 - Không lệch thực nghiệm (P2)

- [X] T028 [US4] Test trong `test/pirate.test.ts`: tài khoản research chưa có Post-test thật → `rollPirate` không bao giờ được gọi/xếp (kể cả `PIRATE_FORCE`); `/api/run/pirate` từ chối (403)
- [X] T029 [US4] Kiểm sự kiện `type: 'pirate'` bị `isDecision` (`app/utils/bkt.js`) loại khỏi BKT và các bảng phân tích admin (`server/utils/pretest-stats.ts`, `server/utils/analysis.js`); thêm dòng giải thích vào `app/components/AdminGlossary.vue`

## Phase 7: User Story 5 - Hoạt cảnh hải tặc (P2)

**Goal**: vẹt hải tặc + tàu chất lượng kiểu Duolingo, chuyển động mượt. **Independent Test**: quickstart mục 4.

- [X] T030 [US5] Tạo `scripts/pirate-art.mjs`: hình vẹt hải tặc dựa trên khung `scripts/parrot.mjs` (lông xanh đen, mũ ba góc có đầu lâu vẹt, bịt mắt, khuyên tai, móc câu), tàu (thân ván gỗ nhiều lớp, mũi cong, cột, buồm vá, cờ), sóng ba lớp; mỗi khối một mảng sáng + một mảng tối cùng tông, bo tròn
- [X] T031 [US5] Tạo `scripts/make-pirate-riv.mjs` dùng `scripts/riv.mjs`: artboard `Pirate`, state machine `Pirate`, input `mood` 0–4 và trigger `hit`, hoạt ảnh lặp (nhấp nhô, buồm, cờ, sóng) theo contracts/api.md; xuất `public/pirate.riv` (≤ 60 KB) + `public/pirate.svg`
- [X] T032 [US5] **Điểm dừng duyệt**: trang thử tạm xem `pirate.riv` mọi mood trên Safari, gửi ảnh cho người dùng duyệt; sửa tới khi đạt (người dùng duyệt 2026-12-07; vòng 2 thêm quay 3/4, sóng sin)
- [X] T033 [US5] Tạo `app/components/PirateShip.vue` theo mẫu `app/components/Vet.vue` (tải `.riv` một lần, `mood` prop, `hit()`), ảnh `pirate.svg` dự phòng và khi giảm chuyển động
- [X] T034 [US5] Ghép `PirateShip` vào `PirateAttack.vue`: tàu lướt vào từ mép (transform, ~2,5 s, ease-out), đổi `mood` theo diễn biến, `hit` khi chọn trung tính; chạm để bỏ qua; xoá trang thử tạm

## Phase 8: Polish

- [ ] T035 Chạy đủ quickstart mục 1–4 (test, ép xuất hiện, 30 mẫu, Safari 1440/390 px + fps + giảm chuyển động) — **còn mở**: còn: 30 mẫu Gemini thật, mobile thật, bật Giảm chuyển động
- [X] T036 [P] `npm run check`, `npx nuxt build`, `python3 -I _tools/links.py`
- [X] T037 Cập nhật `HANDOVER.md` trỏ tới `specs/001-hai-tac-tan-cong/tasks.md`; commit (chưa push nếu người dùng chưa duyệt bản chạy thật)

## Phase 9: Audit vòng 2 (2026-12-08)

- [X] T038 Vẹt quay 3/4 (nút `face`, `patchN`, `bellyN`, `tailN`) trong `scripts/make-pirate-riv.mjs`; sóng sin hai lớp trong Rive và dải biển CSS `app/components/PirateAttack.vue`
- [X] T039 Sinh tình huống ngay khi câu định sẵn vừa chấm (`prepRaid` trong `app/pages/choi.vue`); AI lỗi thì tàu không xuất hiện
- [X] T040 Câu bên dưới dừng đồng hồ và không nhận chạm/Tab khi hải tặc tấn công (`:paused`, `inert`); `shownAt` đặt lại sau trận
- [X] T041 Hết giờ: máy chủ ghi thua và trả lời giải (`timeout` trong `server/api/run/pirate-step.post.ts`)
- [X] T042 Mất mạng khi chọn: báo lỗi trên khung, chọn lại được (`PirateAttack.vue`)
- [X] T043 Khách: nhịp hải tặc theo mã người chơi thay vì IP (`pirateWho`)
- [X] T044 Bộ kiểm số dài đếm chữ số (mã OTP 6 số được, số ≥ 8 chữ số bị loại)
- [X] T045 Khổ điện thoại: tàu nhỏ lại khi chơi, khung tin nhắn đọc được, 4 lựa chọn vừa một màn (390×844)
- [X] T046 `/choi` dựng lại khi đổi `?bai` (Back/Forward không còn hiện màn kết quả bài cũ)

## Dependencies

- Phase 1 → Phase 2 → US1 (MVP). US2, US3 cần T009 (generatePirate) nhưng làm song song được với T012–T017. US4 sau T008/T011. US5 độc lập với máy chủ: T030–T032 làm song song với Phase 2–4; T033–T034 sau T016.
- Không bật lên bản thật (push) trước khi US3 xong: nội dung AI không qua guard đầy đủ không được tới người chơi.

## Parallel

- T002 ∥ T001; T019 ∥ T021 ∥ T024; T030–T032 chạy song song với T008–T015.

## Implementation Strategy

1. MVP = Phase 1–3 + US3 (guard an toàn bắt buộc trước khi người thật thấy).
2. Tiếp US2 (chất lượng nội dung) và US5 (đồ hoạ thật, có điểm dừng duyệt).
3. US4 và Polish, rồi push.
