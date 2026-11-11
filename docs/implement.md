# Cách làm tiếp plan.md

Đọc file này trước khi làm bất cứ việc gì sau khi ngữ cảnh bị nén. Kế hoạch (làm gì, vì sao) ở [plan.md](plan.md). File này nói làm thế nào.

## 0. Đọc theo thứ tự này

1. `docs/plan.md` mục 1 (điều đã chốt) và mục 6 (giai đoạn).
2. Mục 1 và 2 của file này (môi trường, hiện trạng).
3. Mục của giai đoạn đang làm.
4. Ảnh trong `docs/ke-hoach/` của giai đoạn đó (dùng Read để xem ảnh).
5. Kiểm tra bằng `git log --oneline -5` xem đã làm tới đâu. Mỗi giai đoạn xong là một commit có chữ "Giai đoạn X" trong tiêu đề.

Quy tắc chung với người dùng: trả lời ngắn, tiếng Việt. Mọi chữ viết ra theo skill humanizer (`~/.claude/skills/humanizer/SKILL.md`): không dùng gạch ngang dài, không "không phải X mà là Y", không câu chốt một dòng, không bộ ba gượng ép, không in đậm trang trí, dấu ngoặc thẳng.

## 1. Môi trường

```bash
export PATH="$HOME/.local/lib/node/bin:$PATH"
export DEVELOPER_DIR=/Library/Developer/CommandLineTools   # tránh lỗi giấy phép Xcode cho git, python3
cd "/Users/nguyenanhduc/Downloads/Thi KHKT 2026/tinh-tao"
```

- Chạy thử: dùng `preview_start` với tên `tinh-tao` (cổng 3000). Không chạy `npm run dev` bằng Bash.
- Kiểm dữ liệu: `npm run check` (chạy `scripts/check-data.mjs`).
- Build: `npx nuxt build`, rồi `node .output/server/index.mjs` để thử bản thật (CSP chỉ bật ở bản này).
- Bot tự chơi: nạp `scripts/bot.js` vào trang `/choi?...` bằng `javascript_tool`, gọi `await __bot({ god: true })`. Kết quả `{ end, steps, errors, stuck }`; `stuck` phải rỗng, `errors` phải rỗng.
- Mật khẩu admin trên máy: `admin` (người dùng chọn). Bản production từ chối mật khẩu ngắn hơn 12 ký tự.
- `.env` và `.data/` không bao giờ commit.
- Không sửa file docx báo cáo của người dùng.
- Không đổi file cấu hình của Claude (headroom, settings).

Commit:

```bash
git add -A && git -c user.name="Nguyễn Anh Đức" -c user.email="ducna2010.vn@gmail.com" commit -m "Giai đoạn A: ...

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git push
```

Repo: `ducna2010vn-afk/tinh-tao` (riêng tư).

### Giao việc cho Qwen

Người dùng muốn Qwen (Hermes, chạy trên máy) làm các việc tầm trung. Cách gọi: nạp công cụ `mcp__hermes-delegate__hermes_run` qua ToolSearch, hoặc dòng lệnh chạy nền:

```bash
~/.local/bin/hermes --usage-file "$S/hermes-usage.json" --in "<thư mục>" -t terminal,file --reasoning low -z "<lời dặn>"
```

Lời dặn mẫu (giữ ngắn, một file mỗi lần):

```
Sửa đúng một file: <đường dẫn>. Dự án Nuxt 4, Vue 3 <script setup lang="ts">.
Việc: <mô tả 3-6 dòng>.
Ràng buộc: không thêm thư viện; giữ phong cách code xung quanh; chữ hiển thị bằng tiếng Việt, không dùng gạch ngang dài; không viết test.
Xong thì in ra "XONG" và danh sách hàm đã đổi.
```

