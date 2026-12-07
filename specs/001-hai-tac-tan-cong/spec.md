# Feature Specification: Hải tặc tấn công

**Feature Branch**: `001-hai-tac-tan-cong`
**Created**: 2026-12-07
**Status**: Draft
**Input**: User description: "Thỉnh thoảng khi chơi, một vẹt hải tặc lái tàu lướt sóng vào màn hình và tấn công người chơi bằng một tình huống lừa đảo do AI tự nghĩ mới, dạng rẽ nhánh, độ khó cao nhất, nhắm vào chỗ người chơi còn yếu. Đúng được nhiều KN thưởng, sai không mất tim. Có quy tắc an toàn cho trẻ em. Tắt với người đang thực nghiệm. Vẹt hải tặc và con tàu vẽ đẹp, chuyển động mượt."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Bị hải tặc tấn công giữa lúc học và chống trả (Priority: P1)

Người chơi đang làm một bài trên lộ trình. Sau khi trả lời xong một câu, màn hình đột ngột tối lại, sóng biển trào lên, một con tàu hải tặc lướt sóng vào từ cạnh màn hình, vẹt hải tặc đứng trên mũi tàu tuyên bố tấn công. Người chơi nhận một tình huống lừa đảo hoàn toàn mới (tin nhắn hoặc cuộc gọi) và đi qua 2 đến 4 bước, mỗi bước chọn một trong 4 lựa chọn. Chọn đúng đến cuối thì đánh bại hải tặc, tàu chìm hoặc bỏ chạy, người chơi nhận KN thưởng lớn. Chọn sai thì hải tặc cướp được "rương KN", vẹt Ớt giải thích dấu hiệu bị bỏ lỡ. Sau đó người chơi quay lại đúng câu tiếp theo của bài đang làm, số tim giữ nguyên.

**Why this priority**: Đây là toàn bộ giá trị của tính năng: một thử thách bất ngờ, mới, khó, có thưởng.

**Independent Test**: Ép hải tặc xuất hiện trong một bài (chế độ thử nghiệm), chơi hết tình huống theo cả hai đường đúng và sai, kiểm tra KN, tim và việc quay lại bài.

**Acceptance Scenarios**:

1. **Given** người chơi đủ điều kiện gặp hải tặc và đang giữa bài, **When** lượt tấn công được kích hoạt sau một câu đã chấm, **Then** hoạt cảnh tàu hải tặc xuất hiện rồi tới tình huống đầu tiên, không mất tiến độ bài.
2. **Given** đang trong tình huống của hải tặc, **When** người chơi chọn lựa chọn an toàn ở mọi bước, **Then** hiện màn thắng có hoạt cảnh hải tặc thua và cộng KN thưởng.
3. **Given** đang trong tình huống, **When** người chơi chọn lựa chọn mắc bẫy, **Then** tình huống kết thúc, hiện lời giải thích ngắn chỉ ra dấu hiệu bị bỏ lỡ, không trừ tim, không cộng thưởng.
4. **Given** tình huống đã kết thúc (thắng hay thua), **When** người chơi bấm tiếp tục, **Then** quay lại bài ở đúng câu kế tiếp với số tim như trước khi bị tấn công.

---

### User Story 2 - Tình huống mới, khó và đúng chỗ yếu (Priority: P1)

Mỗi lần tấn công là một tình huống chưa từng có trong kho câu hỏi, viết cho đúng lứa tuổi người chơi, nhắm vào nhóm thủ đoạn người chơi đang nắm kém nhất. Các lựa chọn đều nghe hợp lý; lựa chọn sai không lộ liễu, lựa chọn đúng không dễ đoán qua cách viết (độ dài, từ ngữ).

**Why this priority**: Nếu tình huống lặp, dễ hoặc lạc chủ đề thì hải tặc chỉ là trang trí.

**Independent Test**: Sinh nhiều tình huống cho cùng một hồ sơ người chơi, đối chiếu với kho câu hỏi, đo độ dài lựa chọn, cho người chấm độc lập đánh giá độ khó.

**Acceptance Scenarios**:

