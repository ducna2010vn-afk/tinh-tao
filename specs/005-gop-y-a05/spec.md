# Feature Specification: Làm theo góp ý của A05

**Feature Branch**: `005-gop-y-a05` (làm trên `main` như 001–004; push `main` không deploy, gắn tag `v…` mới deploy)
**Created**: 2026-12-20
**Status**: Draft
**Input**: Góp ý của A05 (Cục An ninh mạng và phòng, chống tội phạm sử dụng công nghệ cao, Bộ Công an): thêm bài học kiểu hoạt hình trước bài tập; giao diện hợp điện thoại và nhiều cỡ màn, phổ biến thì làm app; chia tình huống theo độ tuổi (trẻ em tách khỏi HSSV); xin góp ý từ cộng đồng IT trên Facebook; có bản tiếng Anh cho người nước ngoài đến Việt Nam. A05 đang tìm hiểu việc đăng giới thiệu trên trang thông tin của Bộ Công an.

## Bối cảnh: hiện trạng trước khi làm (2026-12-20)

| Mảng | Đã có | Còn thiếu so với góp ý |
|---|---|---|
| Bài học | Mỗi chương có 3 mẹo chữ ở dải tiêu đề; Ớt giải thích sau mỗi câu | Không có phần học trước khi làm bài |
| Cỡ màn | Đã chỉnh cho 390 px và máy tính ≥ 1280 × 760; có PWA (manifest, service worker) | Chưa soát máy tính bảng, điện thoại ngang, màn 320–360 px, màn rất rộng; chưa có lời mời cài app |
| Độ tuổi | Hỏi 4 nhóm tuổi (<13, 13–17, 18–59, 60+); câu có nhãn tuổi bị lọc; người <13 không bị thu dữ liệu nghiên cứu | Trẻ em đi cùng lộ trình với người lớn (chương "Ngân hàng", "Kiếm tiền"), không có câu viết riêng cho trẻ |
| Ngôn ngữ | Toàn bộ tiếng Việt | Không có tiếng Anh |
| Lan toả | Đếm lượt ghé, form báo lỗi | Không biết người chơi đến từ bài đăng nào; góp ý và báo lỗi lẫn nhau |
| Sẵn sàng giới thiệu rộng | Máy chủ QCV, giới hạn tần suất, đã đo tải trên máy | Chưa có trang chính sách dữ liệu; chưa đo tải trên máy chủ thật; chưa có cách giữ game chạy khi AI hết hạn mức |

Lịch thực nghiệm Pha 2 (đề cương Ver8): Pre/Mid 23/12/2026 → 04/01/2027, Post 06/01 → 11/01/2027. Theo constitution IV, mọi thứ trong spec này phải tắt với tài khoản đang thực nghiệm.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Chơi trọn vẹn trên mọi màn hình và cài như app (Priority: P1)

Một học sinh chơi trên điện thoại cũ màn 360 px, lúc dọc lúc ngang; bố em dùng máy tính bảng; thầy chiếu lên màn 1920 px. Ai cũng thấy đủ nội dung, bấm được mọi nút, không phải cuộn ngang. Trên điện thoại, game mời "Thêm vào màn hình chính" đúng lúc, cài xong mở như app, mất mạng vẫn mở được lộ trình và xem lại phim đã tải.

**Why this priority**: lợi cho mọi người chơi kể cả người cũ, rủi ro thấp, và các tính năng sau đều phải hiện đúng trên nhiều cỡ màn.

**Independent Test**: chạy bộ chụp màn hình tự động trên 10 cỡ màn cho mọi trang người chơi; cài PWA trên một máy Android và một iPhone thật.

**Acceptance Scenarios**:

