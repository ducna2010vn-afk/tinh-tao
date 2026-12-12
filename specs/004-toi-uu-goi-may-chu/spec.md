# Feature Specification: Tối ưu lượt gọi máy chủ để chạy trên gói miễn phí

**Feature Branch**: `004-toi-uu-goi-may-chu` (làm trên `main`, như 001–003)
**Created**: 2026-12-12
**Status**: Draft
**Input**: "Benchmark xem server chịu được bao nhiêu người chơi cùng lúc, nếu không được hơn 500 thì tại sao và xử lý thế nào. Tối ưu hoá các lượt gọi máy chủ vì web hoàn toàn không có kinh phí, phải tối ưu tất cả những API free có thể. Tạm bỏ bắt buộc xác minh email khi tạo tài khoản (chỉ cần skip bước đó trong code, không thiết kế cơ chế mã lớp). Gemini gọi model nhẹ hơn cho tác vụ đơn giản."

## Bối cảnh: số đo trước khi sửa (2026-12-12)

Benchmark cục bộ: bản build Node, kho giả lập Upstash đếm lệnh (độ trễ 5 ms), bot đi đúng chuỗi API của trình duyệt, nghĩ 4–12 giây mỗi câu, 3 bài mỗi người, 70% có tài khoản. Script ở scratchpad phiên 2026-12-12 (`bench/`), sẽ chép vào `scripts/` khi làm.

| Người chơi cùng lúc | Trả lời câu p95 | Xếp hạng | Lệnh kho (6 phút) |
|---|---|---|---|
| 500 | 23 ms | p95 6 s | 123 nghìn (40% là quét kho) |
| 1000 | 22 ms | 115 lượt quá 15 s | 679 nghìn |
| 2000 | 349 ms | 1261 lượt hỏng | 2,6 triệu |

Máy chủ không sập. Thứ chặn là hạn mức gói miễn phí: kho Upstash 500 nghìn lệnh/tháng (một buổi 500 người dùng khoảng một phần tư), mail Resend 100 thư/ngày, Vercel Hobby 1 triệu lần gọi/tháng (mỗi bài khoảng 12,7 lần), nhật ký 30 MB/ngày lấp đầy kho 250 MB sau khoảng 8 ngày tải cao. Học sinh tự chơi trên máy và mạng riêng (nhà trường chỉ lan toả, không có buổi chơi tập trung), nên giới hạn theo IP không phải vấn đề; benchmark chung IP chỉ để tham khảo.

## User Scenarios & Testing

### User Story 1 - Hàng trăm người chơi cùng lúc vẫn mượt (P1)
Sau khi nhà trường lan toả, 500 học sinh trở lên chơi cùng lúc, mỗi em trên máy và mạng riêng. Ai cũng đăng nhập, chơi hết bài, lưu kết quả, xem bảng xếp hạng được.

**Independent Test**: benchmark 500, 1000, 2000 người, mỗi người một IP, 3 bài mỗi người.

**Acceptance**: (1) 0 lỗi máy chủ, 0 lỗi giới hạn tần suất với người chơi bình thường; (2) bảng xếp hạng mở dưới 1 giây ở 95% lượt, cả ở mức 2000 người; (3) trả lời câu vẫn dưới 100 ms ở 95% lượt (cục bộ).

### User Story 2 - Một tháng chơi không hết hạn mức kho (P1)
Web chạy cả tháng trên gói miễn phí mà không bị khoá đọc ghi vì hết lệnh hay băng thông.

**Independent Test**: benchmark đếm lệnh và byte của kho trước/sau, cùng kịch bản.

**Acceptance**: (1) trung bình tối đa 15 lệnh kho cho một bài của người có tài khoản (gồm bắt đầu, mọi câu, kết thúc, nhật ký); (2) không còn lệnh quét toàn kho nào trên đường chơi và xem xếp hạng; (3) băng thông kho không thành giới hạn trước số lệnh; (4) từ đó tính ra số bài/tháng chịu được, ghi vào HANDOVER.

### User Story 3 - Tạo tài khoản chỉ bằng tên và mật khẩu (P1)
Học sinh tạo tài khoản bằng tên và mật khẩu là chơi được ngay, không cần email, không chờ thư. Tên là duy nhất (không phân biệt hoa thường, khoảng trắng thừa). Tài khoản email cũ giữ nguyên dữ liệu, đăng nhập bằng email hoặc tên kèm mật khẩu; quên mật khẩu thì vẫn nhận mã qua email như cũ. Không tạo tài khoản mới bằng email được nữa.

**Independent Test**: tạo tài khoản bằng tên mới, đăng xuất, đăng nhập lại bằng tên viết hoa khác; tài khoản email cũ đăng nhập bằng email và bằng tên; thử gửi mã tới email chưa có tài khoản.

