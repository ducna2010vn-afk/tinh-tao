# Research: Sửa lỗi lúc chơi và dọn mã

## R1. Vì sao không tới 50% {#r1}

- **Decision**: dọn tới mức an toàn tối đa (khoảng 3–4%), báo số đo thật.
- **Rationale**:
  - Đo bằng `measure.mjs` (bỏ comment, dòng trống, thụt lề): app/ + server/ có 10.701 dòng mã thật.
  - Phần lớn là nội dung và giao diện thật: templates.js (900 dòng, khuôn tình huống), choi.vue (669), admin (446), gioi-thieu (471), Landing (378), bosses.js, dữ liệu trang.
  - Năm báo cáo audit đọc hết từng file và chỉ tìm được khoảng 300 dòng có thể bớt mà vẫn giữ y nguyên: mã chết, chỗ trùng, chỗ dùng lại được.
  - Không có module lớn nào bị bỏ không dùng, không có hai bản cài đặt của cùng một tính năng.
- **Alternatives considered**: các hướng dưới đây cắt được nhiều hơn nhưng đều đổi thứ người dùng thấy hoặc cơ chế, nên không làm.

| Hướng | Bớt khoảng | Đổi gì |
|---|---|---|
| Bỏ trang Landing, dùng gioi-thieu làm trang đầu | ~380 | khách mới thấy trang khác |
| Bỏ hai mini game giải lao (GameNotify, GameGate) | ~400 | mất rương giải lao |
| Bỏ tấn công hải tặc do Gemini sinh (pirate*, PirateAttack, PirateShip) | ~600 | mất tính năng |
| Rút trang admin còn bảng xuất dữ liệu, bỏ biểu đồ và bảng phân tích trên web | ~700 | admin phải phân tích bằng SPSS/Excel |
| Bỏ chatbot vẹt (VetChat, chat.post.ts) | ~250 | mất tính năng |
| Chuyển khuôn trong templates.js sang JSON | ~0 thật | chỉ dời chỗ, số dòng "mã" giảm nhưng không bớt gì; không làm vì là gian lận số đo |
| Viết dồn nhiều lệnh một dòng | tuỳ | người dùng cấm |

## R2. Cách đo mã

- **Decision**: `scratchpad/measure.mjs`. Tính các file `.vue/.ts/.js/.mjs/.css` trong app/ và server/ mà git theo dõi. Bỏ comment JS/CSS/HTML, bỏ dòng trống, đếm cả dòng và byte (đã bỏ thụt lề).
- **Rationale**: đếm theo dòng, viết dồn sẽ làm số đẹp lên giả. Vì vậy báo kèm byte: viết dồn giảm dòng nhưng gần như không giảm byte.
- Số mốc: HEAD 10.673 dòng / 754,0 KB. Sau phần sửa lỗi: 10.701 dòng / 756,2 KB.

## R3. So ảnh trước/sau

- **Decision**: Playwright WebKit (`vr2.mjs`) chạy trên bản build thật (`.output`, cổng 3001). Chạy nền, không chiếm màn hình.
  - **record**: chơi thật bằng cú bấm, ghi mọi phản hồi `/api`.
  - **replay**: phát lại đúng phản hồi đã ghi, nên câu hỏi và kết quả giống hệt.
  - Đồng hồ giả, `Math.random` theo seed, phông Google lưu đĩa, chặn service worker, chuột về góc sau mỗi cú bấm.
  - Che canvas (Rive), vẹt, cảnh lộ trình, thanh áp lực theo giờ thật.
- **Rationale**: chạy lại trên cùng bản build ra 99/99 ảnh giống hệt từng điểm ảnh, nên mọi điểm ảnh lệch sau refactor là do mã đổi.
- **Alternatives**: chụp thẳng máy chủ thật thì câu hỏi ngẫu nhiên, không so được; mcp-safari phải giữ cửa sổ trên cùng.

## R4. Crash iOS lúc thua

- **Decision**: bản sao giao diện cho mảnh kính không còn phần tử fixed, vùng cuộn hay `contain: paint`.
- **Rationale**:
  - Đo footprint tiến trình GPU của WebKit @3x: mỗi thứ kể trên trong bản sao thành một lớp đồ hoạ cỡ màn hình (~11,5 MB). Nhân 16–18 mảnh thì lúc vỡ tăng +694 MB, Safari iOS tự tải lại trang.
  - Sau sửa còn khoảng +300 MB. Ghép mảnh khớp ảnh màn chơi, lệch dưới 0,25%.
  - Không có rò JS hay DOM qua 8 ván thua.
- **Alternatives**:
  - Cắt khung mảnh: không bớt được.
  - Ẩn mảnh sau khi rơi: không đo được lợi, vì WebKit giữ vùng nhớ trong pool, nên đã bỏ.
  - Chụp ảnh màn hình ra canvas: phải thêm thư viện, ảnh mờ hơn.

## R5. Luật quay lại một lần

- **Decision**: câu sai quay lại cuối hàng nếu mới sai lần đầu (`seen === 1`), lần hai thì bỏ qua và tính vào thanh tiến độ. Máy chủ: mỗi câu của bài phải có một lần đúng hoặc đủ hai lần trả lời. Ải trùm giữ luật cũ.
- **Rationale**: người dùng chọn "bỏ qua, còn tim là qua". Cùng một hàm `lessonWon` chạy ở trình duyệt và máy chủ, nên hai bên không lệch.