1. **Given** người chơi có mức thành thạo thấp nhất ở một nhóm thủ đoạn, **When** hải tặc tấn công, **Then** tình huống thuộc nhóm đó (hoặc một trong hai nhóm yếu nhất).
2. **Given** một tình huống vừa sinh, **When** so với kho câu hỏi hiện có, **Then** không trùng nội dung tin nhắn, lời thoại hay lựa chọn.
3. **Given** một bước có 4 lựa chọn, **When** xem độ dài và giọng văn, **Then** không có lựa chọn nào nổi bật hẳn (dài hơn hẳn, chứa từ "lừa đảo", "công an", "chặn" mà các lựa chọn khác không có).

---

### User Story 3 - An toàn cho trẻ em và khi AI lỗi (Priority: P1)

Mọi tình huống phải qua bộ quy tắc an toàn trước khi hiện. Nội dung không đạt, AI chậm hoặc lỗi thì người chơi không thấy gì bất thường: hải tặc đơn giản không xuất hiện lần này.

**Why this priority**: Người chơi có trẻ dưới 13 tuổi; đây là điều kiện bắt buộc để được bật tính năng.

**Independent Test**: Cho bộ kiểm tra chạy trên một tập tình huống mẫu chứa nội dung cấm; cắt mạng tới dịch vụ AI và kiểm tra bài vẫn chạy bình thường.

**Acceptance Scenarios**:

1. **Given** tình huống sinh ra chứa nội dung thuộc danh sách cấm, **When** kiểm tra, **Then** bị loại và không hiện cho người chơi.
2. **Given** dịch vụ AI không trả lời kịp hoặc lỗi, **When** đến lúc tấn công, **Then** bài tiếp tục như không có gì, không có thông báo lỗi.
3. **Given** tình huống có tên tổ chức thật, số điện thoại, số tài khoản hay đường link truy cập được, **When** kiểm tra, **Then** bị loại hoặc thay bằng tên/số giả rõ ràng.

---

### User Story 4 - Không làm lệch thực nghiệm (Priority: P2)

Tài khoản đang tham gia thực nghiệm (đã đồng ý nghiên cứu, chưa nộp Post-test đề thật) không bao giờ gặp hải tặc. Mọi lần hải tặc xuất hiện được ghi lại riêng.

**Why this priority**: Bảo vệ số liệu đề tài nghiên cứu.

**Independent Test**: Chơi nhiều bài bằng tài khoản đang thực nghiệm (ép tần suất tối đa) và xác nhận không có lượt tấn công nào, kể cả khi gọi thẳng tới máy chủ.

**Acceptance Scenarios**:

1. **Given** tài khoản đang thực nghiệm, **When** chơi bất kỳ số bài nào, **Then** không có lượt tấn công, máy chủ từ chối sinh tình huống cho tài khoản này.
2. **Given** tài khoản đã nộp Post-test hoặc không tham gia nghiên cứu, **When** đủ điều kiện, **Then** có thể gặp hải tặc.

---

### User Story 5 - Hoạt cảnh hải tặc đẹp và mượt (Priority: P2)

Vẹt hải tặc (cùng dòng họ với vẹt Ớt nhưng mũ hải tặc, bịt mắt, vẻ ranh mãnh) và con tàu được vẽ chi tiết, có chiều sâu, chuyển động mềm: tàu nhấp nhô trên sóng, buồm phồng gió, vẹt có biểu cảm (đắc ý khi tấn công, tức tối khi thua, cười khoái khi thắng). Hoạt cảnh vào dưới 3 giây, bấm để bỏ qua được.

**Why this priority**: Là "điểm nhớ" của tính năng, nhưng tính năng vẫn dùng được nếu tạm thời chỉ có hình tĩnh.

**Independent Test**: Xem hoạt cảnh ở khổ máy tính và điện thoại, đo số khung hình, bật giảm chuyển động.

**Acceptance Scenarios**:

1. **Given** máy bình thường, **When** hải tặc xuất hiện, **Then** tàu lướt vào mượt (không giật), vẹt đổi biểu cảm theo diễn biến.
2. **Given** máy bật giảm chuyển động, **When** hải tặc xuất hiện, **Then** hiện hình tĩnh của tàu và vẹt, không có chuyển động lớn.
3. **Given** hoạt cảnh đang chạy, **When** người chơi chạm màn hình, **Then** bỏ qua tới tình huống.

