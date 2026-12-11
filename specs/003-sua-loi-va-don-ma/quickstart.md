# Quickstart: kiểm đợt 003

Lệnh chạy từ gốc repo, Node ở `~/.local/lib/node/bin`.

## 1. Test và dữ liệu
```sh
npm test            # tất cả qua, gồm test luật quay lại, dựng bài không trùng
npm run check       # OK
npx nuxt build      # Build complete
```

## 2. Đếm mã
```sh
node <scratchpad>/measure.mjs          # TỔNG: ... dòng mã, ... KB
node <scratchpad>/measure.mjs --files  # từng file, nặng nhất trước
```
Mốc trước đợt dọn: 10.701 dòng / 756,2 KB.

## 3. So ảnh (chạy nền, không cần mở trình duyệt)
```sh
# bản build mốc đã giữ ở <scratchpad>/out-base, chạy cổng 3001
PORT=3001 NUXT_ADMIN_PASSWORD=admin-local-12345 NUXT_SESSION_PASSWORD=<32+ ký tự> node <scratchpad>/out-base/server/index.mjs
cd <scratchpad>/pw
node vr2.mjs record vr-base     # một lần, trên bản mốc: ghi ảnh + phản hồi API
# build bản mới, chạy cổng 3001 thay bản mốc, rồi:
node vr2.mjs replay vr-new
node cmp.mjs vr-base vr-new     # mong đợi: giống hệt N/N, trừ ảnh có lỗi giao diện cố ý sửa
```
Ảnh lệch được ghi ra `vr-new-diff/` (điểm đỏ là chỗ khác).

## 4. Chơi thử
- Playwright: lượt thua bài 1-4 trên khổ iPhone 14 Pro Max, không có lỗi JS, tới được màn kết quả.
- Safari thật (mcp-safari): một bài thắng và một bài thua, ở khổ máy tính và khổ điện thoại.
- Câu sai hai lần không hiện lần ba. Lửa chuỗi hiện từ 3 câu đúng.
