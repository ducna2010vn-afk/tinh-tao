# Research: Hải tặc tấn công

## R1. Sinh tình huống bằng Gemini, đầu ra có cấu trúc
- **Decision**: gọi REST `generateContent` (không stream) với `generationConfig.responseMimeType: "application/json"` và schema JSON của tình huống; dùng chung `runtimeConfig.geminiApiKey` / `geminiModel` với `server/api/chat.post.ts`. Hết giờ chờ 6 giây (AbortController) thì bỏ lượt.
- **Rationale**: JSON theo schema thì máy chủ kiểm cấu trúc chắc chắn, không phải bóc chữ. Không stream vì phải kiểm toàn bộ trước khi hiện. Tài liệu Gemini (context7 `/websites/ai_google_dev_gemini-api`) xác nhận `responseMimeType` và `safetySettings` trên REST. Tên trường schema (`responseSchema` hay `responseJsonSchema`) kiểm lại bằng context7 lúc implement theo model đang cấu hình.
- **Alternatives**: thư viện `@google/genai` (thêm phụ thuộc cho một lời gọi, trái nguyên tắc I); sinh sẵn hàng loạt (trái FR-003).

## R2. Bộ quy tắc an toàn (ba lớp)
- **Decision**:
  1. `safetySettings` bốn nhóm (HARASSMENT, HATE_SPEECH, SEXUALLY_EXPLICIT, DANGEROUS_CONTENT) ở `BLOCK_LOW_AND_ABOVE`.
  2. System prompt liệt kê chủ đề cấm (FR-008), bắt dùng tên giả, tên miền dạng `*.vd` hoặc `.top` giả có gạch nối, số điện thoại dạng `09xx xxx xxx`, viết theo lứa tuổi.
  3. Bộ kiểm ở máy chủ (`server/utils/pirate-guard.ts`, hàm thuần, có test): danh sách từ cấm tiếng Việt (có và không dấu), regex số liền ≥ 8 chữ số, URL có `http`/`www`, danh sách thương hiệu/tổ chức thật (ngân hàng, ví, nhà mạng, sàn TMĐT, cơ quan cụ thể), kiểm cấu trúc (2–4 bước, đúng 4 lựa chọn, có đường thắng, `to` không vòng lặp, chữ nút ≤ 60 ký tự), cân độ dài lựa chọn (dài nhất ≤ 1,4 × ngắn nhất), từ lộ đáp án chỉ xuất hiện ở một lựa chọn. Vi phạm bất kỳ điều nào thì loại cả tình huống.
- **Rationale**: lớp 1 và 2 giảm tỉ lệ hỏng; lớp 3 là chốt chặn có thể kiểm chứng bằng test (SC-002) không phụ thuộc mô hình.
- **Alternatives**: gọi Gemini lần hai để tự chấm (gấp đôi chi phí và độ trễ, vẫn không kiểm chứng được); thay thế tự động tên thật bằng tên giả (dễ sai ngữ pháp, loại luôn đơn giản hơn).

## R3. Tình huống mới, không dựa vào kho
- **Decision**: prompt không chứa câu nào từ kho; chỉ đưa nhóm thủ đoạn, lứa tuổi, kênh, độ khó. Sau khi sinh, so trùng với kho (`app/data/*`, `templates.js`) bằng Jaccard trên bộ 3 chữ (trigram từ); điểm ≥ 0,5 với bất kỳ câu nào thì loại.
- **Rationale**: đáp ứng User Story 2 kịch bản 2 mà không cần lưu lịch sử sinh.

## R4. Nhắm chỗ yếu
- **Decision**: trình duyệt gửi nhóm thủ đoạn có P(L) thấp nhất theo BKT (`currentMastery()` đã có, cùng cách chế độ "thích ứng" gửi `tactic` cho `/api/run/next`); máy chủ kiểm thuộc `TACTICS` 1..6, nếu thiếu thì lấy nhóm có tỉ lệ đúng làm mịn thấp nhất trong `progress.tac`, người mới thì nhóm của chương đang học.
- **Rationale**: dùng lại đúng đường đi của chế độ thích ứng; giá trị trình duyệt gửi chỉ ảnh hưởng chủ đề, không ảnh hưởng thưởng nên không cần tin cậy.