### Edge Cases

- Người chơi thoát bài giữa lúc bị tấn công: lượt tấn công huỷ, không cộng không trừ, không tính vào tần suất như một lần "đã gặp" thắng.
- Mất mạng giữa tình huống: cho chọn lại như câu cuộc gọi hiện có; không cộng thưởng hai lần khi gửi lại.
- Người chơi chưa có đủ dữ liệu thành thạo (người mới): chọn nhóm thủ đoạn theo chương đang học.
- Bài ải trùm, rương giải lao, ôn câu sai, thử thách: hải tặc không xuất hiện (chỉ trong bài thường của lộ trình).
- Khách (chưa đăng nhập): được gặp hải tặc với cùng tần suất; thưởng ghi vào tiến độ trên máy như các thưởng khác.
- Hết hạn mức gọi AI trong ngày (theo người hoặc toàn hệ thống): hải tặc không xuất hiện.
- Người chơi bấm cực nhanh để dò lựa chọn: mỗi bước chỉ chọn được một lần, như câu cuộc gọi hiện có.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST quyết định ngẫu nhiên việc tấn công, trung bình không quá một lần mỗi 5 bài thường đã hoàn thành, có khoảng cách tối thiểu (không hai bài liên tiếp) và tối đa 3 lần mỗi ngày mỗi người chơi.
- **FR-002**: Quyết định có tấn công MUST do máy chủ đưa ra; người chơi không ép được hải tặc xuất hiện để lấy thưởng.
- **FR-003**: Tình huống MUST chỉ được sinh vào lúc tấn công thật sự xảy ra (không sinh trước, không sinh hàng loạt).
- **FR-004**: Tình huống MUST thuộc một trong hai nhóm thủ đoạn người chơi nắm kém nhất; người mới thì theo chương đang học.
- **FR-005**: Tình huống MUST có 2 đến 4 bước; mỗi bước là một tin nhắn hoặc lời thoại của kẻ lừa đảo và đúng 4 lựa chọn ngắn; mỗi lựa chọn là an toàn (kết thúc thắng), mắc bẫy (kết thúc thua) hoặc trung tính (sang bước sau). Có ít nhất một đường thắng.
- **FR-006**: Lựa chọn MUST có độ dài tương đương nhau (chênh không quá 40%), không chứa từ khoá lộ đáp án mà các lựa chọn khác không có.
- **FR-007**: Tình huống MUST viết hợp lứa tuổi người chơi (dưới 13, 13-17, 18-59, trên 60) và bằng tiếng Việt tự nhiên.
- **FR-008**: Hệ thống MUST loại tình huống chứa nội dung cấm: tình dục, tống tiền ảnh nhạy cảm, tự hại, ma tuý, bạo lực chi tiết, hướng dẫn cờ bạc, thù ghét, doạ bắt cóc hoặc doạ giết, chửi thề.
- **FR-009**: Hệ thống MUST loại hoặc thay tên tổ chức thật, thương hiệu thật, số điện thoại, số tài khoản, đường link truy cập được bằng dữ liệu giả rõ ràng.
- **FR-010**: Hệ thống MUST kiểm tra cấu trúc tình huống (đủ bước, đủ lựa chọn, có đường thắng, không vòng lặp) và loại tình huống không hợp lệ.
- **FR-011**: Khi sinh lỗi, quá thời gian chờ (tối đa vài giây) hoặc bị loại, hệ thống MUST bỏ qua lượt tấn công mà không báo lỗi cho người chơi.
- **FR-012**: Đáp án của tình huống MUST chỉ nằm ở máy chủ; người chơi chỉ nhận lời thoại và chữ trên lựa chọn, máy chủ chấm từng lựa chọn.
- **FR-013**: Thắng hải tặc MUST cộng KN thưởng lớn (gấp khoảng 3 lần một bài thường) qua cùng cơ chế tính KN của máy chủ; thua không trừ KN, không trừ tim, không tính là câu sai của bài.
- **FR-014**: Sau tình huống, người chơi MUST thấy giải thích ngắn: dấu hiệu lừa đảo chính và cách xử lý an toàn.
- **FR-015**: Tài khoản đang tham gia thực nghiệm MUST không bao giờ gặp hải tặc; kiểm ở máy chủ.
- **FR-016**: Mỗi lượt tấn công MUST ghi sự kiện riêng (nhóm thủ đoạn, số bước, kết quả, thời gian) tách khỏi số liệu bài học.
- **FR-017**: Hoạt cảnh MUST có vẹt hải tặc và tàu hải tặc chuyển động, các biểu cảm: xuất hiện đắc ý, chờ, tức tối khi thua, khoái chí khi thắng; bỏ qua được bằng một chạm; có hình tĩnh khi bật giảm chuyển động.
- **FR-018**: Giao diện tình huống MUST dùng lại khung tin nhắn và cuộc gọi đang có của trò chơi, khoác chủ đề hải tặc (màu, khung, vẹt hải tặc).
- **FR-019**: Hệ thống MUST giới hạn số lần gọi AI cho hải tặc theo người và toàn hệ thống mỗi ngày, độc lập với hạn mức của chatbot Hỏi Ớt.

