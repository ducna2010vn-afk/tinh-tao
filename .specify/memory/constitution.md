<!--
Sync Impact Report
- Version: (template) → 1.0.0
- Principles added: I. Dùng lại cái có sẵn; II. Máy chủ giữ đáp án; III. Nội dung an toàn cho mọi lứa tuổi;
  IV. Không làm lệch số liệu nghiên cứu; V. Ít chữ, viết như người; VI. Kiểm chứng trước khi báo xong
- Sections added: Ràng buộc kỹ thuật; Quy trình làm việc; Governance
- Templates: plan/spec/tasks đọc constitution lúc chạy, không cần sửa
- TODO: không có
-->
# CyberSafe (tinh-tao) Constitution

## Core Principles

### I. Dùng lại cái có sẵn, thay đổi nhỏ nhất
- Mỗi thay đổi MUST là bản nhỏ nhất giải quyết trọn yêu cầu (nguyên tắc ponytail). Không thêm tuỳ chọn, lớp trừu tượng hay code "để sau" không ai yêu cầu.
- MUST dùng lại giao diện đã có: tin nhắn Zalo/SMS trong `PhoneScene.vue`, cuộc gọi trong `CallScreen.vue`/`QCall.vue`, trắc nghiệm trong `QChoice.vue`, vẹt Ớt trong `Vet.vue`. Không viết lại.
- Không thêm thư viện cho vài dòng code. Thư viện mới phải có lý do ghi trong plan.
Lý do: dự án do một học sinh bảo trì; mỗi dòng code thêm là thêm việc giữ gìn.

### II. Máy chủ giữ đáp án và chấm điểm
- Đáp án, lời giải, nhãn thật/lừa MUST chỉ nằm ở máy chủ. Trình duyệt chỉ nhận bản đã giấu đáp án (`redact`), gửi lựa chọn lên để máy chủ chấm.
- KN, level, chuỗi ngày, vật phẩm MUST tính từ các câu máy chủ đã chấm, không tin số liệu trình duyệt gửi lên.
- Mọi lời gọi API trả phí (Gemini) MUST đi qua máy chủ, khoá API không bao giờ xuống trình duyệt, có giới hạn tần suất theo người và theo ngày.
Lý do: có bảng xếp hạng và có số liệu nghiên cứu; chấm ở trình duyệt thì gian lận được.

### III. Nội dung an toàn cho mọi lứa tuổi
- Người chơi có trẻ dưới 13 tuổi. Nội dung hiển thị (kể cả do AI sinh ra) MUST không có: tình dục, tống tiền ảnh nhạy cảm, tự hại, ma tuý, bạo lực chi tiết, cờ bạc hướng dẫn, thù ghét, doạ bắt cóc hay chết chóc với trẻ.
- MUST không dùng tên thật của tổ chức, thương hiệu, người thật, số điện thoại, số tài khoản hay đường link có thể truy cập được.
- Nội dung do AI sinh MUST qua kiểm tra tự động trước khi hiện; không qua thì bỏ, không hiện bản lỗi.
Lý do: đây là sản phẩm giáo dục cho học sinh, thi khoa học kỹ thuật.

### IV. Không làm lệch số liệu nghiên cứu
- Tài khoản đang tham gia thực nghiệm (đã đồng ý nghiên cứu, chưa nộp Post-test đề thật) MUST nhận đúng trải nghiệm đã mô tả trong đề cương. Tính năng mới có thể làm lệch phép đo MUST tắt với nhóm này.
- Chặn chơi khi chưa làm Pre-test/Mid/Post MUST kiểm ở máy chủ, không chỉ ẩn trên giao diện.
- Sự kiện mới MUST ghi log riêng để có thể tách khi phân tích.

### V. Ít chữ, viết như người
- Chữ trên giao diện MUST ít nhất có thể; bỏ chữ thừa. Viết tiếng Việt theo skill humanizer: không gạch ngang dài, không "không phải X mà là Y", không câu chốt sáo rỗng.
- Đơn vị thưởng gọi là "KN", không trộn "XP".

### VI. Kiểm chứng trước khi báo xong
- Logic mới (chấm điểm, thưởng, chọn câu, sinh nội dung) MUST có test trong `test/*.test.ts` chạy bằng `npm test`.
- Dữ liệu MUST qua `npm run check`; bản build MUST qua `npx nuxt build`.
- Giao diện MUST được xem trên trình duyệt thật (Safari qua mcp-safari) ở khổ máy tính và mobile; chữ đạt tương phản WCAG (4.5:1 thường, 3:1 chữ lớn); có cách ứng xử khi bật giảm chuyển động.

## Ràng buộc kỹ thuật

- Nuxt 4 SPA + Nitro, triển khai trên máy chủ QCV bằng Docker từ 16/12/2026 (gắn tag `v…` là deploy, xem `trien-khai/README.md`). Lưu trữ: unstorage driver Upstash, trỏ vào Redis trên máy chủ qua cổng REST `srh`; `.data/kv` khi chạy máy.
- Linh vật Ớt dựng 3D bằng Blender (`scripts/vet3d/`), xuất atlas WebP, chạy bằng khớp canvas `app/utils/vetRig.ts`, có ảnh tĩnh dự phòng; không dùng Rive cho Ớt. Nhân vật phim, tàu cướp biển, cảnh cũ còn dùng Rive cho tới khi được thay.
- AI: Gemini qua `runtimeConfig.geminiApiKey` / `geminiModel`, gọi từ `server/`.
- Không commit `.env`, `.data/`, file báo cáo lỗi có thông tin cá nhân; không sửa file docx báo cáo.

## Quy trình làm việc

- Tính năng và bảo trì lớn đi theo spec-kit: specify → (clarify) → plan → tasks → (analyze) → implement → converge; xong mỗi bước cho người dùng xem.
- Commit theo tên tác giả của dự án, cuối message có dòng Co-Authored-By của Claude. Cuối mỗi việc cập nhật `HANDOVER.md`.

## Governance

- Constitution này đứng trên các thói quen khác của dự án; yêu cầu riêng của người dùng trong phiên vẫn thắng.
- Sửa constitution: ghi lý do, tăng phiên bản theo semver (MAJOR: bỏ/đổi nghĩa nguyên tắc; MINOR: thêm nguyên tắc/mục; PATCH: sửa chữ).
- Mỗi plan MUST có mục "Constitution Check" đối chiếu sáu nguyên tắc; vi phạm phải ghi lý do trong bảng Complexity Tracking.

**Version**: 1.1.0 | **Ratified**: 2026-12-07 | **Last Amended**: 2026-12-22 (người dùng yêu cầu bỏ Rive cho linh vật)
