# Tasks: Lộ trình 12 nút và cảnh Rive (đợt 1)

## Phase 1: Lộ trình có phiên bản (US1, US2, US3)
- [X] T001 [US1] `app/utils/course.ts`: `COURSES`, `courseOf`, `lessonStatus(..., cv)`, `totalLessons(cv)`, `migrateCourse(done)`
- [X] T002 [US2] Test `test/course.test.ts`: chuyển đổi đúng mọi 64 tổ hợp tiến độ v1 một chương (không mất bài, trùm xong → cả chương), chạy một lần; lessonStatus v2
- [X] T003 [US1] `app/utils/lessons.ts` `buildLesson(..., cv)` dùng bảng dạng theo phiên bản; `scripts/check-data.mjs` dựng đủ bài v1 và v2
- [X] T004 [US3] `server/utils/runs.ts`/`pirate.ts`: `courseVersion(uid)`, `ensureCourse(p, v)`; dùng ở `server/api/run/index.post.ts`, `server/api/me/progress.get.ts`, `server/api/badges.get.ts`; test tài khoản thực nghiệm luôn v1
- [X] T005 [US1] Giao diện: `app/pages/index.vue`, `app/pages/choi.vue`, `app/pages/ho-so.vue` dùng `courseOf(state.cv)`; `app/composables/useStore.ts` khách tự chuyển sang v2
## Phase 2: Cảnh Rive (US4)
- [X] T006 [US4] `scripts/rive-kit.mjs` (tách từ make-pirate-riv: ghi SVG song song, khối sáng/tối)
- [X] T007 [US4] `scripts/make-scenes-riv.mjs`: 24 cảnh → `public/scenes/*.riv|svg`
- [X] T008 [US4] `app/components/PathScene.vue` thay bằng canvas Rive lười tải; `index.vue` 4 cảnh/chương
- [ ] T009 [US4] Điểm dừng: người dùng duyệt hình 24 cảnh
## Phase 3: Kiểm chứng
- [X] T010 Bot chơi lộ trình v2 chương 1 trọn 12 nút (khách); tài khoản thực nghiệm thấy 6 nút; tài khoản cũ được chuyển đổi
- [X] T011 Safari máy tính + 390px: fps lộ trình, không tràn; `npm test`, `npm run check`, build, links; HANDOVER
