# Data model: khoá kho mới và đổi

| Khoá | Kiểu | Ghi | Đọc | TTL |
|---|---|---|---|---|
| `users:<uid>` | JSON tài khoản | như cũ; thêm `login` (tên đăng nhập chuẩn hoá) với tài khoản tạo bằng tên; `email` thành tuỳ chọn | `loadAccount` (MGET) | không |
| `uname:<khoá tên>` | chuỗi uid, hoặc `!` khi tên trùng ở tài khoản cũ | tạo tài khoản (`SET NX`), nạp một lần | đăng nhập bằng tên | không |
| `uname:init`, `uname:lock` | cờ / khoá nạp chỉ mục | một lần | trước lần tạo tài khoản, đăng nhập bằng tên | không / 60 s |
| `lb:<yyyy-mm-dd>` | ZSET uid → KN trong ngày (giờ VN) | `ZINCRBY` khi `xpDay[hôm nay]` tăng | `ZRANGE`/`ZUNION` | 70 ngày |
| `lb:names` | HASH uid → tên hiển thị (đã áp viết tắt) | lần đầu trong ngày của người đó; đổi viết tắt | `HMGET` 50 người đầu | không |
| `lb:init`, `lb:lock` | cờ / khoá nạp bảng điểm cũ | một lần | lần đọc xếp hạng | không / 60 s |
| `ev:<yyyy-mm-dd>` | LIST dòng nhật ký JSON | `RPUSH` (end, events) | admin `LRANGE` theo lô | không (như cũ) |
| `events:*` | khoá cũ | không ghi nữa | admin đọc như cũ | không |
| `rl:*` | bộ đếm | chỉ còn login, register, otp, chat, pirate gen, events-bytes chung | | theo khung |

**Tài khoản** (`User`): `{ uid, email?, login?, name, pass, created, progress?, progressAt?, sv? }`. `publicUser` trả `{ uid, email?, name }`. Tài khoản tên: `uid = n_…`, `login` = khoá chuẩn hoá, `name` = tên như người dùng gõ.

**Khoá tên**: `key(name) = name.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()`. Hợp lệ khi 3–30 ký tự, khớp `^[\p{L}\p{N} ._-]+$`u, không chứa `@`.

**Không đổi**: `runs:<id>` (lượt), `redeem:*`, `done:runs:*`, `prefs:*`, `pt:*`, `pirate:<who>` (nhịp), `stat:*`.
