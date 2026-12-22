# Hợp đồng API: spec 005

Mọi API giữ cách làm hiện có: `defineEventHandler`, `localLimit`/`rateLimit` từ `server/utils/guard.ts`, lỗi bằng `createError({ statusCode, message })`, thông báo tiếng Việt (đợt 6 bọc `tr(event, …)`). Kiểu dữ liệu ở [data-model.md](../data-model.md).

## Chung

| Thứ | Quy ước |
|---|---|
| Link tiếng Anh | `?lang=en` trên bất kỳ trang nào: máy khách đặt `settings.lang = 'en'` và cookie như dòng dưới, rồi xoá tham số khỏi thanh địa chỉ (FR-040) |
| Cookie `lang` | `vi` hoặc `en`; máy khách đặt khi đổi ngôn ngữ: `lang=en; Path=/; Max-Age=31536000; SameSite=Lax`. Máy chủ đọc bằng `langOf(event, ts)`: tài khoản đang thực nghiệm luôn `vi`; cờ `en` tắt thì `vi` |
| Cờ | `featuresFor(ts)` trong `server/utils/features.ts`; API mới nào cũng kiểm cờ ở dòng đầu, cờ tắt trả 403 `Chưa mở` |
| Khách | `ts = null`, không bao giờ đang thực nghiệm; tuổi lấy từ thân yêu cầu như `run/index.post.ts:21` |

## Đổi trên API có sẵn

### `GET /api/session`

Query thêm: `src` (tuỳ chọn, chỉ đọc khi `v=1` và cờ `src` bật).

```jsonc
// khách
{ "user": null, "features": { "cai": true, "phim": true, "nhi": false, "src": true, "gopy": true, "en": false } }
// đã đăng nhập: thêm features vào accountPayload
{ "user": { … }, "progress": { … }, "pretest": { … }, "features": { … } }
```

`src` hợp lệ khi khớp `/^[a-z0-9-]{1,24}$/`, sai thì đếm vào `khac`. Đếm `HINCRBY stat:src:ghe <mã> 1`, đặt sau `addVisitor()` (cùng điều kiện `v=1`, cùng `localLimit 'visit'`).

### `POST /api/run`

Thân không đổi. Thêm luật cho mã bài chương 7–10:

| Điều kiện | Kết quả |
|---|---|
| `c >= 7` và (`!features.nhi` hoặc tuổi khác `<13` hoặc đang thực nghiệm) | 403 `Lộ trình này chưa mở` |
| `c >= 7` | `NODES = KID_COURSE.nodes`, `items = buildKidLesson(c, n, seed, did)`, không gọi `schedulePirate` |
| `c <= 6` | giữ nguyên mã hiện có (dòng 17–29) |

`RunRec` lưu `lang` (từ `langOf`) và `track`. Đợt 6: `buildLesson(…, lang)` và `buildKidLesson(…, lang)` nhận ngôn ngữ; chấm bài (`answer.post.ts`) không cần đổi vì đáp án nằm trong `run.items` đã dịch sẵn.

### `PUT /api/me/progress`

Thêm: nếu `inExperiment(ts)` và `body.profile.age` khác `prefs.profile.age` đã lưu → 403 `Đang làm thực nghiệm, chưa đổi tuổi được`. Thêm `seen` vào danh sách khoá được lưu (`PROGRESS_KEYS`).

### `POST /api/auth/register`

Thân thêm `src?: string` (cùng luật kiểm như trên). `NUXT_SIGNUP_CLOSED=1` → 503 `Tạm dừng tạo tài khoản mới, bạn vẫn chơi được không cần tài khoản`. Tạo xong và `src` hợp lệ → `HINCRBY stat:src:tk <mã> 1`.

### `POST /api/chat`, `POST /api/pirate`

`NUXT_AI_OFF=1` → 503 `Ớt đang nghỉ, mai hỏi tiếp nhé` (chat), 503 `Hải tặc đang nghỉ` (pirate); `schedulePirate` không hẹn khi `AI_OFF`. Ngôn ngữ theo `langOf`: `en` dùng `SYSTEM_EN`. Giới hạn ngày giữ nguyên.

### `clientIp(event)` (`server/utils/guard.ts`)

Khi `NUXT_BENCH_TOKEN` có giá trị và header `x-bench` bằng đúng giá trị đó: trả `bench-` + header `x-bench-id` (cắt 32 ký tự). Còn lại giữ nguyên.

## API mới

### `GET /api/phim/[id]`

`id` thuộc `c1`…`c10`.

| Điều kiện | Kết quả |
|---|---|
| `id` không có | 404 `Không có phim này` |
| `c1`–`c6` và `!features.phim` | 403 `Chưa mở` |
| `c7`–`c10` và (`!features.phim` hoặc `!features.nhi`) | 403 `Chưa mở` |
| còn lại | 200 `Film` (data-model mục 4); `lang = en` thì ghép bản dịch đã duyệt, nhịp nào thiếu bản dịch thì cả phim trả tiếng Việt kèm `"lang": "vi"` |

Header `Cache-Control: private, max-age=300`. Giới hạn `localLimit(event, 'phim', 120, 60_000)`. Kịch bản nạp bằng `import` tĩnh ở máy chủ (cùng cách `run` nạp `cases.json`).

### `POST /api/phim/[id]/xem`

