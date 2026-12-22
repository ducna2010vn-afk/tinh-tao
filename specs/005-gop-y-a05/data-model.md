# Data Model: Làm theo góp ý của A05

Kiểu viết theo TypeScript cho gọn; dữ liệu thật là JSON hoặc giá trị Redis.

## 1. Cờ tính năng

```ts
type Flag = 'cai' | 'phim' | 'nhi' | 'src' | 'gopy' | 'en'
type Features = Record<Flag, boolean>
```

| Biến môi trường | Ví dụ | Nghĩa |
|---|---|---|
| `NUXT_FEATURES` | `cai,phim,nhi` | cờ đang bật; rỗng = tắt hết |
| `NUXT_AI_OFF` | `1` | tắt Hỏi Ớt và Hải tặc |
| `NUXT_SIGNUP_CLOSED` | `1` | khoá tạo tài khoản mới |
| `NUXT_BENCH_TOKEN` | 32 ký tự ngẫu nhiên | chỉ đặt trong lúc đo tải |

Quy tắc: `featuresFor(ts)[f] = FLAGS.has(f) && !inExperiment(ts)`. Khách (`ts = null`) không bao giờ đang thực nghiệm.

## 2. Lộ trình (track)

```ts
type Track = 'chinh' | 'nhi'
const KID_FIRST = 7
trackOf(age?: string, exp = false, on = true): Track  // 'nhi' khi on && !exp && age === '<13'
```

`KID_CHAPTERS` cùng hình với `CHAPTERS` (`n, title, sub, color, lip, tips[3]`):

| n | title | sub | color |
|---|---|---|---|
| 7 | Game và quà ảo | Kim cương miễn phí, admin giả, nạp thẻ rẻ | `var(--c3)` |
| 8 | Bạn trên mạng | Nick bạn bị chiếm, nhờ khôi phục, hỏi chuyện nhà | `var(--c2)` |
| 9 | Link và ứng dụng lạ | Game miễn phí, app chỉnh ảnh, link bình chọn | `var(--c5)` |
| 10 | Điện thoại của bố mẹ | Mã OTP, quét mã, "xác nhận giúp" | `var(--c1)` |

`lip` = `color-mix(in srgb, <color> 70%, #000)` như chương chính. `tips` viết ở task nội dung, mỗi mẹo ≤ 14 chữ.

```ts
KID_COURSE = { nodes: ['bai','bai','bai','ruong','bai','bai','bai','bai'],
               kinds: { 0: K.inbox, 1: K.hotspot, 2: K.mixed, 4: K.inbox, 5: K.hotspot, 6: K.mixed, 7: K.mixed } }
chaptersOf(t: Track)              // t === 'nhi' ? KID_CHAPTERS : CHAPTERS
chapterInfo(n: number)            // tìm trong cả hai mảng
courseFor(t: Track, cv?: number)  // t === 'nhi' ? KID_COURSE : courseOf(cv)
courseForChapter(n: number, cv?)  // n >= KID_FIRST ? KID_COURSE : courseOf(cv)
lessonStatus(id, done, loggedIn, cv?, track = 'chinh')
```

Nút 7 của chương Thiếu nhi là "Thử thách cuối chương": kiểu `bai`, 8 câu thay vì 6, không có cuộc gọi. Không dùng `trum` để máy chủ không bật luồng ải trùm (`isBoss`, `server/utils/runs.ts:34`). Huy hiệu "Hạ trùm" tính cả nút này (đếm theo nút cuối của `courseForChapter`). `migrateCourse` chỉ đổi khoá chương 1–6.

Mã bài: `7-0` … `10-7`. Đổi track không chuyển dữ liệu: `done` giữ cả hai loại khoá.

## 3. Thêm vào tiến độ, cài đặt, lượt chơi

```ts
Progress.seen?: Record<string, number>   // 'c1'..'c10' → % đã xem lớn nhất (0–100)
PROGRESS_KEYS = [...].concat('broke', 'boost', 'boostDay', 'quests', 'seen')
Settings.lang?: 'vi' | 'en'              // thiếu = 'vi'
RunRec.lang?: 'vi' | 'en'                // thiếu = 'vi'
RunRec.track?: Track                     // thiếu = 'chinh'
```

`freshProgress()` **không** thêm `seen` (giữ nguyên để test vàng và tài khoản cũ không đổi).

## 4. Kịch bản phim `app/data/phim/c<N>.json`

