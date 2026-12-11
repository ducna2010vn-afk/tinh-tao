# Tasks: Sửa lỗi lúc chơi và dọn mã

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [quickstart.md](quickstart.md)

**Điểm kiểm cuối mỗi đợt (gọi tắt KIỂM)**:
- `npm test` và `npm run check` qua;
- `npx nuxt build` qua;
- chạy `.output` ở cổng 3001;
- `node vr2.mjs replay vr-<đợt>` rồi `node cmp.mjs vr-base vr-<đợt>` báo giống hệt N/N, trừ ảnh của lỗi giao diện cố ý sửa (xem từng ảnh);
- `node measure.mjs` ghi số dòng.

Số dòng (`:L`) theo báo cáo audit ngày 2026-12-11. Mở file kiểm lại trước khi sửa, vì đợt trước có thể làm dòng dịch đi.

## Phase 1: Setup

- [x] T001 Đo mốc mã bằng `scratchpad/measure.mjs`: 10.701 dòng / 756,2 KB (HEAD 10.673)
- [x] T002 Build mốc, giữ ở `scratchpad/out-base`; dựng `scratchpad/pw/vr2.mjs` + `cmp.mjs`; record rồi replay cùng bản build ra giống hệt (kiểm tính tất định)
- [x] T003 Chụp bộ ảnh mốc đầy đủ `vr-base` (mọi cảnh × điện thoại/máy tính) và kiểm replay trên bản mốc ra 100% giống hệt
  - Ghi chú: 225 ảnh; 4 cảnh (phone bai-1-4, bai-3-9, che-do-ba-mang; desktop bai-3-9) không tới màn kết ở cả bản mốc lẫn bản mới, nên không có ảnh màn kết của các cảnh đó. Che thêm `.redeem` và `.break .shards` vì thời điểm hiện dần phụ thuộc mạng thật.

## Phase 2: Foundational

- [x] T004 Stash mốc `moc-1 sua loi` cho phần sửa lỗi lúc chơi

## Phase 3: US1 Câu hỏi không lặp mãi (P1)

- [x] T005 [US1] `taker` có tập `mine`; mượn khuôn chương khác khi hết, trong app/utils/lessons.ts
- [x] T006 [US1] Hàng câu: sai lần hai thì `skipped++`, tiến độ tính cả câu bỏ qua (data-model.md: Hàng câu ở trình duyệt `seen`, `skipped`), trong app/pages/choi.vue
- [x] T007 [US1] `lessonWon`: mỗi `id` cần một lần đúng hoặc đủ hai lần trả lời (data-model.md: Luật thắng bài), trong app/utils/reward.ts
- [x] T008 [US1] Test dựng bài không trùng (mọi tuổi, chương, nút, 4 lượt) và luật quay lại một lần, trong test/lessons.test.ts. Cả hai hỏng trên HEAD, qua trên bản mới.

## Phase 4: US2 Không văng trang khi thua (P1)

- [x] T009 [US2] Bản sao một lần (`makeMaster`): fixed thành absolute, vùng cuộn thành overflow hidden, bỏ `contain`, trong app/components/ScreenBreak.vue. Đo +694 MB còn ~+300 MB; ghép mảnh lệch dưới 0,25%.

## Phase 5: US3 Lửa chuỗi thành đốm lửa (P2)

- [x] T010 [US3] Đốm lửa có quầng sprite, dải lửa thấp, cao 30vh, trong app/components/StreakFire.vue

## Phase 6: US4 Dọn mã (P2)

### D1 Máy chủ

