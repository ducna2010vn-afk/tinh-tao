# Dây chuyền 02: câu hỏi Thiếu nhi

## Đầu vào
KQ, các dòng gắn nhãn TE. Kiểu dữ liệu và ràng buộc: `specs/005-gop-y-a05/data-model.md` mục 5.

| Chương | Tên | Nguồn KQ |
|---|---|---|
| 7 | Game và quà ảo | 10.3; 3.1 (bản trẻ: làm nhiệm vụ nhận vật phẩm); dòng Nhóm 3 [B16] "nhắm cả trẻ em dịp hè" |
| 8 | Bạn trên mạng | 6.1, 6.2, 6.3 |
| 9 | Link và ứng dụng lạ | 9.5, 6.1 |
| 10 | Điện thoại của bố mẹ | 10.3, 9.1–9.4 |

**Không dùng**: 1.2 (bắt cóc online), 8.3 (xin ảnh riêng tư rồi đe doạ).

## Số mục mỗi chương
≥ 24 mục: ≥ 8 `hotspot`, ≥ 6 `inbox` (tin bình thường), ≥ 4 `choice`, ≥ 3 `order`, ≥ 3 `branch`.

## Cách viết
- Tin ≤ 40 chữ, giải thích ≤ 25 chữ, từ trẻ 8–12 tuổi hiểu.
- Người gửi: "bạn cùng lớp", "admin game", "người lạ", "nick của Na". Không tên thương hiệu, game, ứng dụng thật.
- Chữ cấm: danh sách `BANNED` trong `server/utils/pirate-guard.ts` và: bắt cóc, ảnh riêng tư, khoả thân, giết, chết, ma tuý.
- Câu có sẵn hợp chủ đề: thêm `"<id>": <chương>` vào `app/data/nhi-dung-lai.json`.

## Kiểm
`npm run check` in số mục từng dạng từng chương và mọi lỗi.
