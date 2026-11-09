# Tỉnh Táo

Trò chơi luyện nhận diện lừa đảo trực tuyến cho mọi lứa tuổi, giao diện theo kiểu app Duolingo. Đề tài KHKT 2026, THPT chuyên Ngoại ngữ.

## Chạy trên máy

```bash
npm install
npm run dev        # http://localhost:3000
npm run check      # kiểm tra dữ liệu câu hỏi và khuôn sinh ngẫu nhiên
```

## Có gì

- **Học** (`/`): lộ trình 6 chương (Ở nhà, Ngân hàng, Mua sắm, Gia đình, Mạng xã hội, Kiếm tiền). Mỗi chương có 4 bài, 1 rương và 1 bài trùm. Mở khóa lần lượt. Câu sai sẽ quay lại cuối bài, có 5 tim.
- **Thử thách** (`/thu-thach`): chơi tới khi thua, lấy điểm cao nhất. Có 3 chế độ: *Một mạng*, *Ba mạng*, *Ví tiền và Uy tín* (bỏ lọt lừa đảo thì mất tiền, nghi ngờ nhầm tình huống thật thì mất uy tín).
- **Hồ sơ** (`/ho-so`): chuỗi ngày, KN, độ chính xác theo chủ đề, cài đặt (cỡ chữ, âm thanh, đọc to).
- **5 dạng câu hỏi:**
  - Trắc nghiệm và tình huống rẽ nhánh
  - Đúng/Sai
  - Sắp xếp các bước
  - Soi màn hình (chạm vào chi tiết đáng ngờ)
  - Lướt hộp thư (thật hay lừa)
  - Cuộc gọi nóng nhiều lượt

## Nội dung

- `app/data/questions.json`: 39 câu (36 câu theo 11 nhóm N1–N11 và 3 câu đối chứng C1–C3), chuyển từ báo cáo *KQ tổng hợp tình huống và bộ câu hỏi lừa đảo trực tuyến*. Giữ nguyên bối cảnh, đáp án, phản hồi và nguồn.
- `app/utils/templates.js`: 18 khuôn tin nhắn và 4 khuôn cuộc gọi, sinh biến thể ngẫu nhiên có seed. Mọi thương hiệu, số điện thoại, tên miền đều là hư cấu.

## Dữ liệu

Tiến độ và nhật ký từng quyết định (câu nào, đúng/sai, thời gian phản hồi, seed) hiện lưu trong `localStorage` của máy. Phần gửi về máy chủ và trang admin chưa làm.