**Acceptance**: (1) tạo tài khoản không gửi thư nào; (2) tên đã có người dùng (kể cả tên của tài khoản email cũ) thì báo trùng; (3) tài khoản cũ đăng nhập được bằng email và bằng tên, trừ khi tên đó trùng với tài khoản khác (khi đó báo dùng email); (4) gửi mã chỉ tới email đã có tài khoản, không lộ email nào đã có tài khoản; đường đặt lại mật khẩu không tạo được tài khoản mới; (5) có giới hạn tần suất tạo tài khoản; (6) tài khoản tạo bằng tên không có cách lấy lại mật khẩu (chấp nhận).

### User Story 4 - Ít lần gọi máy chủ hơn khi mở app và xem trang (P2)
Mở app, xem trang giới thiệu, xem bảng xếp hạng tốn ít lần gọi máy chủ hơn; người chơi không thấy khác gì.

**Independent Test**: đếm lần gọi máy chủ khi mở app và chơi một bài, trước/sau.

**Acceptance**: (1) mở app (đã đăng nhập) còn tối đa 1 lần gọi máy chủ thay vì 3; (2) nhật ký gửi kèm lần kết thúc bài, không thành lần gọi riêng trong lúc chơi; (3) số liệu trang giới thiệu được bộ nhớ đệm phía mạng phân phối (số liệu cũ tối đa khoảng 1 phút); (4) số lần gọi mỗi bài giảm ít nhất 10%.

### User Story 5 - Dữ liệu nghiên cứu không mất, không lệch (P1)
Nhật ký quyết định của người chơi, bài khảo sát Pre/Mid/Post và tiến độ được giữ đủ khi đổi cách lưu. Nhóm thực nghiệm chơi như cũ.

**Independent Test**: chạy script chuyển dữ liệu trên bản sao kho; so số dòng nhật ký và nội dung trang admin, file xuất trước/sau.

**Acceptance**: (1) số dòng nhật ký trước = sau, nội dung từng dòng giữ nguyên; (2) file xuất admin (CSV/SPSS) trước/sau giống nhau về dữ liệu; (3) bảng xếp hạng sau khi nạp lại từ dữ liệu cũ khớp bảng tính theo cách cũ; (4) lượt chơi đang dở lúc deploy không hỏng (hoặc báo "lượt không còn hiệu lực" như hiện nay).

### User Story 6 - Ít gọi Gemini hơn (P3)
Hải tặc và chatbot vẫn chạy, nhưng tốn ít lượt gọi Gemini, phần đơn giản dùng model nhẹ hơn.

**Acceptance**: (1) tình huống hải tặc đã sinh và đã qua kiểm tra nội dung được dùng lại cho người khác; chỉ gọi Gemini khi kho tình huống dùng chung còn ít; (2) chatbot gửi ít ngữ cảnh hơn và có trần độ dài câu trả lời; (3) tác vụ đơn giản (nêu rõ trong plan) dùng model nhẹ hơn, đổi được bằng biến môi trường; (4) nội dung AI vẫn qua kiểm tra tự động như cũ.

### Edge Cases
- Hai lần gửi kết thúc bài cùng lúc: chỉ một lần được tính (giữ như hiện nay).
- Người khác cầm mã lượt của mình: không trả lời hay kết thúc hộ được.
- Đổi mật khẩu ở máy khác: phiên cũ không bắt đầu bài mới hay lưu tiến độ được nữa.
- Instance mới khởi động giữa buổi: giới hạn tần suất đếm trong bộ nhớ bắt đầu lại từ 0; chấp nhận, vì đăng nhập và AI vẫn đếm chung.
- Nhật ký đến khi bài kết thúc lỗi mạng: trình duyệt giữ lại, gửi lần sau, không mất.
- Đổi ngày/tuần/tháng theo giờ Việt Nam: bảng xếp hạng sang kỳ mới đúng 0 giờ, thưởng top 3 kỳ cũ trao một lần.
- Kho gần đầy: nhật ký bị chặn trước, đăng nhập và lưu tiến độ không bị ảnh hưởng.

## Requirements