Sau mỗi lần Qwen chạy: đọc lại diff, sửa lỗi cú pháp, chữ Trung Quốc lẫn vào, tên thương hiệu thật, lỗi chính tả. Qwen chết giữa chừng (bộ bảo vệ bộ nhớ oMLX) thì tự làm nốt, không tắt bộ bảo vệ.

Việc nên giao Qwen: viết nháp câu trắc nghiệm theo lô 5 câu, viết nháp nội dung kịch bản từ `sit.txt`, CSS cho `ZaloChat.vue` theo đặc tả, bộ chuẩn hóa số điện thoại. Việc Claude tự làm: API bảo mật, máy trạng thái rẽ nhánh, duyệt nội dung.

## 2. Hiện trạng (commit 4ec2671)

| Phần | File |
|---|---|
| Tài khoản (sẽ đổi) | `server/utils/users.ts`, `server/api/auth/*.ts`, `app/composables/useAccount.ts`, `app/components/AccountCard.vue`, `app/plugins/account.client.ts` |
| Đồng bộ tiến độ | `server/api/me/progress.get.ts`, `progress.put.ts` |
| Giới hạn tần suất | `server/utils/guard.ts`: `rateLimit(event, name, max, windowMs, msg)`, `clientIp(event)` |
| Câu hỏi | `app/data/questions.json` (ngân hàng), `app/utils/bosses.js` (ải trùm), khuôn sinh câu trong `app/utils/course.ts` |
| Bài trong chương | `app/utils/course.ts`: `LESSON_KINDS` (nút 0 inbox, 1 hotspot, 2 rương, 3 choice+order, 4 call, 5 trùm), `buildLesson`, `lessonStatus` |
| Màn chơi | `app/pages/choi.vue`: `comps` ánh xạ `kind` sang component; các component phát `answer` với `{ correct, detail, fb?, fatal?, loss? }` |
| Gọi iPhone | `app/components/CallScreen.vue` (props `name, num, say, label, video, ended`), `QCall.vue` |
| Tin nhắn hiện tại | `PhoneScene.vue`, `QInbox.vue` |
| Ghi sự kiện | `useStore().log(e)` ở `app/composables/useStore.ts` |
| Phân tích | `server/utils/analysis.js` (`KINDS`, `KIND_LABEL`, `MODES`), `server/utils/datasets.js` (CSV/SPSS) |
| Vẹt | `Vet.vue` (prop `mood`, `noTap`), `VetSay.vue` |
| Avatar | `public/avatars/nguoi-trong.png` (nền trong), `nguoi.png` (gốc) |

Dữ liệu nguồn của tình huống: `/private/tmp/claude-501/-Users-nguyenanhduc-Downloads-Thi-KHKT-2026/ba0ca99c-e5d9-449b-9d12-659362b42254/scratchpad/docx/sit.txt` (toàn văn ở `kq.txt` cùng thư mục). Scratchpad có thể mất sau khi khởi động lại máy. Nếu mất, đọc lại docx gốc trong `/Users/nguyenanhduc/Downloads/Thi KHKT 2026/` bằng skill docx (chỉ đọc).

## 3. Giai đoạn A: đăng nhập bằng mã xác minh

### 3.1 File mới và file đổi

