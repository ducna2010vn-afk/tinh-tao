# API đổi trong spec 004

| API | Đổi |
|---|---|
| `GET /api/session[?v=1]` (mới) | → `{ user: PublicUser \| null, progress?: Progress & Prefs, pretest?: PretestStatus }`. `v=1`: cộng một lượt ghé. Thay `auth/me`, `visit`, `me/progress` (GET), `pretest` lúc mở app. |
| `POST /api/auth/register` (mới) | `{ name, password }` → `{ user, progress, pretest }`. 400 tên/mật khẩu không hợp lệ, 409 tên đã có người dùng, 429 quá nhiều. |
| `POST /api/auth/login` | `ident` là email hoặc tên. Trả thêm `progress`, `pretest`. 401 khi tên trùng ở tài khoản cũ kèm lời nhắn dùng email. |
| `POST /api/auth/code` | Chỉ gửi thư khi email đã có tài khoản; không có vẫn trả `{ resendIn: 60 }`. Trần chung 90 thư/ngày. |
| `POST /api/auth/complete` | Chỉ đặt lại mật khẩu cho tài khoản đã có (410 nếu không có). Trả thêm `progress`, `pretest`. |
| `POST /api/run/end` | Nhận thêm `events?: Event[]` (≤200), `player`, `age`, `ctx`; trả thêm `ev: số dòng đã nhận`. |
| `GET /api/stats`, `GET /api/bkt` | `Cache-Control: public, s-maxage=60, stale-while-revalidate=600`. |
| `POST /api/visit`, `GET /api/auth/me` | Giữ cho tương thích bản trình duyệt cũ đang mở; app mới không gọi. |