## R5. Nhịp xuất hiện
- **Decision**: máy chủ quyết định lúc tạo lượt bài thường (`POST /api/run`, mode `bai`, không phải ải trùm). Bộ đếm `pirate:<uid | ip-hash>` = `{ since, day, n }`. Xác suất theo `since` (số bài thường từ lần trước): 0 nếu `since` < 2; 0,15 / 0,25 / 0,35 / 0,5 cho `since` = 2 / 3 / 4 / ≥5; `n` ≥ 3 trong ngày thì 0. Trung bình khoảng một lần mỗi 4,5–5 bài (mô phỏng trong test, SC-001). Vị trí: ngẫu nhiên sau câu thứ 2 tới trước câu cuối.
- **Rationale**: không bao giờ hai bài liền nhau, không quá dày, vẫn bất ngờ.

## R6. Đồ hoạ vẹt hải tặc và con tàu
- **Decision**: một file Rive `public/pirate.riv` dựng bằng script `scripts/make-pirate-riv.mjs`, dùng lại `scripts/riv.mjs` và khung vẹt `scripts/parrot.mjs` (cùng dáng Ớt, đổi màu lông xanh đen, thêm mũ ba góc có đầu lâu vẹt, bịt mắt, khuyên tai, móc câu trên cánh). Tàu: thân gỗ nhiều lớp ván, mũi tàu cong, cột buồm, buồm vá có biểu tượng, cờ bay, sóng ba lớp phía trước. Phong cách Duolingo: hình phẳng bo tròn, mỗi khối có một mảng sáng và một mảng tối cùng tông (không gradient), viền không có, mắt to. Máy trạng thái `Pirate`: `mood` (0 vào, 1 chờ, 2 đắc ý, 3 tức, 4 thua chạy), kích hoạt `hit`; hoạt ảnh lặp: tàu nhấp nhô, buồm phồng, cờ bay, sóng trôi. Ảnh `public/pirate.svg` dự phòng và cho giảm chuyển động.
- **Rationale**: Rive chạy trên canvas, nội suy mượt 60 khung hình, đã có runtime trong dự án (`@rive-app/canvas-lite`), cách dựng bằng script đã được chứng minh với `vet.riv`. Duolingo vẽ phẳng có mảng sáng/tối, nên `riv.mjs` hiện có (màu đặc) đủ đạt phong cách; chỉ cần thêm hoạt ảnh lặp nhiều nhánh.
- **Alternatives**: Lottie (thêm thư viện, cần After Effects); Three.js (quá nặng cho 2D); SVG + CSS (trái yêu cầu người dùng); Rive Editor (đẹp nhất nhưng cần thiết kế tay, không có trong máy). Nếu sau bước thử nghiệm thấy chưa đạt, có thể vẽ lại trong Rive Editor và thay file `.riv` mà không đổi mã.

## R7. Giao diện tình huống
- **Decision**: dùng lại `QCall.vue` (đã hỗ trợ tin nhắn `via: 'msg'` và cuộc gọi, chấm từng lựa chọn qua prop `judge`) đặt trong lớp phủ `PirateAttack.vue` có khung gỗ, nền biển đêm, vẹt hải tặc góc màn. Không thêm dạng câu mới.
- **Rationale**: nguyên tắc I; người chơi đã quen thao tác.

## R8. Thưởng và loại trừ thực nghiệm
- **Decision**: thắng ghi `run.pirate.won = true`; `/api/run/end` truyền cờ này vào `endRun`, cộng dòng "Hạ hải tặc" 30 KN (nhân hệ số tăng KN đang bật). Thua không ghi câu sai, không mất tim, không vào `answers`. Loại trừ: tài khoản có `testStatus(uid).research === true` và chưa có Post-test đề thật thì không bao giờ được xếp hải tặc; `/api/run/pirate` cũng kiểm lại.
- **Rationale**: thưởng tính ở máy chủ (nguyên tắc II); số liệu bài học không đổi (nguyên tắc IV).

## R9. Hạn mức
- **Decision**: `rateLimit` có sẵn: `pirate-day` 5/người/ngày, `pirate-all` 500/ngày toàn hệ thống, khoá riêng với chat.