| File | Việc |
|---|---|
| `server/utils/ident.ts` | `normalizeIdent(raw)` trả `{ kind: 'phone' \| 'email', value }` hoặc `null` |
| `server/utils/otp.ts` | Tạo, lưu, kiểm mã; tạo và dùng vé |
| `server/utils/otp-send.ts` | `sendCode(ident, code, purpose)`: email qua Resend, SĐT qua ZNS/SMS, dev in log |
| `server/api/auth/code.post.ts` | Gửi mã |
| `server/api/auth/verify.post.ts` | Kiểm mã, trả vé |
| `server/api/auth/complete.post.ts` | Dùng vé: tạo tài khoản hoặc đặt lại mật khẩu, mở phiên |
| `server/api/auth/channels.get.ts` | Trả `{ email: bool, phone: bool }` để giao diện ẩn tab chưa cấu hình |
| `server/api/auth/login.post.ts` | Đổi sang `{ ident, password }` |
| `server/utils/users.ts` | `uid = sha256('u:' + ident.value).slice(0, 16)`; thêm trường `ident`, `identKind` |
| `app/components/OtpInput.vue` | Ô nhập mã 6 số |
| `app/components/AuthFlow.vue` | Toàn bộ luồng đăng ký, đăng nhập, quên mật khẩu |
| `app/components/AccountCard.vue` | Bỏ form cũ và GSI, hiện `AuthFlow` khi chưa đăng nhập |
| `app/composables/useAccount.ts` | Bỏ `google`, `register`; thêm `sendCode`, `verify`, `complete` |
| Xóa | `server/api/auth/google.post.ts`, `server/api/auth/register.post.ts` |
| `nuxt.config.ts` | Bỏ `public.googleClientId`, bỏ host Google khỏi CSP; thêm `resendKey`, `mailFrom`, `znsToken`, `znsTemplate`, `smsKey` vào `runtimeConfig` |
| `.env.example`, `README.md` | Cập nhật khóa mới, bỏ Google |

### 3.2 API

```
POST /api/auth/code      { ident: string, purpose: 'signup' | 'reset' }
  → 200 { ok: true, resendIn: 60 }   (luôn 200 khi định dạng hợp lệ, kể cả địa chỉ đã có)
  → 400 'Số điện thoại hoặc email chưa đúng'
  → 429 'Bạn gửi nhiều quá, thử lại sau ít phút'

POST /api/auth/verify    { ident, code }
  → 200 { ticket, purpose }  purpose do máy chủ quyết: địa chỉ đã có tài khoản thì 'reset'
  → 400 { left: n } 'Mã chưa đúng'   (left = số lần còn lại)
  → 410 'Mã đã hết hạn, gửi lại mã mới'

POST /api/auth/complete  { ticket, name?, password }
  → 200 { user }  và đặt cookie phiên
  → 400 'Mật khẩu cần ít nhất 8 ký tự'
  → 410 'Phiên xác minh đã hết hạn'

POST /api/auth/login     { ident, password }
  → 200 { user } | 401 'Sai thông tin đăng nhập'
```

Giới hạn tần suất (dùng `rateLimit` có sẵn):

- `code`: theo IP 20/giờ; theo địa chỉ 5/giờ (tên khóa `otp-addr:<băm địa chỉ>`, tự tính trong `otp.ts` vì `rateLimit` đếm theo IP).
- `verify`: theo IP 30/10 phút.
- `login`: giữ như cũ.

### 3.3 Khung mã `server/utils/otp.ts`

```ts
import { createHash, randomInt, randomBytes, timingSafeEqual } from 'node:crypto'
const TTL = 10 * 60_000, RESEND = 60_000, MAX_TRIES = 5, TICKET_TTL = 15 * 60_000
const h = (s: string) => createHash('sha256').update(s).digest()
const key = (ident: string) => 'otp:' + h(ident).toString('hex').slice(0, 24)
type Rec = { salt: string; hash: string; exp: number; sent: number; tries: number; purpose: 'signup' | 'reset' }

export async function issueCode(ident: string, purpose: Rec['purpose']) {
  const s = useStorage('data'), old = await s.getItem<Rec>(key(ident))
  if (old && Date.now() - old.sent < RESEND) return { wait: Math.ceil((RESEND - (Date.now() - old.sent)) / 1000) }
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0'), salt = randomBytes(8).toString('hex')
  await s.setItem(key(ident), { salt, hash: h(salt + code).toString('hex'), exp: Date.now() + TTL, sent: Date.now(), tries: 0, purpose })
  return { code }
}

export async function checkCode(ident: string, code: string) {
  const s = useStorage('data'), r = await s.getItem<Rec>(key(ident))
  if (!r || r.exp < Date.now()) return { expired: true }
  const ok = /^\d{6}$/.test(code) && timingSafeEqual(h(r.salt + code), Buffer.from(r.hash, 'hex'))
  if (!ok) {
    r.tries++
    if (r.tries >= MAX_TRIES) await s.removeItem(key(ident)); else await s.setItem(key(ident), r)
    return { left: Math.max(0, MAX_TRIES - r.tries) }
  }
  await s.removeItem(key(ident))
  const ticket = randomBytes(18).toString('base64url')
  await s.setItem('ticket:' + ticket, { ident, exp: Date.now() + TICKET_TTL })
  return { ticket }
}

export async function useTicket(ticket: string) {   // dùng một lần
  const s = useStorage('data'), k = 'ticket:' + ticket.replace(/[^\w-]/g, '')
  const t = await s.getItem<{ ident: string; exp: number }>(k)
  await s.removeItem(k)
  return t && t.exp > Date.now() ? t.ident : null
}
```

