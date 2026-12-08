# Feature Specification: Lộ trình 12 nút và cảnh minh hoạ Rive (đợt 1)

**Feature Branch**: `002-lo-trinh-12-nut`
**Created**: 2026-12-08
**Status**: Draft
**Input**: "Redesign lại tất cả các model trên web bằng Rive, đẹp như thuyền hải tặc, nhất là màn chọn màn chơi (ngôi nhà xấu, đơn giản, không chiều sâu, không đa dạng). Một chương nên có cả chục màn như Duolingo." Đã chốt: 12 nút mỗi chương; chuyển đổi tiến độ cũ giữ thành quả; người đang thực nghiệm giữ lộ trình cũ; chia đợt, đợt 1 là lộ trình.

## User Scenarios & Testing

### User Story 1 - Chương dài hơn (P1)
Mỗi chương có 12 nút: 9 bài, 2 rương giải lao, 1 ải trùm. Các bài luân phiên dạng câu (lướt hộp thư, soi màn hình, xử lý tình huống, cuộc gọi) để không lặp nhàm.

**Independent Test**: mở lộ trình bằng khách mới, đếm 12 nút mỗi chương, chơi bài 1..12 của chương 1, mỗi bài đúng dạng.

**Acceptance**: (1) khách mới thấy 12 nút/chương, mở dần như cũ; (2) rương chỉ mở khi xong các bài trước nó trong chương; (3) ải trùm ở nút cuối.

### User Story 2 - Không ai mất thành quả (P1)
Người chơi cũ (tài khoản và khách) được chuyển tiến độ sang lộ trình mới: bài đã xong vẫn tính xong, đã qua ải trùm thì cả chương xong.

**Acceptance**: (1) đã xong v1 `1-0,1-1,1-2` → v2 `1-0,1-1,1-3` xong, nút hiện tại là `1-2`; (2) đã qua trùm v1 `1-5` → cả 12 nút chương 1 xong; (3) chuyển đổi chỉ chạy một lần.

### User Story 3 - Thực nghiệm không bị ảnh hưởng (P1)
Tài khoản đang thực nghiệm (đồng ý nghiên cứu, chưa nộp Post-test thật) vẫn thấy và chơi đúng lộ trình 6 nút cũ, cả trên giao diện lẫn khi máy chủ kiểm bài. Nộp Post-test xong thì lần chơi kế tiếp chuyển sang lộ trình mới và được chuyển tiến độ.

### User Story 4 - Cảnh minh hoạ lộ trình (P2)
Cảnh trang trí hai bên lộ trình vẽ lại bằng Rive cùng phong cách vẹt và tàu hải tặc: nhiều lớp sáng tối tạo chiều sâu, chi tiết nhỏ, có chuyển động nghỉ liên tục khi nhìn thấy và phản ứng khi chạm. Mỗi chương có bộ cảnh riêng hợp chủ đề (4 cảnh/chương, 24 cảnh, không lặp giữa các chương).

**Acceptance**: (1) mỗi chương 4 cảnh khác nhau; (2) cảnh chuyển động mượt, dừng khi ra khỏi màn; (3) chạm vào cảnh có phản ứng; (4) bật giảm chuyển động thì hiện hình tĩnh.

### Edge Cases
- Tài khoản rời thực nghiệm giữa lúc đang mở lộ trình: lượt kế tiếp do máy chủ quyết định theo phiên bản mới; giao diện tải lại tiến độ.
- Khách: không thuộc thực nghiệm, luôn lộ trình mới; tiến độ trên máy chuyển đổi một lần.
- Lượt chơi bắt đầu trước khi đổi phiên bản rồi kết thúc sau: kết quả ghi theo mã bài của lượt đó, không vượt quá số nút.

## Requirements
- **FR-001**: Lộ trình mới 12 nút/chương: `bai×3, ruong, bai×4, ruong, bai×2, trum` (vị trí 3 và 8 là rương, 11 là trùm).
- **FR-002**: Mỗi bài có dạng câu theo bảng luân phiên (hộp thư, soi màn hình, tình huống, cuộc gọi), không dạng nào lặp hai bài liền nhau.
- **FR-003**: Tiến độ có phiên bản lộ trình; máy chủ và giao diện dùng cùng phiên bản để vẽ, mở khoá, dựng bài, kiểm hợp lệ.
- **FR-004**: Chuyển v1→v2 theo bảng ánh xạ nút (0→0, 1→1, 2→3, 3→4, 4→5; trùm xong → cả chương), chạy một lần, có test.
- **FR-005**: Tài khoản đang thực nghiệm luôn v1, kiểm ở máy chủ.
- **FR-006**: Số bài để tính huy hiệu và % hồ sơ theo phiên bản của người chơi.
- **FR-007**: 24 cảnh Rive (4/chương), mỗi cảnh có hoạt ảnh nghỉ lặp và phản ứng chạm, ảnh SVG tĩnh dự phòng; chỉ dựng khi cảnh sắp vào màn hình.

## Success Criteria
- **SC-001**: 100% khách mới thấy 12 nút/chương; mọi bài 1..12 của 6 chương dựng được đúng dạng (`npm run check`).
- **SC-002**: 0 người chơi cũ mất bài đã xong (test chuyển đổi trên mọi tổ hợp tiến độ v1 của một chương).
- **SC-003**: 0 tài khoản thực nghiệm thấy/chơi được nút v2.
- **SC-004**: Lộ trình cuộn mượt ≥ 55 khung hình/giây khi có cảnh Rive; mỗi chương 4 cảnh khác nhau.

## Assumptions
- Thưởng, nhiệm vụ, BKT giữ nguyên cách tính; chỉ số bài tăng.
- Đợt 2 (landing, giới thiệu, hồ sơ, thử thách, vật phẩm) và đợt 3 (mini game) là spec sau.
