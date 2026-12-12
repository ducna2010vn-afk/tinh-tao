# Implementation Plan: Tối ưu lượt gọi máy chủ để chạy trên gói miễn phí

**Branch**: `004-toi-uu-goi-may-chu` (làm trên `main`) | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

## Summary

Máy chủ chịu được 2000 người cùng lúc; thứ hỏng trước là hạn mức gói free. Kế hoạch: bỏ lệnh kho thừa trên đường chơi (đọc tài khoản mỗi câu, đọc rời từng khoá, giới hạn tần suất qua kho), bỏ quét toàn kho ở bảng xếp hạng (ZSET theo ngày), gộp nhật ký vào lần kết thúc bài, gộp ba lần gọi lúc mở app thành một, đệm CDN cho số liệu công khai, đổi đăng ký sang tên + mật khẩu (bỏ thư), đặt `thinkingLevel: low` và dùng lại tình huống hải tặc để ít gọi Gemini. Đo bằng benchmark lưu trong `scripts/bench/`.

## Technical Context

**Language/Version**: TypeScript, Nuxt 4 SPA + Nitro (preset Vercel, vùng sin1), Node 24 ở máy
**Storage**: Upstash Redis qua `unstorage` (kho `data`) + `@upstash/redis` trực tiếp (`kv` trong `server/utils/guard.ts`)
**Testing**: `npm test` (node --test, giả `useStorage` trong test), `npm run check`, `npx nuxt build`, benchmark `scripts/bench/`
**Target Platform**: Vercel Hobby (Fluid compute), trình duyệt điện thoại và máy tính
**Constraints**: Upstash free 500K lệnh/tháng, 10 GB băng thông, 250 MB; Vercel Hobby 1M lần gọi, 4 giờ CPU; Resend free 100 thư/ngày; Gemini free
**Scale/Scope**: ≥500 người chơi cùng lúc, mỗi người một mạng riêng

## Constitution Check

| Nguyên tắc | Đánh giá |
|---|---|
| I. Dùng lại, nhỏ nhất | Không thêm thư viện. Dùng lại `localLimit`, `getMany`, `kv`, `useSession`, `board`/`inPeriod`, `testStatus` (tách phần tính khỏi phần đọc). Bỏ thu nhỏ bản ghi lượt (R4) vì không cần. |
| II. Máy chủ giữ đáp án | Giữ nguyên: lượt vẫn ở kho, mỗi câu vẫn chấm ở máy chủ. Kiểm chủ lượt bằng uid trong cookie đã ký (niêm phong bằng `sessionPassword`), không tin số liệu trình duyệt. Gemini vẫn qua máy chủ, có giới hạn theo người và theo ngày. |
| III. Nội dung an toàn | Tình huống hải tặc dùng lại là bản đã qua kiểm tra tự động lúc sinh; không thêm đường hiển thị nội dung AI chưa kiểm. |
| IV. Không lệch số liệu | Không đổi luật chơi hay trải nghiệm nhóm thực nghiệm. Nhật ký mới vẫn đủ trường cũ; trang admin đọc cả khoá cũ `events:*` lẫn danh sách mới `ev:<ngày>` nên không phải chuyển dữ liệu, không thể mất dòng. Chặn chơi khi chưa làm khảo sát vẫn kiểm ở máy chủ lúc bắt đầu bài. |
| V. Ít chữ | Form tạo tài khoản bớt bước (bỏ nhập mã). |
| VI. Kiểm chứng | Test mới cho: tên đăng nhập, bảng xếp hạng ZSET, kho hải tặc, gộp nhật ký vào kết thúc bài. Benchmark trước/sau. Xem giao diện đăng nhập trên Safari. |

Không có vi phạm cần giải thích.

## Project Structure

### Documentation (this feature)
```
specs/004-toi-uu-goi-may-chu/
├── spec.md, plan.md, research.md, data-model.md, quickstart.md
├── contracts/api.md
└── tasks.md
```

