# Research: tối ưu lượt gọi máy chủ

Số đo gốc ở [spec.md](spec.md#bối-cảnh-số-đo-trước-khi-sửa-2026-12-12). Hạn mức tra ngày 2026-12-12: upstash.com/pricing/redis, vercel.com/docs/plans/hobby, resend.com/pricing; tài liệu Gemini qua context7.

## R1. Quét kho (SCAN)
- Driver upstash của unstorage gọi SCAN không có COUNT, Redis mặc định 10 khoá mỗi lệnh. Kho ~10 nghìn khoá thì một lần `getKeys('users')` tốn ~1000 lệnh. Bảng xếp hạng gọi mỗi 30 giây mỗi instance: 40% lệnh trong benchmark 500 người, 85% ở 2000 người.
- Quyết định: `scanCount: 1000` (một dòng) cho mọi chỗ còn liệt kê khoá (admin); bỏ hẳn quét trên đường chơi (R6).

## R2. Kiểm chủ lượt
- answer/step/end/events gọi `sessionUser` = mở cookie + GET bản ghi tài khoản (tới vài chục KB) chỉ để so uid.
- Cookie `tt-user` là phiên h3 niêm phong (iron) bằng `sessionPassword`, chứa `uid` và `v`; không giả được.
- Quyết định: `sessionUid` chỉ mở cookie. Kiểm `v` (phiên cũ sau đổi mật khẩu) giữ ở nơi tạo hành động mới: bắt đầu bài, session, đăng nhập, lưu cài đặt, dùng vật phẩm. Phiên cũ còn chơi nốt được lượt đã mở (tối đa 6 giờ), chấp nhận.

## R3. Đọc rời từng khoá
- Bắt đầu bài: GET tài khoản, `testStatus` (4 GET), `getPrefs` lần nữa, GET nhịp hải tặc: 7 lệnh đọc. End: GET xem trước + GETDEL + GET tài khoản 2 lần.
- Quyết định: một MGET cho mọi khoá của tài khoản; `statusOf(prefs, pre, mid, post)` thuần (testStatus gọi lại nó). End: GETDEL trước rồi kiểm chủ; sai chủ (hiếm) thì SET trả lại với TTL còn lại xấp xỉ (6 giờ), rương mở nhanh cũng SET trả.

## R4. Thu nhỏ bản ghi lượt: không làm
- Sau khi bỏ đọc tài khoản mỗi câu, mỗi bài ~12 lệnh → hạn mức lệnh cho ~40 nghìn bài/tháng. Bản ghi lượt trung vị 5 KB, đọc + ghi mỗi câu ~10 câu → ~100 KB/bài → ~4 GB/tháng ở mức đó, dưới 10 GB. Dựng lại câu từ ngân hàng theo mã không chắc đúng với câu sinh từ khuôn, rủi ro cao hơn lợi ích.

## R5. Giới hạn tần suất
- `rateLimit` = INCRBY + PEXPIRE trên kho mỗi lần gọi (run, run-end, events ×3, progress, bkt, use…). Học sinh dùng mạng riêng nên đếm theo IP trong RAM đủ chặn spam thao tác chơi.
- Giữ trên kho: đăng nhập, tạo tài khoản, gửi/kiểm mã, chat, sinh hải tặc (bảo mật hoặc tốn tiền), trần byte nhật ký chung cả trang.

## R6. Bảng xếp hạng
- Cũ: đọc mọi tài khoản (SCAN + MGET lô 20 + MGET prefs) mỗi 30 giây mỗi instance; 2000 người thì hỏng.
- Quyết định: ZSET theo ngày giờ Việt Nam `lb:<yyyy-mm-dd>` (member uid, score KN trong ngày), TTL 70 ngày (tiến độ cũng chỉ giữ `xpDay` 70 ngày). Ghi: khi `xpDay[hôm nay]` tăng sau end/use thì `ZINCRBY` phần tăng; lần đầu trong ngày của người đó (điểm mới = phần tăng) thì `EXPIRE` và `HSET lb:names uid tên-hiển-thị`. Đổi viết tắt tên ở cài đặt thì HSET lại.
- Đọc: ngày = `ZRANGE lb:<d> 0 -1 WITHSCORES`; tuần/tháng = `ZUNION n k1..kn WITHSCORES` (Upstash hỗ trợ, 1 lệnh); tên: `HMGET lb:names` 50 người đầu. Đệm 30 giây mỗi instance. Số người chơi: `SCARD stat:players` (đã có, đệm cùng `siteStats`). Xếp bằng KN rồi theo tên như `board()`.
- Hạng của mình: như cũ, thay điểm của mình bằng điểm tính từ tiến độ mới nhất (1 GET tài khoản khi đã đăng nhập).
- Dữ liệu cũ: lần đọc đầu thấy thiếu cờ `lb:init` thì giành khoá `SET lb:lock NX EX 60`, đọc mọi tài khoản một lần (getKeys với scanCount 1000), ZADD từng ngày trong `xpDay` và HSET tên, rồi đặt `lb:init`. Trong lúc nạp, instance khác dùng cách cũ (`board` trên mọi tài khoản) cho lần đó.
- Thưởng top 3: `payRanks` lấy hàng từ ZSET thay vì đọc mọi tài khoản; vẫn ghi `paid` trong tiến độ nên chạy lại không trao trùng.

## R7. Nhật ký
- Cũ: mỗi 10 quyết định gửi `/api/events` (1 lần gọi + ~7 lệnh), mỗi lô một khoá `events:<t>` không hết hạn; admin SCAN mọi khoá.
- Quyết định: `run/end` nhận thêm `events` (tối đa 200 dòng chưa gửi, chỉ khi đồng ý nghiên cứu); máy chủ làm sạch bằng `cleanEvents` (tách từ events.post.ts), cộng trần byte chung (1 INCRBY), `RPUSH ev:<ngày> …dòng` (1 lệnh). Trình duyệt chỉ tăng `sent` khi end thành công. `/api/events` giữ cho phần sót (gửi lúc mở app như cũ), cũng RPUSH. Bỏ gửi giữa bài.
- Admin: `readEvents` đọc khoá cũ `events:*` như trước rồi nối các danh sách `ev:*` (LRANGE theo lô 1000 dòng). Không chuyển dữ liệu nên không thể mất dòng; thứ tự theo `recv` giữ như cũ.

## R8. Dung lượng kho
- Trần 30 MB/ngày × 8 ngày = đầy 250 MB. Hạ trần chung 8 MB/ngày (≈ 16 nghìn quyết định/ngày), mỗi IP 2 MB/ngày.

## R9. Mở app
- Cũ (đã đăng nhập): `visit` + `auth/me` + `me/progress` + PUT `me/progress` + `pretest` = 5 lần gọi.
- Quyết định: `GET /api/session[?v=1]` trả `{ user, progress, pretest }`, `v=1` thì INCR lượt ghé (cờ sessionStorage như plugin cũ, plugin bị xoá). PUT chỉ gửi khi cài đặt/hồ sơ trên máy khác bản máy chủ. Đăng nhập/tạo tài khoản trả kèm `progress`, `pretest` để khỏi gọi thêm.

## R10. Đệm CDN
- Vercel CDN đệm phản hồi function có `s-maxage`; khoá đệm không gồm cookie, nên chỉ đặt cho phản hồi không phụ thuộc phiên: `/api/stats`, `/api/bkt`. Bảng xếp hạng và huy hiệu phụ thuộc phiên: không đệm CDN.
- `routeRules` `/api/**` đặt `no-store`; handler `setHeader` ghi đè (kiểm bằng curl trên bản build).

## R11. Tài khoản tên + mật khẩu
- Resend free 100 thư/ngày: đăng ký bằng mã thư chặn ở 100 học sinh/ngày.
- Tên: 3–30 ký tự, chữ (có dấu), số, khoảng trắng, `. _ -`; khoá chuẩn hoá = NFC, chữ thường, gộp khoảng trắng, bỏ đầu cuối. `uid = 'n_' + sha256('n:' + khoá)` 20 ký tự hex. Chỉ mục `uname:<khoá>` → uid, giành bằng `SET NX` (nguyên tử, hai người cùng tên cùng lúc chỉ một người được).
- Tài khoản email cũ: nạp chỉ mục một lần (cờ `uname:init`, khoá NX), tên trùng nhau thì ghi `!` (không ai đăng nhập bằng tên đó, không ai tạo được tên đó). Nạp trước lần tạo tài khoản và lần đăng nhập bằng tên đầu tiên.
- Đăng nhập: có `@` → đường email cũ; không → GET chỉ mục → GET tài khoản. Băm giả khi không có (chống dò).
- Gửi mã: chỉ gửi khi email có tài khoản; không có thì vẫn trả `{ resendIn: 60 }` (không lộ, không tốn thư). `complete` chỉ đặt lại mật khẩu cho tài khoản đã có.
- Giao diện: tab Tạo tài khoản = Tên + Mật khẩu (thanh độ mạnh), một bước. Đăng nhập: "Email hoặc tên". Quên mật khẩu: chỉ email.

## R12. Gemini
- Gemini 3 bỏ `thinkingLevel` thì mặc định `high` (tài liệu ai.google.dev qua context7). Code chưa đặt: mỗi lần chat, mỗi tình huống hải tặc tốn token suy luận mức cao. Đặt `low` (không trộn với `thinkingBudget` cũ, sẽ lỗi 400).
- Model hiện là `gemini-3.5-flash-lite` (bản nhẹ). Thêm `geminiChatModel` (mặc định rỗng = dùng `geminiModel`) để đổi model chat bằng biến môi trường. Chưa tra được hạn mức free theo model (trang hiện bằng JS): người dùng xem trong AI Studio.
- Chat gửi 6 lượt gần nhất thay vì 12.

## R13. Kho hải tặc dùng chung
- Mỗi lần hải tặc đều gọi Gemini (~4 giây). Quyết định: tình huống sinh thành công (đã qua kiểm tra) được `SADD pirate:pool:<thủ đoạn>:<tuổi>` nếu kho dưới 60 (`SCARD` chỉ trên đường sinh). Khi cần tình huống: `SRANDMEMBER`; có thì dùng lại với xác suất 85%, còn lại (hoặc kho rỗng) mới sinh mới. Giới hạn `pirate-day`/`pirate-all` chỉ tính lần sinh mới.
- Huỷ (2026-12-12): người dùng muốn hải tặc luôn là tình huống mới, kho dùng chung đã gỡ. Thay bằng chia lượt nhiều khoá + model dự phòng trong `server/utils/gemini.ts`.
