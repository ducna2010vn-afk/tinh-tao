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
- Thử hải tặc: thêm `PIRATE_FORCE=1` vào lệnh dev (lượt bài thường nào cũng có hải tặc, bỏ giới hạn ngày; không có khoá Gemini thì dùng tình huống mẫu). `node scripts/pirate-sample.mjs 30` gom 30 mẫu Gemini thật vào `docs/mo-phong/hai-tac-mau.md` (cần `NUXT_GEMINI_API_KEY`). Dựng lại đồ hoạ: `node scripts/make-pirate-riv.mjs`.
- Benchmark tải (không đụng Upstash thật): `npm run build` với `NITRO_PRESET=node-server`, chạy `node scripts/bench/mock-upstash.mjs 8079 3` (kho giả đếm lệnh), chạy server `KV_REST_API_URL=http://127.0.0.1:8079 KV_REST_API_TOKEN=x NUXT_SESSION_PASSWORD=<32 ký tự> NUXT_TRUST_PROXY=1 PORT=3100 node .output/server/index.mjs`, rồi `bash scripts/bench/run.sh u500 N=500 RAMP=60 LESSONS=3`. Kết quả ở `scripts/bench/out/` (không commit). Mỗi lần chạy nên khởi động lại kho giả.
- Gemini: `NUXT_GEMINI_API_KEY` nhận nhiều khoá cách nhau bằng dấu phẩy (máy này để trong `.env`, không commit; trên Vercel phải tự thêm). Máy chủ chia lượt cho các khoá; khoá nào bị 429/5xx/lỗi mạng thì nghỉ tạm (429: 60 s hoặc theo `retry-after`) và chuyển ngay khoá khác, hết khoá thì xuống `NUXT_GEMINI_FALLBACK_MODEL` (mặc định `gemini-3.1-flash-lite`). `NUXT_GEMINI_MODEL` cho hải tặc, `NUXT_GEMINI_CHAT_MODEL` cho chatbot (trống thì dùng chung). Gọi với `thinkingLevel: low`.
- Xem khổ điện thoại: thêm `TEST_FRAME=1` vào lệnh dev rồi mở một trang chứa `<iframe src="/..." width=390 height=844>` cùng nguồn (cửa sổ Safari không thu nhỏ dưới ~1088 px).
- Dữ liệu chạy máy ở `.data/kv` (đã gitignore). Muốn xem đáp án một lượt khi test: thêm tạm route chỉ chạy ở dev, xoá trước khi commit.

## Commit và triển khai
- Commit: `git -c user.name="Nguyễn Anh Đức" -c user.email="ducna2010.vn@gmail.com" commit`, cuối message có dòng Co-Authored-By của Claude.
- Không commit `.env`, `.data/`, file CSV báo cáo lỗi (có email người gửi); không sửa file docx báo cáo.
- Triển khai: push `main` lên GitHub `ducna2010vn-afk/tinh-tao` (repo private, credential helper lấy token bằng `gh auth token -u ducna2010vn-afk`); Vercel tự build (project `tinh-tao`, team ducanh14).
- Xem trạng thái deploy: `GH_TOKEN=$(gh auth token -u ducna2010vn-afk) gh api repos/ducna2010vn-afk/tinh-tao/commits/<sha>/statuses --jq '.[0].state'`.