1. **Given** bất kỳ trang người chơi nào, **When** mở ở 320 × 568, 360 × 800, 390 × 844, 430 × 932, 844 × 390 (ngang), 768 × 1024, 1024 × 768, 1280 × 800, 1440 × 900, 1920 × 1080, **Then** không có cuộn ngang, không chữ nào bị cắt, mọi nút bấm ≥ 44 × 44 px và nằm trong màn.
2. **Given** người chơi xong bài đầu tiên trên điện thoại chưa cài app, **When** về lộ trình, **Then** thấy lời mời cài một lần; từ chối thì 14 ngày sau mới mời lại.
3. **Given** iPhone (không có nút cài tự động), **When** chọn cài, **Then** thấy hướng dẫn hai bước bằng hình (nút Chia sẻ → Thêm vào MH chính).
4. **Given** app đã cài và mất mạng, **When** mở app, **Then** thấy lộ trình và lời báo đang ngoại tuyến; phim đã xem trước đó vẫn phát; bài tập báo cần mạng thay vì treo.

---

### User Story 2 - Xem phim bài học ngắn trước khi làm bài (Priority: P1)

Lần đầu vào một chương, người chơi xem một phim hoạt hình 60–90 giây: Ớt dẫn chuyện, một nhân vật nhận tin nhắn hay cuộc gọi lừa trên màn hình điện thoại giả, Ớt dừng lại chỉ ra từng dấu hiệu, kết bằng một câu ghi nhớ. Xem xong mới vào bài 1. Phim có phụ đề, có giọng đọc nếu bật, có thể tua, bỏ qua, xem lại từ dải tiêu đề chương.

**Why this priority**: đây là góp ý chính của A05 và giá trị sư phạm lớn nhất (học trước, luyện sau).

**Independent Test**: tài khoản mới (không thực nghiệm) vào chương 1: phim tự phát trước bài 1; xem hết, bỏ qua, xem lại đều được ghi nhận; tài khoản thực nghiệm không bao giờ thấy phim.

**Acceptance Scenarios**:

1. **Given** người chơi chưa xem phim chương N, **When** bấm bài đầu tiên của chương, **Then** phim chương N phát trước, xong thì vào bài ngay.
2. **Given** đang xem phim, **When** bấm Bỏ qua, **Then** vào bài luôn và lần sau không tự phát lại; vẫn xem lại được từ dải tiêu đề chương.
3. **Given** máy bật giảm chuyển động, **When** mở phim, **Then** thấy chuỗi khung tĩnh có phụ đề, tự sang khung sau theo nhịp đọc, không chuyển động lớn, không nhấp nháy.
4. **Given** máy tắt tiếng hoặc không có giọng đọc tiếng Việt, **When** xem phim, **Then** phụ đề luôn hiện và đủ để hiểu.
5. **Given** tài khoản đang thực nghiệm, **When** vào bất kỳ chương nào, **Then** không có phim, không có nút xem phim, và máy chủ từ chối nếu cố gọi.
6. **Given** phim đang phát, **When** người chơi chạm vào màn điện thoại giả trong phim, **Then** phim dừng ở nhịp đó; chạm lần nữa thì chạy tiếp.

---

### User Story 3 - Trẻ em dưới 13 tuổi có lộ trình riêng (Priority: P2)

Bé 10 tuổi chọn "Dưới 13" ở màn chào. Bé thấy lộ trình Thiếu nhi với các chương gần với bé (game và quà ảo, bạn trên mạng, link và ứng dụng lạ, tin giả và người lạ), câu ngắn, chữ to, ít chữ, có giọng đọc, phim riêng cho từng chương. Bé không gặp chuyện ngân hàng, đầu tư, đất đai, hay nội dung không hợp tuổi. Người 13 tuổi trở lên giữ nguyên lộ trình hiện tại.

**Why this priority**: góp ý thứ ba của A05; cần nội dung viết mới nên tốn công hơn US1, US2.

**Independent Test**: khách và tài khoản chọn "<13" thấy lộ trình Thiếu nhi chơi được hết; quét mọi bài sinh ra cho "<13" không có câu gắn nhãn người lớn; tài khoản 13–17 không đổi gì.

**Acceptance Scenarios**:

1. **Given** người chơi chọn "<13", **When** vào trang chủ, **Then** thấy lộ trình Thiếu nhi (4 chương, mỗi chương 8 nút gồm 1 rương và 1 thử thách cuối chương).
2. **Given** lộ trình Thiếu nhi, **When** sinh 1.000 bài ngẫu nhiên, **Then** 0 câu thuộc nhóm chỉ dành cho 13+ hoặc 18+, 0 câu chạm danh mục cấm ở constitution III.
3. **Given** trẻ đổi tuổi sang 13–17 trong Hồ sơ, **When** về trang chủ, **Then** chuyển sang lộ trình hiện tại, thành quả Thiếu nhi (KN, huy hiệu) vẫn giữ, tiến độ lộ trình Thiếu nhi được cất lại nếu đổi về.
4. **Given** người chơi 13 tuổi trở lên, **When** chơi như cũ, **Then** lộ trình, tiến độ, KN, bảng xếp hạng không đổi gì.

---

### User Story 4 - Người nước ngoài ở Việt Nam chơi bằng tiếng Anh (Priority: P2)

Một du khách mở link có `en` hoặc chọn "English" ở màn chào. Toàn bộ giao diện người chơi, phim bài học, toàn bộ kho tình huống và câu hỏi, lời giải thích của Ớt, Hỏi Ớt và Hải tặc đều bằng tiếng Anh. Tình huống vẫn là chuyện ở Việt Nam (tên người Việt, tiền đồng, Zalo), có ghi chú ngắn khi cần (ví dụ Zalo là ứng dụng nhắn tin phổ biến ở Việt Nam).

**Why this priority**: góp ý thứ năm; khối lượng lớn nhất (dịch và duyệt ~830 mục), nên làm sau khi nội dung US2, US3 ổn định để không phải dịch hai lần.

**Independent Test**: bật tiếng Anh, bot chơi mọi dạng câu ở mọi chương; quét mọi trang người chơi không còn chữ tiếng Việt (trừ tên riêng trong tình huống); chấm "Soi màn hình" đúng vị trí trên bản tiếng Anh.

**Acceptance Scenarios**:

1. **Given** chọn English, **When** đi qua mọi trang người chơi, **Then** không còn chữ tiếng Việt ngoài tên người, tên địa danh, tên kênh trong tình huống.
2. **Given** câu "Soi màn hình" tiếng Anh, **When** chạm đúng cụm dấu hiệu, **Then** chấm đúng như bản tiếng Việt.
3. **Given** đang chơi dở một bài, **When** đổi ngôn ngữ, **Then** bài đang chơi giữ ngôn ngữ cũ tới hết; bài sau theo ngôn ngữ mới.
4. **Given** người chơi tiếng Anh, **When** vào app, **Then** không bị hỏi đồng ý nghiên cứu, không bị bắt làm Pre/Mid/Post-test (bộ đo chỉ có tiếng Việt).
5. **Given** một tình huống chưa có bản dịch đã duyệt, **When** sinh bài tiếng Anh, **Then** tình huống đó không được chọn (không hiện tiếng Việt lẫn vào).
6. **Given** hỏi Hỏi Ớt bằng tiếng Anh hoặc chơi Hải tặc ở chế độ tiếng Anh, **When** AI trả lời, **Then** câu trả lời bằng tiếng Anh và qua cùng mức kiểm duyệt nội dung như tiếng Việt.

---

### User Story 5 - Sẵn sàng khi được giới thiệu trên trang Bộ Công an (Priority: P3)

A05 đăng bài giới thiệu; hàng nghìn người mở link trong vài giờ. Người đọc thấy rõ ai làm, nội dung lấy từ đâu, dữ liệu nào được thu và để làm gì. Game vẫn chạy khi đông; nếu AI hết hạn mức miễn phí thì Hỏi Ớt và Hải tặc tạm nghỉ có thông báo, phần chơi chính không ảnh hưởng.