Lưu ý: `useStorage('data')` ghi ra `.data/kv`, có thể còn bản ghi hết hạn. Thêm dọn dẹp sau nếu cần (`shortcut:` comment).

### 3.4 Chuẩn hóa địa chỉ (`server/utils/ident.ts`)

```ts
export function normalizeIdent(raw: unknown) {
  const s = String(raw ?? '').trim()
  if (s.includes('@')) {
    const e = s.toLowerCase()
    return /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/.test(e) ? { kind: 'email' as const, value: e } : null
  }
  const d = s.replace(/[\s.()-]/g, '').replace(/^\+?84/, '0')
  return /^0(3|5|7|8|9)\d{8}$/.test(d) ? { kind: 'phone' as const, value: '+84' + d.slice(1) } : null
}
```

Tự kiểm bằng vài `assert` trong `scripts/check-data.mjs` hoặc một file `scripts/check-ident.mjs`: `0912 345 678`, `+84912345678`, `84912345678` đều ra `+84912345678`; `0212345678` ra `null`; `A@B.VN` ra `a@b.vn`.

### 3.5 Gửi mã (`server/utils/otp-send.ts`)

- Email (Resend): `POST https://api.resend.com/emails`, header `Authorization: Bearer <resendKey>`, body `{ from: mailFrom, to, subject: 'Mã xác minh Tỉnh Táo: 123456', text }`. Nội dung: mã, hạn 10 phút, câu "Tỉnh Táo không bao giờ gọi điện hay nhắn tin hỏi mã này".
- Zalo ZNS: `POST https://business.openapi.zalo.me/message/template`, header `access_token`, body `{ phone: '84912345678', template_id, template_data: { otp } }`. Số gửi đi bỏ dấu `+`.
- SMS: để một hàm trống trả `false` kèm `shortcut:` comment, làm khi người dùng có tài khoản eSMS/SpeedSMS.
- Dev (`import.meta.dev`): `console.log('[otp]', ident, code)` và trả `true`. Không bao giờ log mã ở bản production.
- Gửi thất bại thì xóa bản ghi mã và trả lỗi 502 "Chưa gửi được mã, thử lại sau".

### 3.6 `OtpInput.vue`

```vue
<script setup lang="ts">
const props = defineProps<{ error?: boolean; disabled?: boolean }>()
const emit = defineEmits<{ done: [code: string] }>()
const v = defineModel<string>({ default: '' })
const el = ref<HTMLInputElement>()
function onInput(e: Event) {
  v.value = (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 6)
  if (v.value.length === 6) emit('done', v.value)
}
watch(() => props.error, e => { if (e) { v.value = ''; el.value?.focus() } })
onMounted(() => el.value?.focus())
</script>
<template>
  <label class="otp" :class="{ error }">
    <input ref="el" :value="v" @input="onInput" type="text" inputmode="numeric" autocomplete="one-time-code"
           maxlength="6" pattern="\d{6}" aria-label="Mã xác minh 6 số" :disabled="disabled">
    <span v-for="i in 6" :key="i" class="box" :class="{ on: v.length === i - 1 }" aria-hidden="true">{{ v[i - 1] ?? '' }}</span>
  </label>
</template>
```