```ts
type Film = {
  id: string               // 'c1'..'c10', trùng số chương
  v: number                // tăng khi sửa kịch bản (khoá đệm máy khách)
  chapter: number
  src: string[]            // nguồn, ví dụ ["KQ 1.1", "course.ts CHAPTERS[0].tips[0]"]
  cast: { who: 'be' | 'teen' | 'nguoi-lon' | 'ba'; name: string }
  scene?: string           // tên cảnh có sẵn trong public/scenes, ví dụ 'house'
  beats: Beat[]            // đúng 5 nhịp, id cố định: mo, toi, soi, chon, nho
  nho: string              // câu ghi nhớ, ≤ 14 chữ
}
type Beat = {
  id: 'mo' | 'toi' | 'soi' | 'chon' | 'nho'
  dur?: number             // bỏ từ 2026-12-20: thời lượng tính bằng beatLen() (số chữ × 330 ms, cụm soi × 1500 ms), không có khoảng chết
  say: string              // phụ đề + giọng đọc, ≤ 30 chữ
  vet?: Mood               // tư thế Ớt (Vet.vue)
  pose?: number            // tư thế nhân vật 0–7 (R6)
  phone?: PhoneBeat        // màn hình giả
  marks?: { start: number; end: number; why: string }[]   // chỉ ở nhịp 'soi', vị trí trong phone.say
  stop?: boolean           // bỏ từ 2026-12-20: phim chạy liền, chạm để dừng, giữ để 2×
  outcomes?: { good: string; bad: string }                 // chỉ ở nhịp 'chon', mỗi câu ≤ 16 chữ
}
type PhoneBeat =
  | { type: 'msg'; channel: string; sender: string; say: string; ctx?: string }
  | { type: 'call'; name: string; num?: string; say: string; video?: boolean }
```

Ràng buộc (kiểm trong `npm run check`): 5 nhịp đúng thứ tự id; `marks` nằm trong `phone.say`, không chồng nhau, 2–4 cụm; `src` không rỗng; `scene` có file `.riv` và `.svg`; nhân vật có `public/nguoi/<who>.riv`; chương 7–10 thì `cast.who = 'be'`.

Ví dụ ngắn (c3, rút gọn):

```json
{ "id": "c3", "v": 1, "chapter": 3, "src": ["KQ 5.1", "course.ts CHAPTERS[2].tips[0]"],
  "cast": { "who": "nguoi-lon", "name": "Chị Lan" }, "scene": "cart",
  "beats": [
    { "id": "mo", "say": "Chị Lan vừa đặt một đôi giày trên mạng.", "vet": "wave", "pose": 0 },
    { "id": "toi", "say": "Một tin nhắn báo đơn hàng cần thêm phí.", "pose": 1,
      "phone": { "type": "msg", "channel": "SMS", "sender": "GiaoHang24", "say": "Don hang cua ban bi giu. Thanh toan phi 25.000d tai giaohang24-vn.top de nhan hang hom nay." } },
    { "id": "soi", "say": "Soi kỹ: link lạ, đòi tiền gấp.", "vet": "think", "pose": 3,
      "marks": [{ "start": 25, "end": 47, "why": "Đòi phí gấp" }, { "start": 52, "end": 69, "why": "Tên miền lạ" }] },
    { "id": "chon", "say": "Bấm link thì mất tiền. Mở app mua sắm thì thấy đơn vẫn bình thường.", "pose": 5,
      "outcomes": { "bad": "Bấm link, nhập thẻ", "good": "Mở app mua sắm kiểm đơn" } },
    { "id": "nho", "say": "Đối chiếu đơn trong ứng dụng trước khi trả tiền.", "vet": "happy" }
  ],
  "nho": "Kiểm đơn trong app, không bấm link lạ" }
```

## 5. Mục Thiếu nhi `app/data/nhi/c<N>.json` (N = 7–10, mỗi chương một file)

Cùng hình với mục trong `cases.json`/`questions.json`, thêm ràng buộc:

| Trường | Ràng buộc |
|---|---|
| `id` | `nhi-<chương>-<2 số>`, ví dụ `nhi-7-01`; không trùng |
| `chapter` | 7–10 |
| `kind` | `hotspot` (scam true, có `cues`), `inbox` (tin bình thường, `scam: false`, không `cues`), `choice`, `order`, `branch` |
| `src` | bắt đầu bằng `KQ ` + mã tình huống, ví dụ `KQ 10.3` |
| `aud` | `["<13"]` |
| `diff` | 1 hoặc 2 |
| `message`, `say` | ≤ 40 chữ |
| `feedback`, `why`, `fb` | ≤ 25 chữ |
| chữ cấm | danh sách `BANNED` của `pirate-guard.ts` + `bắt cóc`, `ảnh riêng tư`, `khoả thân`, `giết`, `chết`, `ma tuý` |

Mỗi chương ≥ 24 mục, gồm ≥ 8 `hotspot`, ≥ 6 `inbox`, ≥ 4 `choice`, ≥ 3 `order`, ≥ 3 `branch`.

`app/data/nhi-dung-lai.json`: `{ "<id có sẵn>": <chương 7–10> }`. Mục được dùng lại phải không có `aud` hoặc `aud` chứa `"<13"`, và qua cùng bộ chữ cấm.

## 6. Bản dịch phủ `app/data/en/<bộ>.json`