**Why this priority**: chưa có ngày đăng; cần xong trước khi A05 đăng nhưng không chặn các phần khác.

**Independent Test**: đo tải trên máy chủ thật (ngoài giờ thực nghiệm) bằng bot; tắt khoá AI giả lập hết hạn mức và chơi trọn một bài; đọc trang chính sách trên điện thoại.

**Acceptance Scenarios**:

1. **Given** người lạ mở trang giới thiệu, **When** cuộn hết, **Then** thấy tác giả, người hướng dẫn, nguồn nội dung (cảnh báo của Bộ Công an, bản án, khảo sát), liên hệ, và link trang chính sách dữ liệu.
2. **Given** trang chính sách dữ liệu, **When** đọc, **Then** biết rõ: thu gì, không thu gì, trẻ dưới 13 tuổi không bị thu dữ liệu nghiên cứu, giữ bao lâu, cách xin xoá; có bản tiếng Việt và tiếng Anh.
3. **Given** 2.000 người chơi cùng lúc trên máy chủ thật, **When** chơi bài thường, **Then** 95% lượt trả lời dưới 1 giây và 0 lượt mất kết quả.
4. **Given** AI hết hạn mức, **When** người chơi mở Hỏi Ớt hoặc gặp Hải tặc, **Then** thấy thông báo tạm nghỉ ngắn, bài học vẫn chơi bình thường.

---

### User Story 6 - Xin góp ý từ cộng đồng IT và biết góp ý đến từ đâu (Priority: P3)

Học sinh đăng bài giới thiệu lên vài nhóm IT trên Facebook, mỗi bài một link có mã nguồn riêng. Người trong nghề bấm link, chơi thử, gửi góp ý qua một form ngắn ngay trong game. Học sinh xem được mỗi bài đăng mang về bao nhiêu lượt ghé, bao nhiêu tài khoản, bao nhiêu góp ý, và đọc góp ý theo từng nhóm.

**Why this priority**: không cần nhiều mã; cần US1 xong trước để người trong nghề không vấp lỗi giao diện ngay lần đầu.

**Independent Test**: mở link có mã nguồn, gửi một góp ý, kiểm số đếm trong trang admin.

**Acceptance Scenarios**:

1. **Given** link `?src=<mã>`, **When** người lạ mở, **Then** lượt ghé được đếm theo mã đó (mỗi phiên tab một lần, như cách đếm lượt ghé hiện có).
2. **Given** người chơi bấm "Góp ý", **When** gửi, **Then** góp ý kèm mã nguồn, cỡ màn, ngôn ngữ, lộ trình được lưu; không hỏi tên, email nếu người gửi không muốn.
3. **Given** trang admin, **When** mở mục Lan toả, **Then** thấy bảng theo mã nguồn: lượt ghé, tài khoản mới, góp ý; đọc được từng góp ý.
4. **Given** bộ tài liệu lan toả, **When** học sinh chuẩn bị đăng, **Then** có sẵn bài đăng mẫu, ảnh chụp đúng cỡ, câu hỏi gợi ý góp ý, danh sách kiểm tra trước khi đăng.

---

### Edge Cases