### Source Code (chỉ file đụng tới)
```
server/plugins/storage.ts            scanCount
server/utils/users.ts                sessionUid, loadAccount (MGET), tên đăng nhập, publicUser
server/utils/pretest.ts              statusOf (tính từ dữ liệu đã đọc), testStatus dùng lại
server/utils/rank.ts                 ZSET ngày, ZUNION tuần/tháng, nạp dữ liệu cũ một lần, payRanks đọc ZSET
server/utils/store.ts                appendEvents → RPUSH ev:<ngày>; readEvents đọc cả cũ lẫn mới
server/utils/events.ts (mới)         làm sạch dòng nhật ký (tách từ events.post.ts) để run/end dùng lại
server/utils/pirate.ts               kho tình huống dùng chung, thinkingLevel
server/api/run/*.post.ts             sessionUid, MGET, GETDEL, localLimit, nhật ký kèm end, ZINCRBY
server/api/session.get.ts (mới)      tài khoản + tiến độ + khảo sát + đếm lượt ghé
server/api/auth/register.post.ts (mới), login.post.ts, code.post.ts, complete.post.ts
server/api/{events,rank,stats,bkt,badges,chat}… và me/*
app/composables/useAccount.ts, useStore.ts, useRun.ts, usePretest.ts
app/components/AccountCard.vue, SiteStats.vue; app/plugins/visit.client.ts (xoá)
nuxt.config.ts                       geminiChatModel, cache file tĩnh
scripts/bench/                       mock-upstash.mjs, players.mjs, run.sh
test/*.test.ts                       test mới
```

## Thiết kế theo giai đoạn

Chi tiết lý do ở [research.md](research.md), khoá kho ở [data-model.md](data-model.md), API đổi ở [contracts/api.md](contracts/api.md).

**GĐ0**: `scanCount: 1000` cho driver (R1). Trần nhật ký chung 30 MB → 8 MB/ngày (R8). Trần gửi mã 500 → 90/ngày (Resend 100).

**GĐ1 (kho)**:
1. `sessionUid(event)`: uid từ cookie đã ký, không đọc kho. Dùng ở answer, step, next, end, pirate, pirate-step, events, rank (R2).
2. `loadAccount(uid)`: một MGET `users`, `prefs`, `pt:pre|mid|post`; `statusOf()` tính trạng thái khảo sát từ dữ liệu đó. Dùng ở bắt đầu bài, session, badges, me/progress (R3).
3. Bắt đầu bài: MGET (kèm `pirate:<uid>`) → SET nhịp hải tặc → SET lượt. End: GETDEL trước, sai chủ thì ghi trả (R3).
4. Giới hạn tần suất: `localLimit` cho run, run-end, events, progress, bkt, use; `rateLimit` (kho) chỉ còn đăng nhập, tạo tài khoản, mã, chat, sinh hải tặc (R5).
5. Bảng xếp hạng: `ZINCRBY lb:<ngày>` khi KN ngày tăng (end, use), `HSET lb:names`; đọc tuần/tháng bằng `ZUNION … WITHSCORES` (1 lệnh), đệm 30 giây mỗi instance; hạng của mình lấy từ tiến độ mới nhất như cũ; nạp dữ liệu cũ một lần có khoá NX (R6).
6. Nhật ký: trình duyệt gửi phần chưa gửi kèm `run/end`; máy chủ làm sạch bằng cùng hàm, `RPUSH ev:<ngày>`; bỏ gửi giữa bài (R7).

**GĐ2 (Vercel)**: `GET /api/session` thay `auth/me` + `me/progress` + `visit` + `pretest` lúc mở app; đăng nhập trả kèm tiến độ và khảo sát (R9). `Cache-Control: public, s-maxage=60, stale-while-revalidate=600` cho `stats`, `bkt` (R10). Trang giới thiệu hỏi số liệu một lần. Cache file tĩnh trong `public/` một ngày.

**GĐ3 (dịch vụ ngoài)**: tên + mật khẩu (R11). Gemini: `thinkingLevel: low` cho chat và hải tặc, model chat tách cấu hình `NUXT_GEMINI_CHAT_MODEL`, chat giữ 6 lượt gần nhất (R12). Kho hải tặc dùng chung theo nhóm thủ đoạn + tuổi (R13).

**Kiểm**: chép benchmark vào `scripts/bench/`, sửa bot theo luồng mới; chạy 500/1000/2000 so với số trước. `npm test`, `npm run check`, build, Safari (đăng nhập, tạo tài khoản, chơi một bài, xếp hạng).

## Complexity Tracking

Không có.
