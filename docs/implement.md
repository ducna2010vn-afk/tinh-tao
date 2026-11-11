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

Đọc skill `~/.claude/skills/hermes-delegate/SKILL.md` trước. Model hiện là Q3.5 (ngữ cảnh khoảng 45K), dùng quy tắc RELAXED: một lần gọi được tới khoảng 300 dòng, 10 file, `BATCH 3`. Qwen kém suy luận hơn Claude, chỉ giao việc rõ ràng. Cách gọi: nạp `mcp__hermes-delegate__hermes_run` qua ToolSearch (truyền `cwd`, `toolsets: "terminal,file"`), hoặc dòng lệnh chạy nền:

```bash
~/.local/bin/hermes --usage-file "$S/hermes-usage.json" --in "<thư mục>" -t terminal,file --reasoning low -z "<lời dặn>"
```

Lời dặn mẫu:

```
Sửa đúng một file: <đường dẫn>. Dự án Nuxt 4, Vue 3 <script setup lang="ts">.
Việc: <mô tả 3-6 dòng>.
Ràng buộc: không thêm thư viện; giữ phong cách code xung quanh; chữ hiển thị bằng tiếng Việt, không dùng gạch ngang dài; không viết test.
Xong thì in ra "XONG" và danh sách hàm đã đổi.
```

Sau mỗi lần Qwen chạy: đọc lại diff, sửa lỗi cú pháp, chữ Trung Quốc lẫn vào, tên thương hiệu thật, lỗi chính tả. Qwen chết giữa chừng (bộ bảo vệ bộ nhớ oMLX) thì tự làm nốt, không tắt bộ bảo vệ.

Việc nên giao Qwen: viết nháp câu trắc nghiệm theo lô 5 câu, viết nháp nội dung kịch bản từ `sit.txt`, CSS và giao diện theo đặc tả rõ, thêm prop `thread` cho `PhoneScene.vue`. Việc Claude tự làm: API bảo mật, máy trạng thái rẽ nhánh, duyệt nội dung.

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

## 3. Giai đoạn A: đăng nhập bằng email (đã xong)

Đã làm, gộp gọn hơn bản phác ban đầu:

| File | Nội dung |
|---|---|
| `server/utils/otp.ts` | `normalizeEmail`, `emailUid`, `issueCode` (gửi lại sau 60 giây, 5 mã/giờ/email), `checkCode` (5 lần sai), `takeTicket` (vé dùng một lần, 15 phút), `sendCode` (Resend; dev chưa có khóa thì in `[otp] email mã` ra log) |
| `server/api/auth/code.post.ts` | `{ ident }` → `{ resendIn }`; 20 lần/giờ/IP |
| `server/api/auth/verify.post.ts` | `{ ident, code }` → `{ ticket, exists }`; sai: 400 kèm `data.left`, hết lượt hoặc hết hạn: 410 |
| `server/api/auth/complete.post.ts` | `{ ticket, password, name? }`: tạo tài khoản hoặc đặt mật khẩu mới, mở phiên |
| `server/api/auth/login.post.ts` | `{ ident, password }` |
| `app/components/AccountCard.vue` | Toàn bộ giao diện: tab Đăng nhập/Tạo tài khoản, bước email → mã (6 ô vẽ trên một input one-time-code, đủ 6 số tự gửi) → mật khẩu; quên mật khẩu đi cùng luồng |
| `app/composables/useAccount.ts` | Còn `login(ident, password)`, `signedIn(user)`, `logout` |

Đã xóa: `register.post.ts`, `google.post.ts`, Google GSI, `googleClientId`, host Google trong CSP.

Số điện thoại: chưa làm. Xem plan.md mục 3; chỗ cắm ghi trong dòng `shortcut:` cuối `otp.ts`.

Kiểm tra: gọi `POST /api/auth/code` với `{"ident":"a@b.vn"}`, đọc mã bằng `preview_logs` (tìm `[otp]`).

## 4. Giai đoạn B: khung rẽ nhánh

Không làm component chat mới. Dùng lại `PhoneScene.vue` (Zalo) và `QCall.vue`/`CallScreen.vue` (iPhone).

### 4.1 File

| File | Việc |
|---|---|
| `app/data/scenarios.json` | Mảng `Scenario` (kiểu ở plan.md 4.3), bắt đầu với Q7.1 |
| `app/components/PhoneScene.vue` | Thêm prop `thread?: { me?: boolean; text: string }[]`; nhánh zalo vẽ thêm các tin này sau bong bóng chính, tin `me` căn phải nền `#e5efff`. Avatar: nếu `item.avatar` có thì dùng `<img>` thay chữ cái đầu |
| `app/components/QBranch.vue` | Chạy một kịch bản; phát `answer` một lần khi tới End |
| `app/pages/choi.vue` | Thêm `branch: QBranch` vào `comps` |
| `app/utils/course.ts` | `Item['kind']` thêm `'branch'`, `Item.scenario?`; `LESSON_KINDS[3].kinds` thêm `'branch'`; `buildLesson` chèn 1 kịch bản của chương |
| `scripts/check-data.mjs` | Kiểm kịch bản |
| `scripts/bot.js` | Bấm được nút lựa chọn của QBranch |

### 4.2 `QBranch.vue`

Props như các Q khác (`item`). Biến `cur` là id bước hiện tại, `path` là danh sách lựa chọn đã bấm.