- Tài khoản đang thực nghiệm đổi sang tiếng Anh hoặc đổi tuổi về "<13": máy chủ vẫn giữ trải nghiệm thực nghiệm (lộ trình 6 nút, không phim, tiếng Việt) tới khi nộp Post-test đề thật.
- Khách chưa đăng nhập: tuổi, ngôn ngữ, phim đã xem lưu trên máy như tiến độ khách hiện nay; đăng nhập thì gộp vào tài khoản, không mất.
- Bé dưới 13 tuổi dùng chung máy với anh chị lớn: đổi tuổi ở Hồ sơ phải chuyển lộ trình ngay, không trộn tiến độ hai lộ trình.
- Màn rất hẹp (320 px) mà phim có khung điện thoại giả: khung thu nhỏ theo bề rộng, phụ đề không bị che.
- Điện thoại ngang thấp (≤ 400 px cao): màn chơi và phim không bị mất nút điều khiển.
- Người chơi tiếng Anh gặp câu có số tiền: hiển thị kiểu "5,500,000 VND", không đổi giá trị.
- Bản dịch cũ khi câu tiếng Việt được sửa: bản dịch đó bị coi là chưa duyệt cho tới khi duyệt lại.
- Trình duyệt không chạy được hoạt ảnh: phim rơi về khung tĩnh có phụ đề như chế độ giảm chuyển động.
- Phim bị mất mạng giữa chừng: hiện khung tĩnh còn lại và nút "Vào bài", không treo.
- Hai tab: tab A xem phim, tab B vào bài: ghi "đã xem" một lần, không lỗi.
- Bài đăng Facebook bị chia sẻ lại làm mã nguồn lan sang nơi khác: chấp nhận, số đếm chỉ để tham khảo.
- Đông người đột biến lúc đang thực nghiệm: nhóm thực nghiệm phải được ưu tiên giữ ổn định; nếu phải chọn, tạm khoá đăng ký mới trước, không khoá người đang thực nghiệm.

## Requirements *(mandatory)*

### Functional Requirements

**Chung (áp dụng mọi user story)**

- **FR-001**: Máy chủ MUST quyết định mỗi tính năng mới có bật cho người chơi hay không, dựa trên trạng thái thực nghiệm; tài khoản đang thực nghiệm MUST không nhận phim, lộ trình Thiếu nhi, tiếng Anh, lời mời cài app mới, form góp ý trong game.
- **FR-002**: Mỗi tính năng mới MUST tắt được toàn bộ bằng cấu hình máy chủ mà không cần sửa mã hay build lại.
- **FR-003**: Sự kiện mới (xem phim, đổi lộ trình, đổi ngôn ngữ, cài app, góp ý, nguồn truy cập) MUST ghi ở khoá nhật ký riêng, tách được khi phân tích, và không ghi cho người dưới 13 tuổi ngoài số đếm tổng không định danh.
- **FR-004**: Tiến độ, KN, huy hiệu, chuỗi ngày, bảng xếp hạng, dữ liệu nghiên cứu của mọi tài khoản hiện có MUST giữ nguyên sau khi triển khai.
- **FR-005**: Mọi tính năng mới MUST qua kiểm tra chặn hồi quy hiện có (test, kiểm dữ liệu, build, bot chơi chương 1) trước mỗi lần gắn tag.

**US1: Cỡ màn và app**

- **FR-010**: Mọi trang người chơi MUST hiển thị đúng ở 10 cỡ màn liệt kê trong US1 (không cuộn ngang, không cắt chữ, nút ≥ 44 × 44 px).
- **FR-011**: Phải có bộ chụp màn hình tự động theo 10 cỡ màn, chạy được bằng một lệnh, ra một tờ ghép ảnh để xem nhanh.
- **FR-012**: Game MUST mời cài app trên điện thoại tối đa một lần mỗi 14 ngày, sau khi xong ít nhất một bài, có hướng dẫn riêng cho iPhone.
- **FR-013**: App đã cài MUST mở được lộ trình và phim đã xem khi mất mạng, và báo rõ phần nào cần mạng.
- **FR-014**: Việc đưa app lên chợ ứng dụng MUST chỉ làm khi đạt ngưỡng phổ biến ghi trong Assumptions; trước đó chỉ dùng app cài từ web.

**US2: Phim bài học**

