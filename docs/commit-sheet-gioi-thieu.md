# Commit sheet: trang /gioi-thieu

- Register: system (trang thứ hai trong app có sẵn, giữ token của main.css, không thêm thư viện).
- Grammar: chaptered-editorial. Bốn chương đánh số thật theo noi-dung-landing.md, mỗi chương một màu nền.
- Điều hướng: thanh trên dính (logo về trang chủ, nút Chơi ngay), mục lục 4 chương ở hero.
- Điểm nhấn duy nhất: chương 2, chọn một nhóm lừa thì kịch bản 6 bước chạy lại, bước 4 và 5 tô đỏ, con dấu "Dừng" đập xuống.
- Màu: dùng bộ màu người chơi chọn (--brand, --bg, --surface...). Chữ màu nhấn dùng --accent (pha brand với heading) để đủ tương phản ở chế độ tối.
- Chữ: Nunito như toàn app. Đoạn văn tối đa 68ch.
- Chuyển động: một IntersectionObserver gắn `.in` cho phần tử có `data-r`; CSS chọn kiểu hiện theo loại nội dung (tiêu đề quét từ trái, danh sách hiện lần lượt, thẻ phóng nhẹ, trích dẫn trượt ngang, thanh số liệu dài dần). Mục chi tiết mở/đóng bằng Web Animations, đổi tab chuyển chéo hai thẻ chồng nhau. Giảm chuyển động thì tắt hết, không ẩn gì.
- Không có khẩu hiệu: tiêu đề trang mô tả trò chơi, dải cuối chỉ có vẹt và nút Chơi ngay.
- Tránh: lưới thẻ giống hệt nhau, dải số liệu ngay dưới hero, chữ gradient.
- Bỏ: mọi mã nguồn trong ngoặc vuông của bản nháp.
