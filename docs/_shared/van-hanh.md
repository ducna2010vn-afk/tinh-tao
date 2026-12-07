# Vận hành: lệnh chạy, kiểm tra, triển khai

Một chỗ duy nhất cho các lệnh; chạy từ gốc repo.

## Kiểm tra
- `npm test`: test logic (chấm điểm, thưởng, chọn câu, thống kê).
- `npm run check`: kiểm dữ liệu câu hỏi.
- `npx nuxt build`: bản build như trên Vercel.
- `python3 -I _tools/links.py`: mọi link và đường dẫn trong tài liệu còn đúng.

## Chạy thử trên máy
- `NUXT_SESSION_PASSWORD=$(openssl rand -hex 24) npx nuxt dev --port 3000` (preview tên `tinh-tao`). Thiếu khoá phiên thì API chơi báo "Empty password".
- Bản build đặt cookie Secure nên Safari trên http://localhost không đăng nhập được; dùng `nuxt dev`.
- Dữ liệu chạy máy ở `.data/kv` (đã gitignore). Muốn xem đáp án một lượt khi test: thêm tạm route chỉ chạy ở dev, xoá trước khi commit.

## Commit và triển khai
- Commit: `git -c user.name="Nguyễn Anh Đức" -c user.email="ducna2010.vn@gmail.com" commit`, cuối message có dòng Co-Authored-By của Claude.
- Không commit `.env`, `.data/`, file CSV báo cáo lỗi (có email người gửi); không sửa file docx báo cáo.
- Triển khai: push `main` lên GitHub `ducna2010vn-afk/tinh-tao` (repo private, credential helper lấy token bằng `gh auth token -u ducna2010vn-afk`); Vercel tự build (project `tinh-tao`, team ducanh14).
- Xem trạng thái deploy: `GH_TOKEN=$(gh auth token -u ducna2010vn-afk) gh api repos/ducna2010vn-afk/tinh-tao/commits/<sha>/statuses --jq '.[0].state'`.