- **FR-020**: Mỗi chương (6 chương hiện tại, 4 chương Thiếu nhi) MUST có một phim 60–90 giây, gồm 3–5 nhịp và một câu ghi nhớ cuối.
- **FR-021**: Phim MUST tự phát một lần trước bài đầu tiên của chương nếu người chơi chưa xem; MUST bỏ qua được, tua được, xem lại được từ dải tiêu đề chương.
- **FR-022**: Phim MUST có phụ đề luôn hiện; giọng đọc theo cài đặt "đọc to" hiện có; không tự phát tiếng khi người chơi chưa chạm vào trang.
- **FR-023**: Phim MUST dùng lại nhân vật và màn hình giả đã có trong game (Ớt, Hải tặc, tin nhắn, cuộc gọi), dựng cùng cách đang dựng hoạt ảnh; MUST có khung tĩnh dự phòng.
- **FR-024**: Phim MUST tuân thủ an toàn thị giác: không quá 3 lần nhấp nháy mỗi giây, có chế độ giảm chuyển động, chữ đạt tương phản 4,5:1.
- **FR-025**: Nội dung mỗi phim MUST lấy từ mẹo và tình huống đã có trong tài liệu nghiên cứu và kho câu hỏi; mỗi phim ghi nguồn trong file kịch bản.
- **FR-026**: Máy chủ MUST ghi "đã xem / bỏ qua ở giây thứ mấy" cho mỗi phim (nhật ký riêng, FR-003).

**US3: Lộ trình Thiếu nhi**

- **FR-030**: Người chơi tuổi "<13" (khách hoặc tài khoản) MUST thấy lộ trình Thiếu nhi; mọi nhóm tuổi khác MUST giữ lộ trình hiện tại.
- **FR-031**: Lộ trình Thiếu nhi MUST có 4 chương, mỗi chương 8 nút (6 bài, 1 rương, 1 thử thách cuối chương), dạng câu chỉ gồm: thật hay lừa, soi màn hình, chọn cách xử lý, xếp thứ tự; không có cuộc gọi nóng.
- **FR-032**: Mỗi chương Thiếu nhi MUST có ít nhất 24 tình huống viết riêng cho trẻ (tổng ≥ 96), lấy từ các mục gắn nhãn trẻ em trong tài liệu tổng hợp tình huống, cộng các câu hiện có không gắn nhãn tuổi và hợp chủ đề.
- **FR-033**: Câu chữ cho trẻ MUST ngắn (tin nhắn ≤ 40 chữ, giải thích ≤ 25 chữ), dùng từ trẻ hiểu; MUST không có nội dung cấm ở constitution III, kể cả xin ảnh riêng tư và doạ bắt cóc.
- **FR-034**: Mã tuổi 4 nhóm lưu trong dữ liệu nghiên cứu MUST không đổi; lộ trình suy ra từ tuổi, không lưu thành mã tuổi mới.
- **FR-035**: Đổi tuổi qua lại giữa "<13" và nhóm khác MUST giữ riêng tiến độ từng lộ trình; KN, huy hiệu, chuỗi ngày dùng chung.

**US4: Tiếng Anh**

- **FR-040**: Người chơi MUST chọn được tiếng Việt hoặc tiếng Anh ở màn chào và trong Hồ sơ; link có dấu hiệu tiếng Anh MUST mở thẳng bản tiếng Anh.
- **FR-041**: Toàn bộ trang người chơi, thông báo lỗi từ máy chủ, phim, toàn bộ kho tình huống và câu hỏi (~830 mục, gồm cả tình huống sinh theo mẫu và ải trùm), mẹo chương, huy hiệu, nhiệm vụ MUST có bản tiếng Anh.
- **FR-042**: Mỗi bản dịch MUST được người duyệt đánh dấu đã duyệt; bản dịch của câu tiếng Việt đã sửa sau lúc duyệt MUST tự mất trạng thái đã duyệt.
- **FR-043**: Bài tiếng Anh MUST chỉ dùng mục có bản dịch đã duyệt; chấm điểm MUST dựa trên bản ngôn ngữ của chính bài đó.
- **FR-044**: Pre/Mid/Post-test và trang admin MUST giữ tiếng Việt; người chơi tiếng Anh MUST không được mời tham gia nghiên cứu.
- **FR-045**: Hỏi Ớt và Hải tặc MUST trả lời theo ngôn ngữ người chơi và qua kiểm duyệt nội dung tương đương bản tiếng Việt.
- **FR-046**: Tên riêng, tiền đồng, tên ứng dụng trong tình huống MUST giữ bối cảnh Việt Nam; số tiền MUST viết theo kiểu tiếng Anh, kèm đơn vị VND.

