# Tasks: Tối ưu lượt gọi máy chủ

Plan: [plan.md](plan.md). Lý do từng quyết định: [research.md](research.md) (R1–R13).

## Phase 1: Đo được (FR-016)
- [x] T001 Chép `mock-upstash.mjs`, `players.mjs`, `run.sh` từ scratchpad vào `scripts/bench/`; mock hỗ trợ thêm ZSET (`zincrby zadd zrange zunion zscore`), HASH (`hset hmget hget`), LIST (`rpush lrange llen`), `srandmember`, `expire` trên mọi kiểu; ghi kết quả vào `scripts/bench/out/` (gitignore); in `cmdsPerLesson`, `bytesPerLesson`, `callsPerLesson`
- [x] T002 Bot theo luồng mới: `GET /api/session?v=1` thay visit + me + progress; nhật ký gửi kèm `run/end`; một phần bot tạo tài khoản bằng `register`, phần còn lại đăng nhập email (tài khoản cũ seed sẵn) hoặc bằng tên

## Phase 2: GĐ0 sửa nhanh
- [x] T003 [P] `server/plugins/storage.ts`: `upstash({ url, token, scanCount: 1000 })` (R1)
- [x] T004 [P] `server/api/events.post.ts` + chỗ ghi nhật ký mới: trần chung 8 MB/ngày, mỗi IP 2 MB/ngày (R8)
- [x] T005 [P] `server/api/auth/code.post.ts`: trần chung 90 thư/ngày

## Phase 3: GĐ1 kho (US1, US2, US5)
- [x] T006 `server/utils/users.ts`: `sessionUid(event)`; `loadAccount(uid, extra?)` một MGET `users, prefs, pt:pre|mid|post` (+ khoá thêm); `server/utils/pretest.ts`: `statusOf(prefs, pre, mid, post)` thuần, `testStatus` gọi lại (R2, R3)
- [x] T007 `server/api/run/index.post.ts` + `server/utils/pirate.ts` (`schedulePirate` nhận nhịp đã đọc): MGET một lần, `localLimit` (R3, R5)
- [x] T008 [P] `answer.post.ts`, `step.post.ts`, `next.post.ts`, `pirate.post.ts`, `pirate-step.post.ts`: `sessionUid` thay `sessionUser` (pirate dùng `loadAccount` khi cần trạng thái khảo sát)
- [x] T009 `server/api/run/end.post.ts`: GETDEL trước, sai chủ/rương nhanh thì SET trả; `loadAccount` một lần; `localLimit`; nhận `events` (T013); ghi bảng điểm (T011)
- [x] T010 [P] `rateLimit` → `localLimit` ở `me/progress.put.ts`, `me/use.post.ts`, `bkt.get.ts`, `help/index.post.ts` nếu chỉ chống spam (R5)
- [x] T011 `server/utils/rank.ts`: `addXp(uid, name, before, after)` (ZINCRBY + EXPIRE + HSET lần đầu trong ngày), đọc ZSET/ZUNION, đệm 30 s, nạp dữ liệu cũ một lần có khoá; `payRanks` đọc ZSET; `rank.get.ts` hạng của mình từ tiến độ mới; `use.post.ts`, `end.post.ts` gọi `addXp`; `progress.put.ts` cập nhật `lb:names` khi đổi viết tắt (R6)
- [x] T012 Test `test/rank.test.ts`: bảng ZSET khớp `board()` cũ trên cùng dữ liệu (ngày, tuần, tháng, bằng KN xếp theo tên), nạp dữ liệu cũ, trao thưởng không trùng
- [x] T013 `server/utils/events.ts`: `cleanEvents(body, uid)` tách từ `events.post.ts`; `server/utils/store.ts`: `appendEvents` → `RPUSH ev:<ngày>`, `readEvents` đọc `events:*` cũ + `ev:*` (LRANGE lô 1000) (R7)
- [x] T014 Test `test/events.test.ts`: dòng nhật ký qua end và qua events giống nhau; `readEvents` trả đủ dòng cũ + mới
- [x] T015 Client `app/composables/useRun.ts` + `useStore.ts`: gửi phần nhật ký chưa gửi kèm end (chỉ khi đồng ý), tăng `sent` khi thành công; bỏ gửi mỗi 10 quyết định