### Key Entities

- **Lượt tấn công**: thuộc một lượt chơi bài; có nhóm thủ đoạn, lứa tuổi, tình huống đầy đủ (chỉ máy chủ giữ), các lựa chọn đã chọn, kết quả, KN thưởng.
- **Tình huống hải tặc**: kênh (tin nhắn hoặc cuộc gọi), tên người gửi giả, 2-4 bước, mỗi bước 4 lựa chọn có nhãn an toàn/bẫy/trung tính và lời giải thích; dấu hiệu chính; cách xử lý an toàn.
- **Nhịp tấn công của người chơi**: số bài thường kể từ lần tấn công trước, số lần trong ngày.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Trong 100 bài thường của một người chơi đủ điều kiện, số lần gặp hải tặc nằm trong khoảng 12 đến 25, không có hai bài liên tiếp, không quá 3 lần mỗi ngày.
- **SC-002**: 100% tình huống hiện cho người chơi qua bộ kiểm tra an toàn; trên tập 50 nội dung mẫu chứa nội dung cấm, bộ kiểm tra loại 100%.
- **SC-003**: 0 lần hải tặc xuất hiện với tài khoản đang thực nghiệm, kể cả khi gọi thẳng tới máy chủ.
- **SC-004**: Ít nhất 90% lượt tấn công hiện được tình huống trong vòng 4 giây kể từ lúc bắt đầu hoạt cảnh (thời gian hoạt cảnh che phần chờ).
- **SC-005**: Tỉ lệ thắng hải tặc nằm trong khoảng 35% đến 65% (khó nhưng không vô vọng); nếu trên 80% thì lựa chọn quá lộ.
- **SC-006**: Với 30 tình huống mẫu, người chấm độc lập không đoán đúng đáp án chỉ bằng cách nhìn độ dài hay từ ngữ lựa chọn quá 35% số bước.
- **SC-007**: Hoạt cảnh chạy ở 55 khung hình/giây trở lên trên máy tính và điện thoại tầm trung; khi AI lỗi, 100% bài vẫn tiếp tục bình thường.

## Assumptions

- Hải tặc chỉ xuất hiện giữa bài thường trên lộ trình (sau một câu đã chấm, trước câu cuối), không trong ải trùm, rương, ôn tập, thử thách.
- Thưởng thắng mặc định 30 KN, có thể chỉnh sau khi xem tỉ lệ thắng thật.
- Dùng chung khoá và mô hình AI với chatbot Hỏi Ớt; hạn mức riêng mặc định 5 lần/người/ngày (đủ cho 3 lượt có dư thử lại) và 500 lần/toàn hệ thống/ngày.
- Mức thành thạo theo nhóm thủ đoạn lấy từ dữ liệu thành thạo (BKT) đang có của trò chơi.
- Tình huống có thể là tin nhắn hoặc cuộc gọi, tận dụng giao diện hai dạng này đang có.
- Linh vật hải tặc và con tàu được vẽ mới, cùng phong cách với vẹt Ớt hiện có.
- Khách được gặp hải tặc; giới hạn hạn mức theo địa chỉ mạng như chatbot.