**US5: Giới thiệu rộng**

- **FR-050**: MUST có trang chính sách dữ liệu (tiếng Việt và tiếng Anh) nêu: dữ liệu thu, mục đích, thời gian giữ, quyền xin xoá, chính sách riêng cho trẻ dưới 13 tuổi, liên hệ.
- **FR-051**: Trang giới thiệu MUST nêu nguồn nội dung và liên kết tới trang chính sách.
- **FR-052**: Khi AI hết hạn mức hoặc lỗi, Hỏi Ớt và Hải tặc MUST tạm nghỉ có thông báo; phần chơi chính MUST không đổi.
- **FR-053**: Phải có cách tạm khoá đăng ký tài khoản mới bằng cấu hình máy chủ, không ảnh hưởng người đã có tài khoản.
- **FR-054**: Phải có kết quả đo tải trên máy chủ thật, ghi vào tài liệu vận hành.
- **FR-055**: Phải có bộ giới thiệu một trang (tiếng Việt, tiếng Anh) kèm ảnh chụp chuẩn, để A05 dùng khi đăng.

**US6: Lan toả**

- **FR-060**: Link có mã nguồn MUST được đếm lượt ghé theo mã; mã MUST được kiểm định dạng (chữ thường, số, gạch, ≤ 24 ký tự); mã lạ vẫn đếm vào nhóm "khác".
- **FR-061**: Game MUST có form góp ý ngắn (mức hài lòng, điều thích, điều cần sửa, tuỳ chọn để lại liên hệ), giới hạn tần suất gửi, giới hạn độ dài.
- **FR-062**: Trang admin MUST có mục Lan toả: bảng theo mã nguồn và danh sách góp ý, xuất được ra file.
- **FR-063**: Phải có bộ tài liệu lan toả: bài đăng mẫu, câu hỏi gợi ý, ảnh chụp, danh sách kiểm tra, cách đặt mã nguồn.

### Key Entities

- **Phim bài học**: thuộc một chương của một lộ trình; có kịch bản gồm các nhịp, phụ đề theo ngôn ngữ, nguồn nội dung, khung tĩnh dự phòng.
- **Nhịp phim**: thời điểm bắt đầu, độ dài, nhân vật và động tác, nội dung màn hình giả, câu thoại, chỗ dừng cho người xem.
- **Lộ trình**: Hiện tại (6 chương × 12 nút; nhóm thực nghiệm 6 nút) hoặc Thiếu nhi (4 chương × 8 nút); suy ra từ tuổi và trạng thái thực nghiệm.
- **Tiến độ theo lộ trình**: bài đã xong của từng lộ trình, cất riêng; KN, huy hiệu, chuỗi ngày dùng chung.
- **Bản dịch**: gắn với một mục trong kho (theo mã mục) hoặc một chuỗi giao diện; có dấu vân tay của bản tiếng Việt lúc dịch, trạng thái duyệt, người duyệt.
- **Mã nguồn truy cập**: chuỗi ngắn gắn vào link bài đăng; số lượt ghé, số tài khoản mới theo mã.
- **Góp ý**: nội dung, mức hài lòng, mã nguồn, cỡ màn, ngôn ngữ, lộ trình, thời điểm; liên hệ tuỳ chọn.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% trang người chơi qua cả 10 cỡ màn: 0 cuộn ngang, 0 nút ngoài màn, 0 chữ bị cắt (đo bằng bộ chụp tự động và soát ảnh).
- **SC-002**: Phim bắt đầu chạy trong 2 giây trên mạng 4G phổ thông; dung lượng tải thêm mỗi phim ≤ 300 KB.
- **SC-003**: Trong 2 tuần đầu bật phim, ≥ 60% lượt phát được xem hết (đo từ nhật ký phim).
- **SC-004**: Sinh 1.000 bài cho lộ trình Thiếu nhi: 0 câu sai nhóm tuổi; mỗi bài không lặp tình huống.
- **SC-005**: 100% mục trong kho có bản tiếng Anh đã duyệt trước khi bật tiếng Anh; quét tự động 0 chữ tiếng Việt lọt trên trang người chơi ở chế độ tiếng Anh.
- **SC-006**: 0 sự kiện phim, Thiếu nhi, tiếng Anh, góp ý nào gắn với tài khoản đang thực nghiệm trong suốt Pha 2 (kiểm bằng truy vấn nhật ký sau 11/01/2027).
- **SC-007**: Toàn bộ test cũ vẫn qua; bot chơi đủ 12 nút chương 1 với 0 lỗi console; so tiến độ 100 tài khoản thật trước và sau triển khai: khớp 100%.
- **SC-008**: 2.000 người chơi cùng lúc trên máy chủ thật: 95% lượt trả lời dưới 1 giây, 0 mất kết quả; khi AI tắt, 100% bài học vẫn chơi trọn.
- **SC-009**: Chi phí phát sinh hằng tháng: 0 đồng.
- **SC-010**: Mỗi bài đăng lan toả có số lượt ghé, tài khoản mới, góp ý riêng trong admin trong vòng 1 phút sau khi có người bấm link.

