# Quy trình viết kho bản án (đọc lại sau khi nén ngữ cảnh)

- Nguồn: /Users/nguyenanhduc/Downloads/Kich-ban-theo-loai-game.md → parse.py → raw.json → split.py → items.json + b00..b27.txt (747 kịch bản, đã gộp trùng).
  - b00-b10: hạng A G4 (hội thoại) → viết dạng rẽ nhánh "s".
  - sau đó A G1/G2 (tin nhắn → dạng "p"), A G3 (giấy tờ, bill giả → "p" hoặc "s"), A G8 (an toàn thiết bị → trắc nghiệm "q"), rồi hạng B (một dòng tóm tắt; G4 → rẽ nhánh 1 bước, G1/G2/G3 → "p", G8 → "q").
- Viết vào out/NN.json theo đúng số lô. Định dạng gọn ghi trong đầu conv.py.
- Chạy: `python3 -I conv.py` (ghi thẳng tinh-tao/app/data/cases.json khi không lỗi). Sửa nhãn: `python3 -I fix.py out/NN.json "cũ" "mới" ...`.
- Luật hay vấp: nhãn lựa chọn đúng không được dài nhất một mình (viết nhãn sai dài hơn), nhãn ≤ 8 chữ, 4 lựa chọn mỗi bước, có kết tốt và xấu, không tên thương hiệu thật, không gạch ngang dài.
- Kênh tin nhắn: Zalo, Messenger, Facebook, SMS, Telegram, email, app. "call" = cuộc gọi, "video" = gọi video.
- Đã nối vào game: app/utils/course.ts (CASES vào BANK và SCENARIOS, bài 0 lấy 2 tin bản án, thử thách 30% rẽ nhánh), scripts/check-data.mjs kiểm kho.
- Giao diện một màn hình + đổi tên CyberSafe đã commit (918b44e, cfa43ee). Chưa push phần nội dung.
- Cuối cùng: tạo câu sắp xếp G7 tự động từ diễn biến (43 mã ở mục 7), npm run check, build, thử trong Safari, commit, push, cập nhật docs/README.
