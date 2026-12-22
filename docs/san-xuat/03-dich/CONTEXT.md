# Dây chuyền 03: dịch tiếng Anh

## Thứ tự
`ui → questions → scenarios → nhi → phim → cases`. Bảng thuật ngữ: `docs/_shared/thuat-ngu-en.md`.

## Dịch máy
```bash
node scripts/dich.mjs --bo questions --toi-da 10   # thử
node scripts/dich.mjs --bo questions               # chạy hết, dừng giữa chừng thì chạy lại lệnh này
node scripts/dich.mjs --bo cases --lai             # dịch lại mục hỏng (xem .cache/dich-hong-cases.json)
```

## Duyệt
`node scripts/duyet.mjs --nguoi <tên>` rồi mở `http://localhost:4177`. Phím: `J`/`K` qua lại, `A` duyệt, `E` sửa, `F` đổi lọc.

Năm luật duyệt:
1. Giữ nghĩa và mức nguy hiểm của câu gốc.
2. Giữ đủ cụm dấu hiệu, tô màu hai bên phải khớp nhau.
3. Tiền viết `5,500,000 VND`.
4. Tên người không dấu.
5. Câu ngắn như bản Việt.

## Ước lượng
Kho ~950 mục × ~1 phút ≈ 16 giờ; giao diện ~700 chuỗi × ~15 giây ≈ 3 giờ.

## Kiểm
`npm run check` in `en: đã duyệt X/Y` từng bộ. Chỉ bật cờ `en` khi mọi bộ 100%.