## Assumptions

- Bật theo cờ (người dùng chốt 2026-12-20): làm và deploy dần; máy chủ luôn tắt tính năng mới với tài khoản đang thực nghiệm; người chơi tự do thấy ngay. "Người học ảo" (người chơi tự do) sẽ có hai giai đoạn trước và sau khi bật tính năng; nhật ký mới ghi riêng nên tách được khi báo cáo.
- 2 lộ trình (người dùng chốt): Thiếu nhi cho "<13", mọi nhóm tuổi khác giữ lộ trình hiện tại. Bốn chương Thiếu nhi dự kiến: Game và quà ảo; Bạn trên mạng; Link và ứng dụng lạ; Tin giả và người lạ nhờ vả. Tên chính thức chốt khi viết nội dung.
- Dịch hết kho (người dùng chốt): ~790 tình huống án lệ, 39 câu hỏi, 8 tình huống rẽ nhánh, 46 mẫu sinh tình huống, 6 ải trùm, chuỗi giao diện; dịch máy bằng AI gói miễn phí, người duyệt từng mục.
- Ngưỡng làm app chợ ứng dụng: ≥ 300 lượt cài app web mỗi tháng trong 2 tháng liền. Khi đó chỉ làm Android trước (phí đăng ký một lần khoảng 25 USD, là chi phí duy nhất có thể phát sinh, cần người dùng duyệt); iOS cần phí năm nên không làm.
- Giọng đọc dùng giọng có sẵn trong máy người chơi (như cài đặt "đọc to" hiện nay); không thu âm, không dùng dịch vụ giọng đọc trả phí.
- Ngày A05 đăng chưa biết; US5 phải xong trước ngày đó, người dùng báo ngày khi có.
- Đo tải trên máy chủ thật chỉ chạy ngoài khung giờ học sinh thực nghiệm hay chơi (sau 23 giờ), hoặc sau 11/01/2027.
- Nội dung chỉ lấy từ: tài liệu trong `~/Dữ liệu/Nghiên cứu KHKT năm 2026` (bản tổng hợp tình huống đã chỉnh theo góp ý, tài liệu tội phạm mạng, nội dung landing), đề cương Ver8, kho câu hỏi hiện tại. Không dùng tài liệu đã lỗi thời hay nguồn ngoài.
- Không làm trong đợt này: thêm ngôn ngữ thứ ba, lộ trình riêng cho người cao tuổi, đổi bộ đo Pre/Mid/Post, app iOS trên App Store, thu âm giọng đọc.