CSS: input phủ kín cả hàng, `opacity: 0` hoặc chữ trong suốt, `caret-color: transparent`, vẫn nhận chạm. Các `.box` 48x56px, viền 2px `var(--border)`, ô đang nhập viền `var(--brand)` và nhấp nháy con trỏ giả. `.error` rung (`@keyframes shake`) và viền đỏ. Tắt rung khi `prefers-reduced-motion`.

### 3.7 `AuthFlow.vue`

Máy trạng thái một biến `step`: `'start' | 'code' | 'profile' | 'done' | 'login' | 'forgot' | 'newpass'`.

- `start`: tab SĐT/Email, ô nhập, nút "Tiếp tục", link "Đã có tài khoản? Đăng nhập".
- `code`: tiêu đề "Nhập mã xác minh", dòng "Đã gửi mã tới 091x xxx 678" (che giữa), `OtpInput`, đếm ngược gửi lại, nút "Đổi số khác", dòng cảnh báo không đưa mã cho ai.
- `profile`: tên hiển thị, mật khẩu + thanh độ mạnh (yếu/vừa/mạnh theo độ dài và loại ký tự), nút "Tạo tài khoản".
- Khi `verify` trả `purpose: 'reset'` thì sang `newpass` thay vì `profile` (địa chỉ đã có tài khoản).
- `done`: `VetSay` mood `wave`, "Xong rồi! Tiến độ của bạn đã được lưu."

Màu, bo góc, nút dùng biến và lớp có sẵn trong `app/assets/main.css` (`.btn`, `--brand`, `--card`, `--border`). Xem `docs/ke-hoach/1-dang-ky.png`.

### 3.8 Kiểm tra giai đoạn A

```bash
curl -s -c /tmp/c -XPOST localhost:3000/api/auth/code -H 'content-type: application/json' -d '{"ident":"0912345678","purpose":"signup"}'
# đọc mã trong preview_logs (dòng [otp])
curl -s -c /tmp/c -XPOST localhost:3000/api/auth/verify -H 'content-type: application/json' -d '{"ident":"0912345678","code":"000000"}'   # sai: left 4
```

Thử thêm: gửi lại trước 60 giây bị từ chối; sai 5 lần thì mã cũ hết dùng; vé dùng lần 2 bị 410; dán 6 số vào ô tự qua bước; `grep -ri google app server nuxt.config.ts` chỉ còn Gemini; `npx nuxt build` qua.

## 4. Giai đoạn B: khung rẽ nhánh

### 4.1 File

| File | Việc |
|---|---|
| `app/utils/scenario.ts` | Kiểu `Scenario`, `Node`, `Choice`, `Beat`, `End` (đúng như plan.md 4.5); hàm `scenarioFor(chapter, seed)`, `nodeOf(sc, id)`, `isEnd(sc, id)` |
| `app/data/scenarios.json` | Mảng `Scenario`, bắt đầu với Q7.1 |
| `app/components/ZaloChat.vue` | Khung chat Zalo |
| `app/components/QBranch.vue` | Chạy một kịch bản: intro, các tầng, kết thúc |
| `app/components/CallScreen.vue` | Thêm prop `avatar?: string` |
| `app/pages/choi.vue` | Thêm `branch: QBranch` vào `comps` |
| `app/utils/course.ts` | Thêm `'branch'` vào `Item['kind']`; nút 3 dựng 1 câu branch + 2 câu choice |
| `app/composables/useStore.ts` | `state.endings: Record<string, string[]>` (mã kịch bản → các kết thúc đã mở) |
| `scripts/check-data.mjs` | Kiểm kịch bản |
| `scripts/bot.js` | Bấm được nút trong `.branch .acts button` |

### 4.2 `ZaloChat.vue`

