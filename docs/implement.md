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

## 4. Giai đoạn B: khung rẽ nhánh (đã xong)

`QCall.vue` vốn đã chạy được rẽ nhánh: lựa chọn `good: null` kèm `to` dẫn sang bước khác, `good: true/false` là kết thúc, bước `via: 'msg'` vẽ bằng khung Zalo của `PhoneScene.vue`, `via: 'video'` là FaceTime. Nên không viết component mới.

Đã làm:

| File | Thay đổi |
|---|---|
| `app/data/scenarios.json` | Kịch bản ở dạng `Item` với `kind: 'branch'`, có `intro`, `avatar`, `caller`, `steps` (giống bước của cuộc gọi). Lựa chọn trung tính có thể có `say`: câu người chơi nhắn đi, hiện thành bong bóng bên phải |
| `app/utils/course.ts` | `kind` thêm `'branch'`; `LESSON_KINDS[3]` = branch + choice + order; `buildLesson` đặt 1 kịch bản của chương ở đầu bài 3; `buildPractice` dựng lại kịch bản theo `id`; lựa chọn được xáo mỗi bước |
| `app/components/QCall.vue` | Dòng dẫn có avatar (nền theo `--brand`); giữ 2 tin Zalo gần nhất phía trên tin mới; ẩn nhãn "lượt x/y" với kịch bản; chữ cái lựa chọn đủ A-D |
| `app/components/PhoneScene.vue` | Prop `before` cho các tin trước đó (tin `me` căn phải) |
| `app/pages/choi.vue` | `branch: QCall`; nút nhờ người thân xem giúp dùng được với kịch bản |
| `server/utils/analysis.js` | `KINDS` có `'branch'` (SPSS tự có `acc_branch`) |
| `scripts/check-data.mjs` | Kiểm 4 lựa chọn, nhãn tối đa 8 chữ, có `fb`, không vòng lặp, kết thúc sau 1-4 lựa chọn, có kết thúc tốt và xấu, kịch bản đứng đầu bài 3 |

Cách viết một kịch bản: xem Q7.1 trong `scenarios.json`. Mỗi bước: `via` (`msg` hoặc `video`, bỏ trống là cuộc gọi thường), `sender`, `say`, 4 `choices` `{ t, good, to?, say?, fb, loss? }`. `fb` của lựa chọn trung tính là một dòng kể chuyện ngắn; `fb` của kết thúc là bài học (chỉ câu đầu hiện ngay sau khi chọn). Avatar `/avatars/nguoi-trong.png` là nhân vật chính (người chơi nhập vai), không dùng cho người gửi tin.

## 5. Giai đoạn D: bảy kịch bản còn lại (đã xong)

Đã viết đủ 8 kịch bản. Nguồn của 7 kịch bản mới ở `scripts/scenarios-src.mjs` (hàm gọn `c`, `go`, `msg`, `call`); sửa xong chạy `node scripts/scenarios-src.mjs` để ghi vào `app/data/scenarios.json`. Q7.1 sửa thẳng trong JSON. Chương lấy theo câu cùng mã trong bộ đề. Id có tiền tố `nhanh-` để không trùng câu trắc nghiệm. Số lạ trên màn gọi để tên `Di động` như iPhone.

Ghi chú cũ (cách làm ban đầu):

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

## 7. Giai đoạn E: dữ liệu nghiên cứu (đã xong)

- `server/utils/analysis.js`: `KINDS` có `branch` (nhãn "Tình huống rẽ nhánh"); bộ `nguoi-choi` tự có `acc_branch`.
- Mỗi kịch bản ghi một quyết định khi tới kết thúc (`correct` = kết thúc tốt). `QCall.vue` thêm `detail.route`: nhãn các lựa chọn đã bấm theo thứ tự (chỉ số trong `path` vô nghĩa vì lựa chọn bị xáo).
- `server/utils/datasets.js`: bộ `quyet-dinh` có cột `route` (nối bằng " > ", tối đa 240 ký tự), áp dụng cho cả cuộc gọi và rẽ nhánh.
- `app/pages/admin.vue`: hộp chi tiết câu hiện lời dẫn, từng bước, lựa chọn nào dẫn tới bước nào.

## 7b. Khung điện thoại

`PhoneScene.vue`, `CallScreen.vue` và màn khóa trong `GameNotify.vue` theo tỉ lệ iPhone 17 nhưng chỉ cao 80% (`aspect-ratio: 402 / 699`, người dùng chọn), rộng tối đa 310px, không giãn trên màn hình to. Người dùng muốn khung dài như máy thật, trang được phép cuộn để tới phần lựa chọn. Nội dung dài cuộn bên trong khung; hội thoại tự cuộn xuống tin mới. Riêng mini game Lướt thông báo cần thấy trọn máy nên cao theo màn hình (`calc(100svh - 215px)`), quãng trôi tính theo chiều cao khung (`cqh`). Màn gọi khi khung thấp hơn 430px thì ẩn lưới phím.

Khoảng trống cuối trang: biến `--pad-b` trong `main.css` (84px + safe area trên máy cảm ứng) để nội dung cuối không nằm dưới thanh Safari nổi của iOS. Dùng cho trang chơi, giải lao, chào, nhờ xem giúp.

Tên người gửi, người gọi chỉ ghi tên như danh bạ thật, không kèm nhãn trong ngoặc như "(thông báo trong ứng dụng)".

Thử trên iOS Simulator (iPhone 17): công cụ `mcp__Claude_Code_iOS_Simulator__control`, `open_url` tới `http://localhost:3000/...` (thêm `&r=n` để buộc tải lại). Máy mới phải qua màn chọn tuổi và đồng ý nghiên cứu trước.

## 8. Giai đoạn F: hoàn thiện

- Kiểm giao diện sáng và tối cho thẻ tài khoản và tình huống rẽ nhánh.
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
- Qwen viết lại 9 câu trắc nghiệm mất 25 phút, vẫn sai quy tắc độ dài. Việc viết tiếng Việt có ràng buộc đếm chữ thì tự làm, kiểm bằng script.
- Đếm chữ tiếng Việt là đếm âm tiết (tách khoảng trắng); câu nghe ngắn vẫn dễ vượt 13 chữ. Luôn chạy `npm run check` sau khi sửa nội dung.
