# Implementation Plan: Hải tặc tấn công

**Branch**: `001-hai-tac-tan-cong` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/001-hai-tac-tan-cong/spec.md`

## Summary

Giữa một bài thường, máy chủ (đã quyết định từ lúc tạo lượt) cho hải tặc tấn công sau một câu. Trong lúc hoạt cảnh Rive tàu hải tặc lướt vào, máy chủ gọi Gemini sinh một tình huống rẽ nhánh mới theo nhóm thủ đoạn yếu nhất, kiểm ba lớp an toàn, giữ đáp án và chấm từng lựa chọn. Thắng được 30 KN tính lúc kết thúc lượt; thua không mất tim. Tài khoản đang thực nghiệm không bao giờ gặp. Giao diện dùng lại `QCall.vue` trong lớp phủ chủ đề hải tặc. Chi tiết quyết định ở [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript/JavaScript, Node 24, Vue 3 (Nuxt 4 SPA) + Nitro
**Primary Dependencies**: có sẵn: `@rive-app/canvas-lite`, `@upstash/redis`; Gemini qua `fetch` REST (không thêm gói)
**Storage**: unstorage `data` (Redis trên Vercel, `.data/kv` ở máy): `runs:<id>` (thêm `pirate`), khoá mới `pirate:<uid|g:ip-hash>`
**Testing**: `node --test test/*.test.ts` (`npm test`), `npm run check`, Safari qua mcp-safari
**Target Platform**: trình duyệt máy tính và điện thoại; Vercel serverless (giới hạn thời gian hàm đủ cho 6 giây chờ Gemini)
**Project Type**: web app (một repo, `app/` + `server/`)
**Performance Goals**: tình huống sẵn sàng ≤ 4 giây từ lúc bắt đầu hoạt cảnh (hoạt cảnh ~2,5 giây che phần chờ); hoạt cảnh ≥ 55 fps
**Constraints**: hạn mức Gemini 5/người/ngày, 500/ngày toàn hệ thống; file `pirate.riv` ≤ 60 KB
**Scale/Scope**: vài trăm người chơi; trung bình 1 lần gọi Gemini mỗi ~5 bài

## Constitution Check

| Nguyên tắc | Đánh giá |
|---|---|
| I. Dùng lại, nhỏ nhất | Đạt. Dùng lại `QCall`, `redact`, `callStep`, `rateLimit`, `endRun`, `riv.mjs`, `parrot.mjs`, `currentMastery`, `log`. Không thêm thư viện. Hai API mới vì tình huống không thuộc `run.items` (không được lẫn vào số liệu bài). |
| II. Máy chủ giữ đáp án | Đạt. Quyết định xuất hiện, sinh, chấm, thưởng đều ở máy chủ; khoá Gemini ở máy chủ; có hạn mức. |
| III. An toàn trẻ em | Đạt. Ba lớp (safetySettings, prompt, bộ kiểm có test); không qua thì bỏ lượt. |
| IV. Không lệch nghiên cứu | Đạt. Loại trừ ở máy chủ lúc xếp và lúc sinh; log `type: 'pirate'` tách riêng; tình huống không vào `answers`/`wrong`/BKT. |
| V. Ít chữ | Đạt. Màn hải tặc chỉ có lời thoại, lựa chọn, một câu kết; "KN". |
| VI. Kiểm chứng | Đạt. Test nhịp, bộ kiểm, loại trừ, thưởng; mẫu 30 tình huống cho người duyệt; Safari hai khổ, fps, giảm chuyển động. |

Không có vi phạm; bảng Complexity Tracking để trống. Kiểm lại sau thiết kế: vẫn đạt.

## Project Structure

### Documentation (this feature)

```text
specs/001-hai-tac-tan-cong/
├── spec.md, plan.md, research.md, data-model.md, quickstart.md
├── contracts/api.md
├── checklists/requirements.md
└── tasks.md              (bước /speckit-tasks)
```

### Source Code (repository root)

```text
server/
├── utils/pirate.ts           MỚI: nhịp (rollPirate), loại trừ, gọi Gemini, ánh xạ sang Item
├── utils/pirate-guard.ts     MỚI: bộ kiểm an toàn + cấu trúc + độ lệch lựa chọn + so trùng kho (hàm thuần)
├── utils/runs.ts             SỬA: RunRec.pirate
├── api/run/index.post.ts     SỬA: xếp hải tặc cho bài thường, trả `pirate`
├── api/run/pirate.post.ts    MỚI: sinh tình huống
├── api/run/pirate-step.post.ts MỚI: chấm từng lựa chọn
└── api/run/end.post.ts       SỬA: truyền `pirate.won`
app/
├── utils/reward.ts           SỬA: endRun cộng "Hạ hải tặc"
├── composables/useRun.ts     SỬA: pirate(), pirateStep()
├── components/PirateAttack.vue MỚI: lớp phủ: Rive intro → QCall → kết quả
├── components/PirateShip.vue  MỚI: canvas Rive `pirate.riv` (giống Vet.vue), ảnh dự phòng
└── pages/choi.vue            SỬA: sau câu `pirate` thì mở PirateAttack, xong thì đi tiếp
scripts/
├── make-pirate-riv.mjs       MỚI: dựng public/pirate.riv + pirate.svg
├── pirate-art.mjs            MỚI: hình tàu, sóng, phụ kiện hải tặc (theo kiểu parrot.mjs)
└── pirate-sample.mjs         MỚI: sinh 30 mẫu để duyệt
test/pirate.test.ts           MỚI
public/pirate.riv, pirate.svg MỚI
```

**Structure Decision**: giữ cấu trúc Nuxt có sẵn; mã hải tặc ở máy chủ tách hai file (`pirate.ts` có I/O, `pirate-guard.ts` thuần để test).

## Thứ tự làm (gợi ý cho /speckit-tasks)

1. **Bộ kiểm + nhịp (thuần, test trước)**: `pirate-guard.ts`, `rollPirate`, loại trừ, test.
2. **Máy chủ**: RunRec, `index.post.ts`, `pirate.post.ts` (Gemini + guard), `pirate-step.post.ts`, `end.post.ts` + `endRun`. Thử bằng `curl` với `PIRATE_FORCE=1`.
3. **Đồ hoạ**: `pirate-art.mjs` + `make-pirate-riv.mjs`; xem `.riv` trên trang thử tạm; duyệt với người dùng trước khi ghép (điểm dừng vì là phần cảm quan).
4. **Giao diện**: `PirateShip.vue`, `PirateAttack.vue`, ghép `choi.vue`, `useRun`.
5. **Mẫu nội dung**: `pirate-sample.mjs`, người dùng đọc 30 mẫu, chỉnh prompt.
6. **Kiểm chứng**: quickstart đủ bốn mục, HANDOVER.

## Rủi ro

- Gemini trả chậm trên Vercel: giới hạn 6 giây + bỏ lượt; nếu tỉ lệ bỏ > 20% thì cân nhắc sinh ngay khi trình duyệt tới câu `at - 1` (vẫn đúng FR-003 vì đã chắc chắn tấn công).
- Đồ hoạ dựng bằng script có thể chưa đạt mức Duolingo: có điểm dừng duyệt ở bước 3; phương án dự phòng là vẽ lại trong Rive Editor, giữ nguyên tên state machine và input.
- Độ khó "cao nhất" khó đo: dùng tỉ lệ thắng thật sau một tuần (SC-005) để chỉnh prompt và thưởng.

## Complexity Tracking

Không có.
