# HANDOVER – CyberSafe (tinh-tao)

## Đã làm (2026-12-03)
- Mid-test và Post-test thật, theo file "Midtest/Post-test (Phuc Duc Anh commented).docx" thầy Phạm Phúc Đức Anh gửi qua mail.
  - Phần khảo sát giống hệt Pre-test, chỉ KT1–KT15 khác. Câu hỏi: `app/data/kt-mid-post.json`. Đáp án chỉ ở server: `server/utils/pretest.ts` (KEY_MID, KEY_POST).
  - Lịch: Mid mở sau 7 ngày (`MID_DAYS`), Post sau 14 ngày (`GAP_DAYS`), tính từ lúc nộp Pre. Vào trễ quá 14 ngày thì làm Mid rồi làm tiếp Post.
  - Tài khoản cũ: không cần chuyển dữ liệu, hạn tính từ `submittedAt` của Pre đã lưu. Bài Post nộp trước bản này là đề giữ chỗ (không có `ver`), không được tính; người đó phải làm lại Post bằng đề thật, bài cũ cất ở `pt-old:post:<uid>`. Bản nháp Post trên máy đổi khóa (`…:post-2`).
- Admin tab "Pre / Mid / Post": ô đếm (tới hạn, đang trễ, số ngày thực tế), biểu đồ, thống kê mô tả, ANOVA đo lặp (+ Greenhouse–Geisser, η²p), t cặp ba cặp (KTC 95%, d, Bonferroni), Wilcoxon (z, r), Cronbach α / KR-20, phân tích câu KT. Chỉ tính tài khoản đang đồng ý nghiên cứu. Logic: `server/utils/pretest-stats.ts`, công thức: `server/utils/research.js` (test đối chiếu số của scipy/pingouin trong `test/research.test.ts`).
- Admin tab "Giải thích": `app/components/AdminGlossary.vue`, giải thích mọi số liệu ở các tab và cách báo cáo.
- File xuất SPSS/Excel/CSV thêm cột `_mid`.
- Thống kê số người chơi đã có sẵn ở tab Tổng quan.

## Lệnh
- `npm test`, `npm run check`, `npx nuxt build`.
- Deploy: push `main` lên GitHub `ducna2010vn-afk/tinh-tao`, Vercel tự build (project `tinh-tao`, team ducanh14).
- Thử trên máy với dữ liệu giả: script seed trong scratchpad phiên 2026-12-03 (không lưu repo); dữ liệu nằm ở `.data/kv` (đã gitignore). Bản build đặt cookie Secure nên Safari trên http://localhost không đăng nhập được, dùng `nuxt dev`.

## Lưu ý
- Repo private của tài khoản gh `ducna2010vn-afk`; remote có credential helper lấy token bằng `gh auth token -u ducna2010vn-afk`.
- Chưa có nhóm đối chứng: ghi giới hạn này khi báo cáo (tab Giải thích có mục "Nên báo cáo thế nào").