Props: `name: string`, `avatar?: string`, `messages: { from: 'them' | 'me'; text: string; time?: string }[]`, `typing?: boolean`. Slot `bar` để thay thanh nhập bằng các nút lựa chọn.

Đặc tả màu và kích thước lấy từ ảnh `docs/ke-hoach/tham-khao-zalo.png`:

- Đầu: cao 56px, `linear-gradient(90deg, #0068ff, #0091ff)`, chữ trắng 17px đậm. Biểu tượng vẽ bằng `Icon.vue` có sẵn hoặc SVG nội tuyến (điện thoại, camera, danh sách 3 gạch).
- Thân: nền `#e2e9f1`, đệm 12px, cuộn dọc, tự cuộn xuống tin mới.
- Bong bóng đến: nền `#fff`, chữ `#081b3a`, bo `12px`, đệm `8px 12px`, tối đa 78% chiều rộng, avatar 32px tròn bên trái ở tin đầu cụm, giờ nhỏ xám dưới tin cuối cụm.
- Bong bóng đi: nền `#e5efff`, căn phải.
- Chip giờ: nền `rgba(0,0,0,.18)`, chữ trắng 12px, bo tròn, căn giữa.
- Đáy: nền trắng, cao 52px, biểu tượng sticker, chữ mờ "Tin nhắn", ba chấm, micro, ảnh.
- Giao diện tối: Zalo có giao diện tối thật (nền `#1f2023`, bong bóng `#2b2d31`, đi `#1d3a66`). Dùng khi `data-mode` tối.

Giao diện Zalo luôn mang màu Zalo, không theo bảng màu trò chơi. Chỉ màn giới thiệu và kết thúc theo bảng màu.

### 4.3 `QBranch.vue`

Props giống các Q khác: `item` (có `item.scenario: Scenario`). Phát `answer` mỗi lần chọn và phát thêm `end` khi tới kết thúc. Để `choi.vue` không phải đổi nhiều: chỉ lần chọn cuối (dẫn tới End) phát `answer` với `correct = end.type === 'safe' || end.type === 'escape'`; các lần chọn giữa chừng ghi sự kiện trực tiếp bằng `useStore().log`. Tim chỉ mất khi kết thúc là `money` hoặc `account`.

Luồng hiển thị:

1. Intro: avatar trên nền `color-mix(in oklab, var(--brand) 22%, var(--card))`, dòng `scenario.intro`, nút "Mở tin nhắn" hoặc "Nghe máy" tùy `nodes[0].screen`.
2. Mỗi node: phát `beats` lần lượt (tin Zalo cách nhau 700-1200ms, có "đang soạn tin..."), sau đó hiện 4 nút trong slot `bar`. Thanh Ví và Bình tĩnh ở trên cùng, đổi bằng hiệu ứng.
3. End: vẹt theo bảng ở plan.md 4.1, tiêu đề, 1-2 câu kết, bài học, bản đồ đường đi (các chấm nối nhau, nhánh đã đi tô màu), "Đã mở n/4 kết thúc", nút "Tiếp tục" (phát `answer`) và "Chơi lại nhánh khác".

Chế độ thong thả (`settings.slow`) nhân đôi thời gian giữa các tin. Chữ to áp dụng cả trong khung Zalo.

### 4.4 Kiểm dữ liệu kịch bản (thêm vào `check-data.mjs`)