```jsonc
{ "pct": 0 }                // mở phim → stat:phim <id>:mo
{ "pct": 100 }              // xem hết → <id>:xong
{ "pct": 42, "bo": 31 }     // bỏ qua ở giây 31 → <id>:bo
// khách gửi thêm (giống guest của /api/run):
{ "pct": 100, "guest": { "player": "p_ab12cd34", "age": "13-17", "consent": true } }
```

Trả `{ "ok": true }`. Đang thực nghiệm hoặc cờ tắt: trả `{ "ok": true }` mà không ghi gì. Ghi `evphim:<YYYY-MM-DD>` (RPUSH) chỉ khi đồng ý nghiên cứu và tuổi khác `<13`. `pct` ép về số nguyên 0–100, `bo` 0–600. Giới hạn `localLimit(event, 'phim-xem', 30, 60_000)`.

### `POST /api/dem`

Đếm sự kiện ẩn danh, không cần đồng ý vì không định danh.

```json
{ "k": "cai:hoi" }
```

`k` thuộc `cai:hoi`, `cai:dong-y`, `cai:tu-choi`, `cai:da-cai` (ghi `HINCRBY stat:cai <YYYY-MM>:<phần sau dấu :> 1`) hoặc `doi:nhi`, `doi:chinh`, `doi:en`, `doi:vi` (đổi lộ trình, đổi ngôn ngữ; ghi `HINCRBY stat:doi <phần sau dấu :> 1`); khác thì 400. Đang thực nghiệm: không ghi. Giới hạn `localLimit(event, 'dem', 20, 60_000)`. Trả `{ "ok": true }`.

### `POST /api/gop-y`

```json
{ "diem": 4, "thich": "Tình huống giống thật", "sua": "Chữ nhỏ trên iPad", "lienhe": "", "src": "fb-j2team", "man": "820x1180", "lang": "vi", "age": "18-59" }
```

| Điều kiện | Kết quả |
|---|---|
| `!features.gopy` hoặc đang thực nghiệm | 403 `Chưa mở` |
| `age` (tài khoản: `prefs.profile.age`; khách: thân) là `<13` | 403 `Chưa mở` |
| `diem` không thuộc 1–5, hoặc `thich` và `sua` đều rỗng, hoặc quá độ dài (data-model mục 8) | 400 `Góp ý chưa hợp lệ` |
| vượt `localLimit(event, 'gopy', 5, 3_600_000)` | 429 `Bạn gửi nhiều rồi, cảm ơn nhé` |
| vượt `rateLimit(event, 'gopy-all', 500, 86_400_000, …, 'all')` | 429 `Hôm nay đã nhận đủ góp ý` |
| hợp lệ | 201 `{ "ok": true }`; `RPUSH gy:list`, `LTRIM gy:list -5000 -1`, `HINCRBY stat:src:gy <src> 1` |

### `GET /api/admin/lan-toa`

Cần `requireAdmin(event)` (`server/utils/store.ts:32`).

```jsonc
{
  "nguon": [ { "src": "fb-j2team", "ghe": 812, "tk": 64, "gy": 19 } ],   // sắp theo ghe giảm dần
  "gopY": [ /* 200 Feedback mới nhất, mới trước */ ],
  "phim": { "c1": { "mo": 300, "xong": 190, "bo": 80 } },
  "cai": { "hoi": 120, "dong-y": 40, "tu-choi": 60, "da-cai": 38 }
}
```

Xuất file: thêm bộ `gop-y` vào `DATASETS` để dùng lại `GET /api/admin/export?dang=gop-y&dinh-dang=xlsx`.

### `GET /api/admin/tien-do`

Cần `requireAdmin`. Quét `users:*` (SCAN, như `scripts/xoa-thuc-nghiem.mjs`), lấy tối đa 200 tài khoản có `lastDay` gần nhất. Trả:

```json
[ { "uid": "u_…", "h": "1x9k2q", "done": 14, "xp": 820, "badges": 5, "streak": 3, "lastDay": "2026-12-19" } ]
```

`h` = FNV-1a của `JSON.stringify(progressOf(u))` đúng như đang lưu (không qua `ensureCourse`), để bắt mọi thay đổi dữ liệu đã lưu. Dùng cho `scripts/so-tien-do.mjs`.

### `POST /api/admin/xoa-tai-khoan`

Cần `requireAdmin`. Thân `{ "ident": "<tên đăng nhập hoặc email>" }`. Tìm `uid` theo `uname:<khoá>` như đăng nhập; không thấy → 404 `Không có tài khoản này`. Xoá theo danh sách ở research R13, trả:

```json
{ "uid": "u_…", "xoa": ["users:u_…", "prefs:u_…", "uname:…", "pt:pre:u_…"], "lb": 12 }
```

Ghi `console.log('[xoa]', uid, xoa.length)`. Không có hoàn tác: giao diện admin bắt gõ lại tên đăng nhập để xác nhận.

## Trang mới

| Đường dẫn | Ai vào được | Ghi chú |
|---|---|---|
| `/phim?c=<1–10>&tiep=<mã bài>` | cờ `phim` (chương 7–10 thêm `nhi`) | thiếu cờ thì chuyển về `/`; `tiep` hợp lệ thì hết phim vào `/choi?bai=<tiep>` |
| `/chinh-sach` | mọi người | link từ chân trang giới thiệu, màn chào, Hồ sơ |
| `/xem-hoat-anh?f=<tệp>` | chỉ khi `import.meta.dev` | xem tư thế nhân vật để chụp kiểm |