- [x] T011 [P] [US4] Bỏ import thừa các util Nitro tự import: server/api/auth/{code,complete,login,logout,verify}.post.ts, auth/me.get.ts, help/index.post.ts, help/[id].get.ts, server/routes/h/[id].get.ts, run/index.post.ts, run/end.post.ts, admin/pretest/index.get.ts, admin/export.get.ts, admin/stats.get.ts. Giữ import trong server/utils/*, vì test import thẳng các file này.
- [x] T012 [US4] Gộp kiểm thực nghiệm ở `/api/run`:
  - `testStatus` gọi một lần;
  - `inExperiment(ts)` thay cho `courseFor` và `requirePlayable`;
  - `schedulePirate` nhận `cv === 2`;
  - bỏ `pirateEligible` (server/utils/pirate.ts:22-29) và `requirePlayable` (server/utils/pretest.ts:95-97);
  - `run/pirate.post.ts:11` gọi `inExperiment(await testStatus(uid))`;
  - chỉ bỏ `courseFor` (server/utils/runs.ts:51-53) nếu không còn ai gọi.
- [x] T013 [US4] `takeKey` dùng `kv` của server/utils/guard.ts thay cho Redis client thứ hai (server/utils/runs.ts:4,123-129), export `takeKey`; `takeTicket` (server/utils/otp.ts:45-46) đổi sang `takeKey('ticket:'+t)` (đồng thời sửa lỗi vé dùng hai lần)
- [x] T014 [P] [US4] Thêm `getMany(keys, n)` trong server/utils/store.ts, dùng cho store.ts:14-15, rank.ts:12-19, pretest.ts:105-115. Giữ đúng cỡ lô của từng chỗ.
- [x] T015 [P] [US4] Gom các phần nhỏ:
  - `AGES` export một chỗ (events.post.ts:2, me/progress.put.ts:3, run/index.post.ts:9);
  - `AbortSignal.timeout` trong `generateOnce` (pirate.ts:133-157);
  - bỏ alias `forced` (pirate.ts:20) và `PIRATE_XP` (pirate-guard.ts:6);
  - bỏ `no-store` lặp (chat.post.ts:75);
  - `sha` dùng chung (otp.ts:6, admin/login.post.ts:11);
  - gộp `livesOf` vào chỗ gọi (runs.ts:42);
  - bỏ `export` không ai dùng.
- [x] T016 [US4] Bỏ nhánh `to` không tới được trong server/utils/pirate-guard.ts:44-52, kèm case 'vòng lặp' ở test/pirate.test.ts:57. Trước khi bỏ, kiểm lại pirate.ts:152 có xoá `c.to` trước khi gọi `guard`.
- [x] T017 [US4] `admin/pretest/[uid].get.ts:7`: dùng `inResearch((await getPrefs(uid)).profile)` thay cho `testStatus`, chỉ khi kết quả giống hệt
- [x] T018 [US4] KIỂM D1 và gọi thử các route vừa sửa trên máy
  - Ghi chú: ảnh phát lại dùng phản hồi API đã ghi nên không chạm mã máy chủ; kiểm bằng `scratchpad/smoke.mjs` gọi 33 API trên bản mốc và bản mới. Bắt được lỗi `DATASETS is not defined` (Nitro không tự gắn import cho datasets.js) → trả lại import tay ở server/api/admin/export.get.ts.

### D2 Utils

- [x] T019 [P] [US4] Bỏ mã chết trong app/utils/lessons.ts:
  - `templatePool().make` (:58-68);
  - `specOf`, `fromSpecs` và tham số `kind` của `itemOf` (:125-145);
  - `adaptPool` (:212-216);
  - import `CHAPTERS`;
  - key `c${n}` gắn một chỗ (:178-189);
  - `order` (:113-118).

  So `buildLesson`, `challengeStream`, `tacticPicker`, `buildPractice` trên nhiều seed, kết quả phải giống hệt.
- [x] T020 [P] [US4] 10 khuôn `gen(R){ return {...} }` đổi sang `gen: R => ({...})`; năm cuộc gọi thật một bước dùng helper `realCall` có tên trường. Trong app/utils/templates.js:120-747 và 340-514. So mọi khuôn trên 3000 seed, cả kết quả lẫn trạng thái RNG.
- [x] T021 [P] [US4] Dùng lại cái có sẵn, kết quả phải giống hệt:
  - `rng` của course.ts thay cho `mulberry` (app/utils/simulate.js:9-12);
  - `formatMoney` thay `money` (templates.js:28, 940);
  - `Tier` lấy từ reward.ts (badges.ts:7, BadgeArt.vue:5);
  - gộp `wrong1`/`wrong2` (bosses.js:9-10);
  - bỏ import trùng `buildLesson` (test/reward.test.ts:4-6).
- [x] T022 [US4] KIỂM D2

### D3 Thống kê admin

- [x] T023 [P] [US4] server/utils/analysis.js:
  - bỏ `corr` (:51-56), `median` (:30) và `num` (:29, 164), import từ research.js (hết cảnh báo "Duplicated imports median");
  - dùng `Map.groupBy` (:44-45, 96-97, 121-122, và pretest.ts:125-129);
  - `players` nhóm một lần (:59-88);
  - bỏ re-export thừa (:15) và dòng 3 của bktParams.ts.
  - Ghi chú: không dùng `Map.groupBy` (chưa kiểm được bản Node trên Vercel), thay bằng `groupBy()` trong analysis.js; nhãn tuổi/dạng câu chuyển sang app/utils/bkt.js để admin dùng chung.
- [x] T024 [P] [US4] server/utils/datasets.js: thêm helper `str()` cho 14 cột chuỗi
- [x] T025 [P] [US4] app/pages/admin/index.vue:
  - bỏ CSS chết `.tests`, `.answers` (:426-427);
  - `stats` đổi tên thành `s` (:30);
  - `AGE`/`KIND_NAME` dùng chung nhãn ở app/utils/bkt.js;
  - gộp `pct` cho `:fmt`;
  - bỏ tab `'ks'`;
  - app/components/AdminChart.vue:82 bỏ `position: relative` thừa.
- [x] T026 [US4] KIỂM D3 (test/research.test.ts khớp số scipy, ảnh admin)

### D4 Màn chơi

- [x] T027 [US4] app/pages/choi.vue:
  - ô `.stat` dùng `v-for` (:405-418);
  - gộp nút "Về trang trước" (:448-458);
  - lời chào vẹt dùng `vetSay` (:132-138);
  - `logSession(outcome)` và `endRun()` (:286-350);
  - bỏ class chết `chk`, `main`, `small`;
  - easing viết tay đổi sang `var(--ease)`.

  Giữ tên `onAnswer`, `fb`, `over`, `item` và các selector bot dùng.
- [x] T028 [P] [US4] CSS lặp:
  - CallScreen.vue:113-127 gộp vào rule gốc;
  - QCall.vue:110-112 gộp; bỏ `import QCall` thừa ở PirateAttack.vue:6;
  - QHotspot.vue: bỏ `.log` + media thừa (:74-95), `grade()` dùng `picks` (:19-24);
  - PhoneScene.vue: bỏ `.sms` thừa (:167), gộp `.gbody` (:157/199);
  - `attr()` trả luôn `class`/`onClick`/`onKeydown` (:72-139, đồng thời sửa phím Enter ở :135).
- [x] T029 [P] [US4] Keyframe chung trong app/assets/main.css:
  - fade, `slideUp`, `e-rise`, khung nền "biển đêm" dùng chung cho BoostScreen/LevelUp;
  - gộp `.qa` (:164/171);
  - bỏ `.sr-only` nếu không ai dùng;
  - bỏ `.btn.shine::after` bị đè (:115);
  - gộp khối biến màu tối nếu ảnh vẫn khớp.
- [x] T030 [P] [US4] Guard thừa và export chết:
  - bỏ `import.meta.client` ở useMastery:11-14, VetChat:16-21, useStore:60/64, StreakFire:8, PirateAttack:19, SiteStats:9;
  - VetChat `clear()` viết thẳng vào template;
  - `boostLabel` dùng chung cho BoostChip.vue:4 và StatChips.vue:19;
  - bỏ export chết `flush`, `decisionsOf`, `RunStart`, `Graded`.
- [x] T031 [US4] KIỂM D4

### D5 Trang

- [x] T032 [US4] Tạo app/components/PageHead.vue (header, vẹt, VetSay tuỳ chọn, CSS chung), thay bản chép ở ho-so.vue, thu-thach.vue, hang-ngay.vue, xep-hang.vue. `.page` chuyển lên main.css.
- [x] T033 [P] [US4] Bỏ khối reduced-motion trùng main.css: gioi-thieu.vue:491-494, Landing.vue:426-428, SiteStats.vue:85, GameGate.vue:204, AccountCard.vue:141, ho-so.vue:278, BadgeArt.vue:191, pre-test.vue:355
- [x] T034 [P] [US4] Dọn GameNotify.vue:
  - vòng `rest` không chạy (:43-48);
  - gọi thẳng `finish` (:100-102);
  - rút gọn `resolve` (:68-72);
  - bỏ key `'ShopVui'` (:112);
  - gộp rule (:202-203, 217-219).

  Và GameGate.vue:115-116 đổi sang `v-for` bánh xe.
- [x] T035 [P] [US4] CSS, icon và mã chết:
  - CSS: `a.btn` lặp (gioi-thieu.vue:334, giai-lao.vue:84, RightRail.vue:61); `.card` ở RightRail (:56-60); `.wrap` ở StatChips (:67-98); `field-*` và `.lead` ở AccountCard (:114-134); `html{scroll-behavior}` chết và rule bị đè ở Landing (:246, 405);
  - icon chết `snow`, `volume`, `pause`, `addfriend` ở Icon.vue;
  - Landing tự điều hướng (Landing.vue:5-198, ve-cybersafe.vue, index.vue:80);
  - `--flame-ink` ở main.css;
  - gộp `.sk`, `.badge.on`, `--tl` ở ho-so.vue;
  - `.bubble-leave-to` và `node()` ở index.vue (:14-15, 226-227);
  - `useMedia` ở Landing.vue:66-67 và gioi-thieu.vue:15-18;
  - `miss` ở pre-test.vue:58-61.
  - Ghi chú: `--flame-ink` không còn ở main.css (chỉ choi.vue dùng, giữ); ho-so `--tl` trên `.badge` không phần tử nào đọc nên bỏ, `.tier` luôn có lớp bậc.
- [x] T036 (bỏ qua) [US4] `useRive` dùng chung cho PathScene.vue và PirateShip.vue. Chỉ giữ nếu ảnh khớp và hoạt ảnh vẫn chạy khi kiểm bằng mắt; không thì bỏ đợt này.
  - Bỏ: PathScene tải theo cuộn (IntersectionObserver, huỷ khi ra xa), PirateShip tải ngay và có `mood`/`hit`; gộp chỉ bớt vài dòng, còn ảnh chụp không kiểm được vì canvas bị che.
- [x] T037 [US4] KIỂM D5
  - `npm test` 56/56, `npm run check`, build qua; 10.487 dòng. So ảnh: 217/223 giống hệt. 4 ảnh lệch 178 điểm ảnh ở hình đại diện `<img>` cạnh câu (QCall, máy tính; D5 không đổi CSS màn rộng của QCall), xem ở T042. Thiếu/thừa ảnh do kịch bản bấm trượt (`Element is not visible`), lần này ở phone:on-tap, ở bản gốc là desktop:bai-1-2.

## Phase 7: US5 Sửa lỗi audit (P2)

- [x] T038 [P] [US5] `itemOf` trả `null` với mã ải trùm ngoài phạm vi (app/utils/lessons.ts:125-137), kèm test `buildPractice(['boss1-5'])` không ném lỗi
- [x] T039 [P] [US5] Thêm `localLimit(event, 'pirate', 60, 60_000)` ở server/api/run/pirate.post.ts; test vé dùng hai lần chỉ thành công một lần (sau T013)
- [x] T040 [P] [US5] Các lỗi nhỏ ở trình duyệt:
  - ho-so.vue:8 đổi `s` sang `computed`, để cài đặt có tác dụng ngay sau khi đăng nhập;
  - VetChat.vue:25 bọc `setItem` trong try/catch;
  - admin/index.vue: gỡ trình nghe phím khi rời trang (:65/129), sửa hàm so sánh của cột Cảnh báo (:61), thêm nhãn `notify`.
- [x] T041 [P] [US5] Lỗi giao diện người dùng đã chọn sửa:
  - choi.vue:320: Thời gian tính tới lúc bài kết thúc;
  - GameNotify.vue:166-167: tin thật hiện khiên xanh;
  - RightRail.vue: thẻ thông tin không có con trỏ tay, không lún;
  - RightRail.vue:9: mẹo đổi theo ngày giờ Việt Nam.
- [x] T042 [US5] KIỂM D6: ảnh lệch chỉ ở các chỗ của T040/T041, xem từng ảnh
  - 206/223 giống hệt; 17 ảnh lệch đều là chữ số ô Thời gian ở màn kết (vd 0:24 → 0:18, 0:37 → 0:28: bỏ thời gian màn chúc mừng). 4 ảnh lệch hình đại diện ở D5 không lặp lại (lệch ngẫu nhiên lúc giải mã ảnh). Con trỏ và hiệu ứng lún của thẻ cột phải không chụp được, kiểm bằng CSS; mẹo theo ngày: đồng hồ giả 09:00 giờ VN cùng ngày UTC nên ảnh không đổi.

## Phase 8: Polish

- [x] T043 Playtest: Playwright khổ iPhone 14 Pro Max và máy tính (thắng, thua, vỡ kính, sửa sai); Safari thật qua mcp-safari; không có lỗi JS
  - Playwright WebKit, máy chủ và đồng hồ thật, khổ iPhone 14 Pro Max và 1440×900: 10 trang, đổi bộ màu ở Hồ sơ (có tác dụng ngay); bài 1-0 thua (vỡ kính) → Sửa sai; 1-4 thắng (máy tính), thua → Sửa sai (điện thoại); ải trùm 1-11 thắng; Một mạng thua. Không lỗi JS, không console.error, máy chủ không trả ≥ 500. Safari thật (mcp-safari, tab chạy nền): màn chơi và 9 trang mở được, console sạch. Hai lần kẹt đầu do kịch bản (bấm nút vừa biến mất; luôn chọn A ở cuộc gọi), không phải lỗi app.
- [x] T044 Đo `measure.mjs` lần cuối, ghi số trước/sau vào HANDOVER.md; chạy `graphify update .`
  - 10.701 → 10.490 dòng (−2%), 756,2 → 744,3 KB; đã ghi HANDOVER; `graphify update .` đã chạy.
- [x] T045 Dọn: không còn plugin zz-autolose trong app/plugins; tắt máy chủ dev, máy chủ cổng 3001 và simulator; cập nhật HANDOVER.md (mốc đổi luật quay lại 2026-12-11 cho báo cáo nghiên cứu)
  - app/plugins chỉ còn account, pwa, visit; đã tắt máy chủ dev 3000, 3005 và simulator; HANDOVER có mốc 2026-12-11.

## Dependencies

- Phase 1–5 xong trước. D1 → D6 chạy tuần tự, vì mỗi đợt so ảnh với cùng bộ mốc.
- Trong một đợt, các task [P] sửa file khác nhau nên làm song song được.
- T039 cần T013. T041 và T040 đổi ảnh có chủ đích nên làm sau D1–D5, để các đợt dọn được so trên ảnh y nguyên.

## Implementation Strategy

MVP là US1–US3, đã xong. Tiếp theo dọn mã từng đợt; đợt nào làm ảnh lệch mà không sửa được thì bỏ thay đổi đó. Cuối cùng sửa lỗi audit và playtest.

## Phase 9: Convergence

- [x] T046 Đo 8 ván thua liên tiếp trong cùng một trang (khổ iPhone 14 Pro Max, có vỡ kính): số nút DOM và bộ nhớ JS sau mỗi ván (đã gom rác) không tăng dần per US2/AC3 (partial)
  - Chromium (CDP: gom rác rồi đọc `Nodes`, `JSHeapUsedSize`), khổ iPhone 14 Pro Max, chế độ Một mạng, 8 ván thua có vỡ kính, đi lại trong app (Về trang trước → Thử thách → Một mạng), cùng một trang suốt 8 ván. Nút DOM (kể cả nút tách khỏi cây) đứng yên 550–700, `.break` gỡ sạch mỗi ván, không lỗi JS. Heap JS 5,6 → 7,2 MB, mức tăng nhỏ dần; bản gốc HEAD đo cùng lúc cũng 5,65 → 7,10 MB, nên không do đợt này. (Nút "Chơi lại" tải lại trang, như bản gốc.)
- [x] T047 RightRail.vue:9 tính ngày của mẹo bằng `today()` (app/utils/reward.ts:34) thay cho hằng số +7 giờ lặp lại; thêm test ranh giới 7 giờ sáng cho `today()` per US5 acceptance, Constitution I, VI (partial)
  - `tip` dùng `Date.parse(today(Date.now())) / 864e5`, so với cách cũ khớp ở mọi giờ thử; test "ngày tính theo giờ Việt Nam" trong test/reward.test.ts (hỏng nếu `today()` bỏ +7 giờ). `npm test` 57/57.