## Phase 4: GĐ2 Vercel (US4)
- [x] T016 `server/api/session.get.ts`: user + progress (+ prefs) + pretest + `payRanks` + `?v=1` đếm lượt ghé; `app/composables/useAccount.ts` `init()` dùng nó, PUT chỉ khi khác; `usePretest` nhận trạng thái có sẵn; xoá `app/plugins/visit.client.ts`
- [x] T017 [P] `stats.get.ts`, `bkt.get.ts`: `Cache-Control: public, s-maxage=60, stale-while-revalidate=600`; `SiteStats.vue` hỏi một lần (R10)
- [x] T018 [P] `nuxt.config.ts` routeRules: cache một ngày cho `/scenes/**`, `/sounds/**` và hình trong `public/` (kiểm thư mục thật)

## Phase 5: GĐ3 dịch vụ ngoài (US3, US6)
- [x] T019 `server/utils/users.ts`: `loginKey`, `validName`, `nameUid`, `ensureNameIndex()` (nạp tài khoản cũ một lần, trùng → `!`); `server/api/auth/register.post.ts`; `login.post.ts` nhận tên; `code.post.ts` chỉ gửi cho email có tài khoản; `complete.post.ts` chỉ đặt lại mật khẩu (R11)
- [x] T020 Test `test/account.test.ts`: chuẩn hoá tên, tên trùng (cả hoa thường), tên trùng ở tài khoản cũ → `!`, đăng nhập bằng tên/email, gửi mã email không có tài khoản không tạo mã
- [x] T021 `app/components/AccountCard.vue` + `useAccount.ts`: tab Tạo tài khoản = Tên + Mật khẩu một bước; Đăng nhập "Email hoặc tên"; Quên mật khẩu chỉ email; dưới tên hiện email nếu có
- [x] T022 Gemini: `thinkingConfig: { thinkingLevel: 'low' }` ở `chat.post.ts` và `pirate.ts`; `geminiChatModel` trong `nuxt.config.ts`; chat 6 lượt (R12)
- [x] T023 ~~kho tình huống dùng chung `pirate:pool:*`~~ đã gỡ theo yêu cầu (hải tặc luôn sinh mới); thay bằng bộ định tuyến khoá Gemini `server/utils/gemini.ts`, test `test/gemini.test.ts`

## Phase 6: Kiểm
- [x] T024 `npm test`, `npm run check`, `npx nuxt build`, `python3 -I _tools/links.py`
- [x] T025 Benchmark 500/1000/2000 so với số gốc; ghi bảng vào HANDOVER
- [x] T026 Safari (mcp-safari) trên bản build: tạo tài khoản bằng tên, đăng xuất, đăng nhập bằng tên và email (tài khoản seed), chơi một bài, xem xếp hạng, trang giới thiệu; khổ điện thoại và máy tính
- [x] T027 `graphify update .`; cập nhật `docs/_shared/van-hanh.md` (lệnh benchmark), HANDOVER

## Thứ tự
T001–T002 trước để đo; T003–T005 độc lập; T006 trước T007–T011, T016, T019; T013 trước T009, T015; T011 trước T012; T019 trước T020–T021.

## Phase 7: Convergence

- [ ] T028 Đưa số lệnh Upstash mỗi bài từ ~27 xuống ≤ 15: riêng mỗi câu trả lời đã tốn một GET + một SET lượt (~8 câu/bài ≈ 16 lệnh), nên phải đổi cách lưu lượt (ví dụ trạng thái lượt niêm phong gửi về client, kèm chống nộp lại); cần người dùng chốt vì đụng chống gian lận, theo SC-003 (partial)
- [ ] T029 Chơi thử trên điện thoại và máy tính ở bản preview Vercel (https): tạo tài khoản bằng tên, đăng nhập bằng email/tên, chơi hết một bài, xem xếp hạng, xem form tài khoản mới, theo SC-008 (partial)
