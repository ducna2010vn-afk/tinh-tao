# Dây chuyền 01: phim bài học

## Đầu vào
- Mẹo chương: `CHAPTERS[i].tips` trong `app/utils/course.ts` (chương 7–10: `KID_CHAPTERS`).
- Tình huống: KQ trong `~/Dữ liệu/Nghiên cứu KHKT năm 2026/`.
- Luật hình và chữ: `specs/005-gop-y-a05/COMMIT-SHEET.md` mục 3 và 8. Kiểu dữ liệu: `specs/005-gop-y-a05/data-model.md` mục 4.

## Cách làm
1. Chép `../_templates/phim.json` thành `app/data/phim/c<N>.json`, sửa `id`, `chapter`.
2. Điền 5 nhịp theo bảng dưới (cột Tình huống, Mẹo): `mo` dàn cảnh, `toi` tin nhắn/cuộc gọi tới, `soi` chỉ dấu hiệu, `chon` hai lối ra, `nho` câu ghi nhớ.
3. Đếm chữ: mỗi `say` ≤ 30 chữ, `nho` ≤ 14 chữ, mỗi `outcomes` ≤ 16 chữ.
4. Lấy vị trí cụm dấu hiệu trong `phone.say`: `node -e "const s=process.argv[1];console.log(s.indexOf(process.argv[2]))" "<câu>" "<cụm>"`, `end = start + độ dài cụm`.
5. Điền `marks` (2–4 cụm, không chồng nhau) và `src`.
6. `npm run check`, rồi `node scripts/chup-man.mjs phim --chi /phim?c=<N>`.

Không tên tổ chức, thương hiệu, người thật; không số điện thoại, số tài khoản, link chạy được.

## Bảng phim


| Phim | Chương | Nhân vật (`cast.who`, tên) | Cảnh | Điện thoại | Tình huống | Mẹo dùng cho `nho` |
|---|---|---|---|---|---|---|
| c1 | Ở nhà | `ba`, Bà Hoa | `house` | `call`, video, "Cán bộ điều tra" | KQ 1.1: giả công an gọi video báo liên quan vụ án, đòi chuyển tiền vào "tài khoản tạm giữ", dặn không kể ai | tips 0 và 2 của chương 1 |
| c2 | Ngân hàng | `nguoi-lon`, Anh Tuấn | `bank` | `msg`, SMS, tên ngân hàng giả | KQ 2.1 + 9.1: tin báo tài khoản bị khoá, link cập nhật, rồi gọi xin mã OTP | tip 0 chương 2 |
| c3 | Mua sắm | `teen`, Lan | `cart` | `msg`, SMS, đơn vị giao hàng giả | KQ 5.1: báo đơn hàng bị giữ, trả phí qua link lạ | tip 0 chương 3 |
| c4 | Gia đình | `nguoi-lon-nu`, Chị Mai | `family` | `call`, video mờ, "Con trai" | KQ 7.1: video ngắn, mờ, báo mạng yếu, xin chuyển tiền gấp | tip 0 và 1 chương 4 |
| c5 | Mạng xã hội | `teen-nam`, Minh | `chat` | `msg`, tin nhắn mạng xã hội, "bạn cùng lớp" | KQ 6.1 + 9.1: nick bạn nhờ đọc mã đăng nhập vừa gửi về máy | tip 0 chương 5 |
| c6 | Kiếm tiền | `teen-nam`, Hùng | `briefcase` | `msg`, nhóm chat "tuyển cộng tác viên" | KQ 3.1: việc like video, trả thưởng nhỏ đầu, rồi bắt nạp tiền để rút | tip 0 và 1 chương 6 |
| c7 | Game và quà ảo | `be`, Bin | `gamepad` | `msg`, tin trong game, "Admin game" | KQ 10.3: tặng kim cương, đăng nhập qua link để nhận | mẹo 1 chương 7 |
| c8 | Bạn trên mạng | `be`, Na | `backpack` | `msg`, tin nhắn, nick "bạn thân" | KQ 6.1 + 6.2: nick bạn bị chiếm nhờ bình chọn, đòi mật khẩu | mẹo 1 chương 8 |
| c9 | Link và ứng dụng lạ | `be`, Bin | `tablet` | `msg`, tin nhắn, "Game miễn phí" | KQ 9.5: link tải game miễn phí, cài vào xin quyền lạ | mẹo 1 chương 9 |
| c10 | Điện thoại của bố mẹ | `be`, Na | `house` | `call`, "Người lạ" | KQ 10.3 + 9.1: nhờ đọc mã vừa gửi về điện thoại mẹ để "nhận quà" | mẹo 1 chương 10 |

Câu chữ phim theo constitution III: không tên tổ chức, thương hiệu, người thật; không số điện thoại, số tài khoản, link chạy được (tên miền giả dạng `*.top`, `*-vn.xyz` như kho hiện có).