```js
const words = s => s.trim().split(/\s+/).length
for (const sc of scenarios) {
  const ids = new Set([...sc.nodes.map(n => n.id), ...sc.ends.map(e => e.id)])
  const seen = new Set()
  const walk = (id, depth) => {
    seen.add(id)
    const n = sc.nodes.find(x => x.id === id)
    if (!n) { assert(depth >= 2 && depth <= 3, `${sc.id}: kết thúc ${id} ở độ sâu ${depth}`); return }
    assert(n.choices.length === 4, `${sc.id}/${id}: cần 4 lựa chọn`)
    for (const c of n.choices) {
      assert(ids.has(c.to), `${sc.id}/${id}: trỏ tới ${c.to} không có`)
      assert(words(c.label) <= 8, `${sc.id}/${id}: nhãn dài "${c.label}"`)
      walk(c.to, depth + 1)
    }
  }
  walk(sc.nodes[0].id, 0)
  for (const id of ids) assert(seen.has(id), `${sc.id}: ${id} không tới được`)
  assert(new Set(sc.ends.map(e => e.type)).size >= 3, `${sc.id}: cần ít nhất 3 loại kết thúc`)
}
```

Lưu ý: kết thúc sớm sau 1 lựa chọn (cúp máy ngay) là hợp lý về nội dung. Nếu cần, đổi điều kiện độ sâu thành `1..3` và ghi vào plan.md. Hỏi người dùng trước khi đổi.

### 4.5 Q7.1 làm mẫu

Theo `docs/ke-hoach/3-so-do-nhanh.png`. Nhân vật bà Tư, 68 tuổi, ở Huế. Tin đầu từ "Minh Nguyễn": điện thoại hỏng, mượn máy bạn, cần 20 triệu đóng học phí gấp, chuyển vào tài khoản của bạn. Bốn hành động tầng 1, ví dụ: "Chuyển luôn cho cháu", "Hỏi chuyện chỉ hai bà cháu biết", "Gọi video cho cháu", "Gọi cho bố mẹ cháu". Tầng 2 rẽ tiếp tùy lựa chọn (kẻ gian giục, gửi ảnh thẻ sinh viên giả, gọi video mờ). Kết thúc: an toàn (gọi bố mẹ cháu xác nhận), thoát hiểm (đã mở app ngân hàng thì dừng), mất tiền (chuyển 20 triệu), mất tài khoản (đọc mã OTP "để cháu hoàn tiền").

Viết xong Q7.1 thì đưa người dùng xem trước rồi mới viết 7 kịch bản còn lại.

## 5. Giai đoạn C: bảy kịch bản còn lại

Mỗi kịch bản một lô. Quy trình mỗi lô:

1. Trích đoạn của tình huống trong `sit.txt` (theo mã, ví dụ `Q1.1`).
2. Giao Qwen viết nháp JSON theo mẫu Q7.1 (dán Q7.1 vào lời dặn làm ví dụ, dặn đúng 4 lựa chọn, nhãn tối đa 8 chữ, tên người thật và thương hiệu thật thì đổi sang tên giả).
3. Claude duyệt: tình tiết đúng với báo cáo, đường đi hợp lý, chữ tự nhiên theo humanizer, mỗi kết thúc có bài học cụ thể.
4. `npm run check`, chơi thử một lượt bằng tay, một lượt bằng bot.

Ánh xạ chương ở plan.md 4.6. Màn chính: kịch bản "công an", "hải quan" mở bằng `screen: 'call'` (giao diện iPhone), sau đó có thể chuyển sang Zalo khi kẻ gian "gửi giấy tờ".

## 6. Giai đoạn D: viết lại trắc nghiệm

### 6.1 Kiểm tra tự động (thêm vào `check-data.mjs`)

```js
const lens = opts.map(words), mx = Math.max(...lens), mn = Math.min(...lens), r = lens[answerIndex]
assert(mn >= 8 && mx <= 13, `${id}: phương án ${mn}-${mx} chữ`)
assert(mx - mn <= 3, `${id}: chênh ${mx - mn} chữ`)
assert(!(r === mx && lens.filter(l => l === mx).length === 1), `${id}: đáp án dài nhất`)
assert(!(r === mn && lens.filter(l => l === mn).length === 1), `${id}: đáp án ngắn nhất`)
assert(words(stem) <= 55, `${id}: đề ${words(stem)} chữ`)
```

Với cuộc gọi và ải trùm: nhãn tối đa 8 chữ, đáp án đúng không là dài nhất duy nhất.

