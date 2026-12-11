# Feature Specification: Sửa lỗi lúc chơi và dọn mã

**Feature Branch**: `003-sua-loi-va-don-ma` (làm trên `main`, như 001 và 002)
**Created**: 2026-12-11
**Status**: Draft
**Input**: "Ô lửa thiên về particles hơn là ngọn lửa, ngọn lửa nhỏ hơn, particles bay lên nhiều hơn và to hơn. Trên iPhone 14 Pro Max thi thoảng vẫn crash khi thua. Câu hỏi bị lặp quá nhiều; chỉ lặp lại câu để thử lại tối đa 1 lần vì đã có sửa sai sau khi thua. Sửa surgical, kiểm các đoạn dễ crash. Sau đó audit toàn bộ code, refactor để lượng code còn 50% mà không đổi hiển thị hay cơ chế. Không phải viết dồn một dòng khó đọc: refactor thật để code tự nhiên giảm. Playtest lại trên điện thoại và máy tính."

## User Scenarios & Testing

### User Story 1 - Câu hỏi không lặp mãi (P1)
Trong bài học, câu trả lời sai quay lại cuối bài đúng một lần. Sai cả lần làm lại thì câu đó bỏ qua (vẫn mất tim), bài đi tiếp; hết câu mà còn tim là qua bài. Câu còn sai vẫn được ôn ở thẻ Sửa sai sau bài. Một bài không có hai câu cùng một tình huống, kể cả khi người chơi đã làm hết tình huống của chương.

**Independent Test**: chơi một bài, cố ý sai một câu hai lần: câu đó không hiện lần ba, thanh tiến độ vẫn đầy dần, cuối bài là màn hoàn thành nếu còn tim.

**Acceptance**: (1) mỗi câu hiện tối đa hai lần trong một lượt; (2) máy chủ tính thắng đúng luật này (không lệch với trình duyệt); (3) 0 bài có tình huống trùng trên mọi chương, nút, nhóm tuổi, kể cả sau 4 lượt chơi lại cùng bài; (4) ải trùm giữ luật cũ (sai không quay lại).

### User Story 2 - Không văng trang khi thua trên iPhone (P1)
Thua bài trên iPhone (Safari) thì màn vỡ kính chạy hết rồi tới màn kết quả, không tự tải lại trang. Hình vỡ kính trông như cũ.

**Independent Test**: đo bộ nhớ đồ hoạ lúc vỡ kính trên WebKit khổ iPhone 14 Pro Max (@3x) trước/sau sửa; chơi thua liên tiếp nhiều ván không thấy bộ nhớ tăng dần.

**Acceptance**: (1) đỉnh bộ nhớ đồ hoạ lúc vỡ giảm ít nhất một nửa so với trước; (2) mảnh kính ghép lại trùng ảnh màn chơi lúc thua (lệch dưới 0,5% điểm ảnh); (3) 8 ván thua liên tiếp không tăng số nút DOM hay bộ nhớ JS.

### User Story 3 - Lửa chuỗi đúng thành đốm lửa (P2)
Chuỗi từ 3 câu đúng: dải lửa ở đáy thấp xuống, đốm lửa bay lên to hơn, nhiều hơn, dễ thấy hơn; chuỗi càng dài càng dày. Sai một câu thì tắt dần như cũ.

**Acceptance**: (1) đốm lửa nhìn rõ trên cả điện thoại và máy tính; (2) lửa không che chữ và nút (vẫn nằm dưới nội dung); (3) giảm chuyển động thì không hiện.

### User Story 4 - Mã gọn hơn, mọi thứ giữ nguyên (P2)
Bỏ mã chết, gộp chỗ trùng, dùng lại thứ đã có trong app/ và server/. Không viết dồn để giảm ký tự. Người chơi và admin không thấy khác biệt nào.

**Independent Test**: chụp ảnh mọi trang và các bước chơi (khổ điện thoại và máy tính) trước và sau khi dọn, cùng dữ liệu, cùng phản hồi máy chủ: ảnh giống hệt từng điểm ảnh, trừ chỗ cố ý sửa lỗi (Story 5).

**Acceptance**: (1) `npm test`, `npm run check`, build đều qua; (2) ảnh trước/sau giống hệt; (3) báo số dòng mã thật (không tính comment, dòng trống) trước và sau.

