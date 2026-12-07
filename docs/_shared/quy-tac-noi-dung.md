# Quy tắc nội dung câu hỏi và giao diện chơi

Các điều người dùng đã chốt, áp dụng cho mọi câu hỏi và mọi tính năng mới. Nguyên tắc chung (dùng lại cái có sẵn, an toàn cho trẻ, ít chữ) ở [constitution](../../.specify/memory/constitution.md); file này chỉ giữ quy tắc riêng về nội dung. Nguồn gốc: [plan đợt 3 mục 1](../_archive/dot-3/plan.md).

## Tình huống rẽ nhánh
- Là một dạng câu trong bài của các chương chính, không làm chế độ riêng, không hiện sơ đồ nhánh khi xong.
- Có thể kết thúc ngay sau lựa chọn đầu; dài nhất 4 lựa chọn (thường 3 là đủ). Mỗi bước 4 lựa chọn, chữ trên nút ngắn.
- Show, don't tell: lời dẫn chỉ ghi vai ("cháu nội"), tên riêng ("Minh Nguyễn") chỉ hiện trên thanh tiêu đề tin nhắn.
- Avatar nhân vật dùng ảnh trong `public/avatars/`, nền sau avatar theo bảng màu đang chọn.

## Trắc nghiệm
- Mỗi phương án 8-13 chữ, các phương án chênh nhau tối đa 3 chữ.
- Đáp án đúng không được là phương án dài nhất hay ngắn nhất duy nhất.
- Đề cho đủ bối cảnh mà vẫn gọn. Bảng đối chiếu lần rút gọn: [doi-chieu-cau-hoi.md](../_archive/dot-3/doi-chieu-cau-hoi.md).

## Giao diện chơi
- Tin nhắn dùng `app/components/PhoneScene.vue`, cuộc gọi dùng `CallScreen.vue`/`QCall.vue`, trắc nghiệm dùng `QChoice.vue`. Không viết lại.
- Chữ trên màn đăng ký, đăng nhập và màn chơi càng ít càng tốt; người chơi tự đọc, tự quan sát.
- Đơn vị thưởng là "KN".