Bước đầu nên để các dòng này in cảnh báo (không dừng) để xem danh sách, sửa xong mới chuyển thành lỗi.

### 6.2 Lời dặn Qwen cho mỗi lô 5 câu

```
Viết lại 5 câu trắc nghiệm dưới đây (JSON). Giữ nguyên id, đáp án đúng, ý nghĩa.
- Đề: 2-3 câu, 30-50 chữ, nêu ai, ở đâu, chuyện gì vừa xảy ra. Câu trọn vẹn, tự nhiên.
- Mỗi phương án 8-13 chữ, chênh nhau tối đa 3 chữ.
- Đáp án đúng không được dài nhất hay ngắn nhất.
- Phương án sai là việc người thật hay làm nhầm, nghe hợp lý.
- Tiếng Việt, không dùng gạch ngang dài, không dùng tên thương hiệu thật.
Trả về đúng mảng JSON, không giải thích.
<dán 5 câu>
```

Claude đếm lại số chữ (đừng tin Qwen đếm), sửa câu nào gượng, ghi vào `docs/doi-chieu-cau-hoi.md` dạng bảng: mã, đề cũ, đề mới, phương án cũ, phương án mới.

## 7. Giai đoạn E: dữ liệu nghiên cứu

- `server/utils/analysis.js`: thêm `'branch'` vào `KINDS`, `KIND_LABEL.branch = 'Tình huống rẽ nhánh'`.
- Sự kiện mỗi lựa chọn: `{ type: 'decision', kind: 'branch', item: 'Q7.1/n1', chapter, scam: true, correct: flag === 'safe', fatal: flag === 'fatal', rtMs, trial }`.
- Sự kiện kết thúc: `{ type: 'branch-end', item: 'Q7.1', end: 'money', path: ['n1:b', 'n2:a'] }`.
- `server/utils/datasets.js`: bộ mới `ket-thuc` (người chơi, kịch bản, loại kết thúc, số bước, thời gian). Bộ `nguoi-choi` tự có `acc_branch` nhờ `KINDS`.
- `app/pages/admin.vue`: biểu đồ cột chồng "kết thúc theo kịch bản" dùng `AdminChart` loại `bar` 2 chuỗi (an toàn + thoát hiểm, mất tiền + mất tài khoản).
- Kiểm tra: tải file .sav từ admin, đọc lại bằng `$S/sav-venv/bin/python` với `pyreadstat`.

## 8. Giai đoạn F: hoàn thiện

- Giao diện tối cho `AuthFlow`, `QBranch`, `ZaloChat`.
- Bàn phím: Tab đi qua 4 nút, Enter chọn; ô mã nhận dán.
- Đọc màn hình: tin Zalo mới đọc qua `aria-live="polite"`.
- Chạy bot qua toàn khóa với `god: true`, xem `errors` và `stuck`.
- `npx nuxt build`, chạy bản thật, kiểm CSP không chặn gì (console sạch).
- Cập nhật `README.md` (khóa mới, cách thêm kịch bản), commit, đẩy.

## 9. Các lỗi đã gặp, tránh lặp lại

- `watch` một biến khai báo phía dưới gây lỗi TDZ, trang trắng 500. Khai báo trước, watch sau.
- Chèn phần tử `v-if` vào giữa chuỗi `v-if`/`v-else-if` làm gãy chuỗi.
- Prop Boolean vắng mặt mặc định là `false` (Vue), đặt tên prop sao cho mặc định là hành vi thường gặp.
- `color-mix` có tổng phần trăm dưới 100% sinh màu trong suốt.
- Hai `@keyframes` trùng tên đè nhau.
- SideNav trên máy tính cũng có `.foot`; bot phải tìm `.player .foot`.
- Trình duyệt ẩn dừng `requestAnimationFrame`; khi bot chạy với khung xem trước bị ẩn, dùng `read_page` thay ảnh chụp.