- Đầu kịch bản: dòng `scenario.intro` với avatar tròn nhỏ trên nền `color-mix(in oklab, var(--brand) 22%, var(--card))`.
- Bước `zalo`: `<PhoneScene :item="{ channel: 'Zalo', sender: who, message: lines[0].text, avatar }" :thread="phần còn lại + các lựa chọn người chơi đã bấm" />`, 4 nút bên dưới dùng lớp nút của `QCall.vue`.
- Bước `call`: dùng `CallScreen` với `say` = lời người gọi, 4 nút như `QCall`.
- Mỗi lần bấm: `useStore().log({ type: 'decision', kind: 'branch', item: code + '/' + cur, correct: !!choice.good, ... })` như các câu khác ghi; nhãn lựa chọn thêm vào `thread` như tin "me" (bước zalo).
- Tới End: `emit('answer', { correct: end.good, detail: { path }, fb: end.fb })`. `choi.vue` lo tim, phản hồi, sang câu sau.

Đọc trước cách `QCall.vue` phát `answer` và cách `choi.vue` ghi sự kiện (`onAnswer`) để làm cùng kiểu. Chỉ ghi sự kiện ở QBranch cho các bước giữa nếu `onAnswer` không đủ; tránh ghi trùng.

Chế độ thong thả (`settings.slow`) giữ nguyên cách các Q khác làm.

### 4.3 Kiểm dữ liệu kịch bản (thêm vào `check-data.mjs`)

```js
const words = s => s.trim().split(/\s+/).length
for (const sc of scenarios) {
  const ids = new Set([...sc.steps.map(n => n.id), ...sc.ends.map(e => e.id)]), seen = new Set()
  const walk = (id, depth) => {
    seen.add(id)
    const n = sc.steps.find(x => x.id === id)
    if (!n) { assert(depth >= 1 && depth <= 4, `${sc.id}: kết thúc ${id} ở độ sâu ${depth}`); return }
    assert(n.choices.length === 4, `${sc.id}/${id}: cần 4 lựa chọn`)
    for (const c of n.choices) {
      assert(ids.has(c.to), `${sc.id}/${id}: trỏ tới ${c.to} không có`)
      assert(words(c.label) <= 8, `${sc.id}/${id}: nhãn dài "${c.label}"`)
      walk(c.to, depth + 1)
    }
  }
  walk(sc.steps[0].id, 0)
  for (const id of ids) assert(seen.has(id), `${sc.id}: ${id} không tới được`)
  assert(sc.ends.some(e => e.good) && sc.ends.some(e => !e.good), `${sc.id}: cần cả kết thúc tốt và xấu`)
}
```

### 4.4 Q7.1 làm mẫu

Bà Tư, 68 tuổi, ở Huế. Lời dẫn: "Bà Tư, 68 tuổi. Tin nhắn mới từ cháu nội." Thanh Zalo: "Minh Nguyễn". Tin đầu: điện thoại hỏng, mượn máy bạn, cần 20 triệu đóng học phí gấp, chuyển vào tài khoản của bạn. Lựa chọn bước 1, ví dụ: "Chuyển luôn cho cháu", "Hỏi chuyện chỉ hai bà cháu biết", "Gọi video cho cháu", "Gọi cho bố mẹ cháu". "Gọi cho bố mẹ cháu" kết thúc tốt ngay. Các nhánh khác đi tiếp (kẻ gian giục, gửi ảnh thẻ sinh viên giả, gọi video mờ, xin mã OTP "để hoàn tiền").

Viết xong Q7.1 thì đưa người dùng chơi thử rồi mới viết 7 kịch bản còn lại.

## 5. Giai đoạn D: bảy kịch bản còn lại (làm sau giai đoạn C)

Mỗi kịch bản một lần giao Qwen (Q3.5, BATCH 1):

1. Claude trích đoạn tình huống trong `sit.txt` (theo mã, ví dụ `Q1.1`), dán vào lời dặn cùng Q7.1 làm mẫu.
2. Lời dặn: đúng 4 lựa chọn mỗi bước, nhãn tối đa 8 chữ, đường dài nhất 4 lựa chọn, có kết thúc tốt và xấu, tên thật và thương hiệu thật đổi sang tên giả, không gạch ngang dài, ghi vào `app/data/scenarios.json` (thêm phần tử, không sửa phần tử khác), chạy `npm run check`.
3. Claude duyệt: đúng tình tiết báo cáo, đường đi hợp lý, chữ tự nhiên, bài học cụ thể.
4. Chơi thử một lượt bằng tay, một lượt bằng bot.

Kịch bản "công an", "hải quan" bắt đầu bằng `screen: 'call'`, sau đó có thể chuyển sang Zalo khi kẻ gian "gửi giấy tờ".


## 6. Giai đoạn C: viết lại trắc nghiệm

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
- Sự kiện mỗi lựa chọn: `{ type: 'decision', kind: 'branch', item: 'Q7.1/s1', chapter, scam: true, correct: !!choice.good, rtMs, trial }`. Bộ `nguoi-choi` tự có `acc_branch` nhờ `KINDS`.
- Không thêm bộ dữ liệu hay biểu đồ mới nếu người dùng không yêu cầu.
- Kiểm tra: tải file .sav từ admin, đọc lại bằng `$S/sav-venv/bin/python` với `pyreadstat`.

## 8. Giai đoạn F: hoàn thiện

- Giao diện tối cho `AuthFlow`, `QBranch`.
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