### User Story 5 - Sửa lỗi audit tìm ra (P2)
Sửa các lỗi thật, nhỏ: ôn câu sai với mã ải trùm hỏng làm máy chủ báo lỗi 500; tạo tình huống hải tặc không giới hạn tần suất; vé đăng nhập dùng được hai lần; đổi cài đặt ở Hồ sơ không có tác dụng ngay sau khi đăng nhập; lưu nháp trò chuyện với vẹt ném lỗi khi bộ nhớ trình duyệt bị chặn; tên người gửi ở soi màn hình không chọn được bằng phím Enter; trang admin rò trình nghe phím, cột Cảnh báo sắp xếp sai, tên dạng câu mini game hiện thô. Theo lựa chọn của người dùng, sửa cả: ô Thời gian ở màn kết cộng cả thời gian ngồi ở màn chúc mừng; icon lý do ở mini game thông báo luôn đỏ; thẻ thông tin cột phải trông như nút; mẹo hôm nay đổi lúc 7 giờ sáng.

**Acceptance**: mỗi lỗi có cách tái hiện trước sửa và không còn sau sửa; lỗi có logic thì có test.

### Edge Cases
- Bài chỉ còn đúng câu vừa sai lần hai: bài kết thúc ngay (thắng nếu còn tim).
- Sai lần hai ở câu cuối mà hết tim: thua như cũ, có Sửa sai.
- Lượt gửi lại vì mất mạng: máy chủ vẫn trả đúng kết quả cũ (luật gửi lại không đổi).
- Màn hình có vùng cuộn đã cuộn xuống lúc thua: mảnh kính giữ đúng vị trí cuộn.
- Thiết bị yếu, bật giảm chuyển động: không vỡ kính, không lửa, như cũ.

## Requirements

### Functional Requirements
- **FR-001**: Trong bài học, ôn câu sai, luyện theo năng lực, sửa sai: một câu sai quay lại cuối hàng tối đa một lần.
- **FR-002**: Máy chủ tính thắng bài khi chưa hết tim và mọi câu của bài đã đúng, hoặc đã sai hai lần.
- **FR-003**: Thanh tiến độ tính cả câu đã bỏ qua sau lần sai thứ hai.
- **FR-004**: Bộ dựng bài không lấy một tình huống hai lần trong một bài; hết tình huống của chương thì mượn chương khác trước khi lặp.
- **FR-005**: Hiệu ứng vỡ kính không tạo lớp đồ hoạ cỡ màn hình cho từng mảnh; hình giữ như cũ.
- **FR-006**: Lửa chuỗi đúng: dải lửa thấp, đốm lửa to, nhiều, có quầng sáng.
- **FR-007**: Dọn mã không đổi giao diện, đường dẫn, mã trạng thái, dạng phản hồi, khoá lưu trữ, giới hạn tần suất, kiểm quyền, số liệu nghiên cứu.
- **FR-008**: Sửa các lỗi ở Story 5.

### Key Entities
- **Lượt chơi**: danh sách câu, các câu trả lời máy chủ đã chấm (mỗi câu có thể có hai lần trả lời).

## Success Criteria

### Measurable Outcomes
- **SC-001**: 0/1200 bài mô phỏng có tình huống trùng (trước sửa: 532/1200).
- **SC-002**: Không câu nào hiện quá hai lần trong một lượt bài học.
- **SC-003**: Đỉnh bộ nhớ đồ hoạ lúc vỡ kính (khổ iPhone 14 Pro Max) giảm ít nhất 50%.
- **SC-004**: 100% ảnh chụp trước/sau dọn mã giống hệt, trừ chỗ sửa lỗi có chủ đích.
- **SC-005**: Số dòng mã thật của app/ + server/ giảm; báo con số thật so với đích 50%.

## Assumptions
- Luật quay lại một lần áp dụng cho mọi người, kể cả tài khoản đang thực nghiệm (người dùng chọn 2026-12-11); khi báo cáo nghiên cứu nêu mốc đổi luật này.
- Đích 50% là mong muốn; nếu giữ y nguyên hiển thị và cơ chế không đạt được thì dừng ở mức an toàn tối đa và báo số thật (người dùng chọn).
- Đo mã: app/ + server/, bỏ comment và dòng trống; scripts dựng tài sản và test không tính.
- Không có iPhone thật để thử; đo trên WebKit (Playwright) khổ iPhone 14 Pro Max và iOS Simulator.
