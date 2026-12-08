# Implementation Plan: Lộ trình 12 nút và cảnh Rive (đợt 1)

**Spec**: [spec.md](spec.md) | **Date**: 2026-12-08

## Summary
Thêm phiên bản lộ trình (`cv`) vào tiến độ: v1 = 6 nút cũ (giữ cho người đang thực nghiệm), v2 = 12 nút. Mọi chỗ dùng `NODES`/`LESSON_KINDS` chuyển sang `courseOf(cv)`. Hàm thuần `migrateCourse(done)` chuyển v1→v2. Cảnh lộ trình: 24 file Rive dựng bằng script dùng bộ dựng chung với tàu hải tặc, component `PathScene.vue` thay ruột SVG bằng canvas Rive lười tải.

## Technical Context
Nuxt 4 + Nitro; `@rive-app/canvas-lite` có sẵn; `scripts/riv.mjs` ghi .riv; không thêm thư viện.

## Constitution Check
| Nguyên tắc | Đánh giá |
|---|---|
| I. Dùng lại | `riv.mjs`, cách tải của `Vet.vue`/`PirateShip.vue`, `buildLesson` giữ nguyên, chỉ đổi bảng dạng câu. |
| II. Máy chủ | Phiên bản lộ trình do máy chủ quyết (theo trạng thái thực nghiệm) khi tạo lượt; kiểm nút hợp lệ theo phiên bản. |
| III. An toàn | Không đổi nội dung. |
| IV. Nghiên cứu | Người đang thực nghiệm giữ v1 (US3), kiểm ở máy chủ. |
| V. Ít chữ | Không thêm chữ. |
| VI. Kiểm chứng | Test chuyển đổi + phiên bản; `npm run check` dựng đủ 72 bài; Safari đo fps lộ trình. |

## Thiết kế
- `app/utils/course.ts`: `COURSES = { 1: { nodes, kinds }, 2: { nodes, kinds } }`, `courseOf(cv)`, `lessonStatus(id, done, loggedIn, cv)`, `migrateCourse(done)` (v1→v2), `totalLessons(cv)`. Giữ export `NODES`/`LESSON_KINDS` = v2 cho chỗ cũ không theo người.
- Bảng dạng v2 (9 bài): nút 0 inbox, 1 hotspot, 2 mixed (branch/choice/order), 4 call, 5 inbox, 6 hotspot, 7 mixed, 9 call, 10 mixed. (Bản đầu có bài trộn mọi dạng ở nút 10 nhưng bộ dựng bài không hỗ trợ, ra 8 câu.)
- Tiến độ: `Progress.cv?: 1 | 2`. Máy chủ: `courseVersion(uid)` = 1 nếu đang thực nghiệm, ngược lại 2; `ensureCourse(p, v)` chuyển đổi khi `p.cv !== v` và v = 2 (một chiều; v1 → không chuyển ngược). Gọi ở `run/index.post.ts`, `me/progress.get.ts`, `badges.get.ts`. Khách: trình duyệt tự chuyển trong `useStore` (khách luôn v2).
- `buildLesson(chapter, index, boss, seed, age, did, cv)` lấy dạng theo phiên bản.
- Cảnh: `scripts/rive-kit.mjs` (bọc createRiv + ghi SVG song song + hình khối có mặt sáng/tối), `scripts/make-scenes-riv.mjs` → `public/scenes/<tên>.riv|svg`. Mỗi cảnh: artboard 160×160, máy trạng thái `Scene` có lớp `idle` lặp và trigger `poke`. `PathScene.vue`: IntersectionObserver dựng/huỷ Rive, ảnh SVG dự phòng.
- 24 cảnh: C1 Ở nhà (nhà, hộp thư, TV phòng khách, bộ phát wifi), C2 Ngân hàng (toà ngân hàng, ATM, két sắt, heo đất), C3 Mua sắm (xe giao hàng, xe đẩy, cửa hàng, hộp quà), C4 Gia đình (khung ảnh gia đình, trường học, điện thoại gọi video, bánh sinh nhật), C5 Mạng xã hội (laptop, ổ khoá, bong bóng chat, ảnh đại diện có tim), C6 Kiếm tiền (biểu đồ, thỏi vàng, cặp hồ sơ, máy tính tiền).

## Rủi ro
- 24 canvas Rive cùng lúc nặng: chỉ dựng khi vào màn (IntersectionObserver, rootMargin 200px), huỷ khi ra xa.
- Chuyển đổi sai làm mất bài: test mọi tổ hợp 2^6 tiến độ một chương.