```ts
type EnFile = Record<string /* id */, {
  fp: string     // dấu vân tay bản tiếng Việt lúc dịch
  ok: boolean    // người đã duyệt
  by: string     // tên người duyệt
  at: string     // ISO, lúc duyệt
  v: Record<string, unknown>   // chỉ các trường dịch được (research R8), cùng hình với bản gốc
}>
```

`fp(item)`: `JSON.stringify` các trường dịch được theo thứ tự cố định → FNV-1a 32 bit → `toString(36)`. Dùng được ở mọi nơi (không cần `node:crypto`).

Dấu cụm khi dịch: `⟦c<i>⟧…⟦/c<i>⟧` cho `cues[i]`, `⟦d<i>⟧…⟦/d<i>⟧` cho `decoys[i]`. `toMarked(msg, cues, decoys)` và `fromMarked(text)` trong `app/utils/en.ts`; `fromMarked` báo lỗi khi thiếu, thừa, lồng dấu.

Mục dùng được khi: có trong file, `ok === true`, `fp === fp(bản tiếng Việt hiện tại)`, cụm hợp lệ.

## 7. Từ điển giao diện `app/locales/en.json`

```json
{ "Bắt đầu": "Start", "Bài {n}": "Lesson {n}", "Ôn lại": "Review" }
```

Giá trị rỗng = chưa dịch, `t()` trả tiếng Việt. Khoá sắp theo bảng chữ cái (`scripts/i18n.mjs --gop` tự sắp).

## 8. Góp ý

```ts
type Feedback = {
  t: number                     // Date.now()
  diem: 1 | 2 | 3 | 4 | 5
  thich: string                 // ≤ 500 ký tự
  sua: string                   // ≤ 1000 ký tự
  lienhe?: string               // ≤ 120 ký tự, tuỳ chọn
  src: string                   // mã nguồn hoặc 'khac' hoặc ''
  man: string                   // 'WxH' của cửa sổ, ví dụ '390x844'
  lang: 'vi' | 'en'
  track: Track
  uid?: string                  // có khi đã đăng nhập
}
```

Ít nhất một trong `thich`, `sua` có chữ. Chuỗi được `trim()`, bỏ ký tự điều khiển.

## 9. Khoá Redis mới

| Khoá | Kiểu | Giá trị | Ghi khi |
|---|---|---|---|
| `stat:src:ghe` | HASH | mã → số lượt ghé | `/api/session?v=1&src=` |
| `stat:src:tk` | HASH | mã → số tài khoản mới | `/api/auth/register` có `src` |
| `stat:src:gy` | HASH | mã → số góp ý | `/api/gop-y` |
| `gy:list` | LIST | `Feedback` JSON, giữ 5000 dòng mới nhất | `/api/gop-y` |
| `stat:phim` | HASH | `<id>:mo`, `<id>:xong`, `<id>:bo` → số lần | `/api/phim/<id>/xem` |
| `evphim:<ngày>` | LIST | `{ t, uid?, player, age, film, pct, bo?, lang }` | như trên, chỉ khi đồng ý nghiên cứu và từ 13 tuổi |
| `stat:cai` | HASH | `<YYYY-MM>:hoi`, `:dong-y`, `:tu-choi`, `:da-cai` → số lần theo tháng (để xét ngưỡng FR-014) | `POST /api/dem` (đếm, không định danh) |
| `stat:doi` | HASH | `nhi`, `chinh`, `en`, `vi` → số lần đổi | `POST /api/dem` |
| `xoa:uid` | SET | uid đã xoá | `/api/admin/xoa-tai-khoan` |

Không khoá nào có hạn (giống `stat:*` hiện có), trừ khoá `rl:` của giới hạn tần suất.

## 10. Trạng thái phim

```text
idle ──tự phát──▶ playing ⇄ paused (chạm, Space); giữ hoặc giữ → thì tốc độ 2×; ↑↓ đổi 1×/1,5×/2×; hết phim ▶ ended (5 giây tự vào bài)
playing ──bấm dừng / chạm màn──▶ paused ──chạm──▶ playing
playing ──hết nhịp cuối──▶ ended ──▶ ghi xem 100% ──▶ vào bài (nếu có ?tiep)
mọi trạng thái ──Bỏ qua──▶ ghi bo=<giây> ──▶ vào bài
```

Khi `ended` hoặc bỏ qua: `seen[id] = max(cũ, pct)`; bỏ qua cũng tính là đã xem để không tự phát lại (FR-021).

## 11. Đổi tuổi

```text
chinh (13–17, 18–59, 60+) ◀──Hồ sơ đổi tuổi──▶ nhi (<13)
```

Tài khoản đang thực nghiệm: máy chủ từ chối đổi tuổi (`PUT /api/me/progress` trả 403 nếu `profile.age` khác bản đã lưu). Đổi sang "<13" thì `consent` đặt `false` (như màn chào hiện nay).