### Functional Requirements
- **FR-001**: Đường chơi (bắt đầu, trả lời, cuộc gọi, kết thúc) MUST không đọc bản ghi tài khoản chỉ để kiểm chủ lượt; kiểm bằng danh tính trong phiên đã ký.
- **FR-002**: Bắt đầu bài MUST đọc mọi dữ liệu cần (cài đặt, khảo sát, nhịp hải tặc) trong một lần đọc kho.
- **FR-003**: Kết thúc bài MUST lấy-và-xoá lượt trong một lệnh, vẫn chỉ tính một lần và vẫn kiểm chủ lượt.
- **FR-004**: Băng thông kho MUST đủ cho số bài tối đa mà hạn mức lệnh cho phép trong một tháng (đo bằng benchmark); không cần thu nhỏ bản ghi lượt nếu đã đủ.
- **FR-005**: Giới hạn tần suất cho thao tác chơi MUST đếm trong bộ nhớ máy chủ (vẫn theo IP); chỉ đăng nhập, đăng ký, gửi mã, AI đếm chung qua kho.
- **FR-006**: Bảng xếp hạng ngày/tuần/tháng MUST đọc được mà không duyệt mọi tài khoản; thưởng top 3 vẫn đúng như cũ.
- **FR-007**: Nhật ký MUST ghi vào danh sách theo ngày, gửi kèm kết thúc bài; trang admin và file xuất đọc theo ngày; có script chuyển nhật ký cũ không mất dòng.
- **FR-008**: Mọi chỗ còn phải liệt kê khoá (trang admin, nạp số tài khoản) MUST lấy nhiều khoá mỗi lệnh.
- **FR-009**: Kho MUST không đầy vì nhật ký: trần ghi nhật ký mỗi ngày đủ thấp để giữ chỗ cho tài khoản và tiến độ.
- **FR-010**: Mở app MUST gộp lấy tài khoản, tiến độ và đếm lượt truy cập vào một lần gọi.
- **FR-011**: Số liệu công khai (trang giới thiệu, tham số BKT) MUST cho phép bộ nhớ đệm phía mạng giữ khoảng 1 phút. Phản hồi phụ thuộc phiên (bảng xếp hạng kèm hạng của mình, huy hiệu) MUST không đệm chung; chúng dùng bộ nhớ đệm trong máy chủ.
- **FR-012**: Trang giới thiệu MUST không hỏi lại số liệu liên tục mỗi 30 giây.
- **FR-013**: Tạo tài khoản MUST chỉ bằng tên (duy nhất) và mật khẩu; đăng nhập MUST nhận email hoặc tên; mã email chỉ dùng để đặt lại mật khẩu tài khoản email đã có.
- **FR-014**: Tình huống hải tặc MUST luôn sinh mới bằng Gemini cho mỗi lượt (người dùng chốt 2026-12-12: không dùng lại tình huống); lỗi một khoá hay một model thì chuyển ngay sang khoá/model khác.
- **FR-015**: Chatbot MUST cắt ngữ cảnh và đặt trần độ dài trả lời; model cho tác vụ đơn giản đổi được bằng cấu hình.
- **FR-016**: Benchmark MUST được lưu vào repo và chạy lại được bằng một lệnh, in số lệnh kho, byte, lần gọi, độ trễ.

### Key Entities
- **Lượt chơi**: mã lượt, chủ lượt, chế độ, bài, thời điểm, danh sách câu (mã câu + phần đáp án đã xáo), câu trả lời đã chấm, số lần sai, cuộc gọi đang dở, hải tặc.
- **Tài khoản**: thêm tên đăng nhập chuẩn hoá (duy nhất); email trở thành tuỳ chọn (chỉ tài khoản cũ có).
- **Bảng điểm kỳ**: KN của mỗi tài khoản trong một ngày, tuần, tháng (giờ Việt Nam).
- **Nhật ký ngày**: các dòng quyết định nhận trong một ngày.
- **Kho tình huống hải tặc**: các tình huống AI đã sinh và đã qua kiểm tra nội dung.

## Success Criteria
- **SC-001**: 500 người chơi cùng lúc (mạng riêng): 0 lỗi giới hạn tần suất, 0 lỗi máy chủ.
- **SC-002**: Bảng xếp hạng dưới 1 giây ở 95% lượt tại 500, 1000, 2000 người.
- **SC-003**: Tối đa 15 lệnh kho mỗi bài (có tài khoản), giảm từ khoảng 82 (gồm quét kho).
- **SC-004**: Ở số bài tối đa mà hạn mức lệnh cho phép, tổng băng thông kho một tháng dưới 10 GB.
- **SC-005**: Mở app đã đăng nhập: 1 lần gọi máy chủ; mỗi bài giảm ít nhất 10% lần gọi.
- **SC-006**: Tạo tài khoản mới: 0 thư gửi đi.
- **SC-007**: Chuyển nhật ký: số dòng trước = sau; file xuất admin giữ nguyên dữ liệu.
- **SC-008**: `npm test`, `npm run check`, build qua; chơi thử thật trên điện thoại và máy tính không thấy khác biệt.

## Assumptions
- Không chạy benchmark vào production (đốt hạn mức thật); số đo cục bộ dùng kho giả lập có độ trễ, đếm lệnh như Upstash tính.
- Người dùng chốt (2026-12-12): tài khoản mới chỉ có tên và mật khẩu, không email, không lấy lại mật khẩu được; không làm mã lớp. Học sinh chơi bằng máy, mạng riêng.
- Không đổi luật chơi, giao diện (trừ bỏ bước nhập mã khi đăng ký), cách chấm điểm và chống gian lận.
- Mỗi câu vẫn gọi máy chủ để chấm (giữ nguyên tắc II), nên số lần gọi Vercel không giảm mạnh được; trọng tâm là kho.
- Deploy phần đổi nhật ký và xếp hạng vào lúc ít người chơi, chạy script chuyển dữ liệu ngay sau deploy.
- Hạn mức Gemini free của từng model xem trong AI Studio của dự án; plan chọn model nhẹ sau khi kiểm.
