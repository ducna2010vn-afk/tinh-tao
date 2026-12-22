# Kế hoạch làm nốt giao diện mới

Bắt đầu khi người dùng duyệt mẫu. Đọc [DESIGN.md](DESIGN.md) trước, nhất là mục 1 (luật chất liệu), 2 (màu), 3 (chữ) và 7 (người lớn tuổi).

## Đã xong ở mẫu (vòng 1 và 2)

Token ngày và đêm, nút, thẻ, bầu trời, thanh trái, thanh dưới, khung phải, chuỗi ngày và kinh nghiệm, cửa sổ Hỏi Ớt, màn Học, đủ năm dạng câu, tấm chấm, màn chuỗi ngày, màn kết quả, 24 đảo, nút lộ trình và icon 3D, Ớt 3D. Các màn khác đã ăn theo token và bầu trời mới nhưng bố cục, gradient và chữ nhỏ vẫn cũ.

Dùng lại khi làm các gói: `Art.vue` (icon 3D), `AskVet.vue` (Ớt hỏi trong bong bóng), `burst()` (văng hình), `useNight()` (chọn ảnh ngày hay đêm), bộ dựng `scripts/3d/`.

## Luật chung cho mọi gói

1. Mỗi gói một worktree, nhánh `redesign/duo-gN` tách từ `redesign/duo`. Chỉ sửa file trong cột "Được sửa". Cần sửa file ngoài cột thì ghi vào báo cáo, G7 làm.
2. Không ai ngoài G7 đụng: `app/assets/main.css`, `Art.vue`, `Icon.vue`, `course.ts`, `app/locales/`, `scripts/`, `public/`, `HANDOVER.md`. Chuỗi tiếng Việt mới kèm bản tiếng Anh thì ghi vào báo cáo.
3. Chỉ sửa giao diện. Không đổi cách chấm, cách tính KN, cách chọn câu, sự kiện gửi đi, tên API.
4. Dùng `.btn`, `.card`, bóng `--float` có sẵn. Bỏ mọi `linear-gradient`, `radial-gradient` trang trí, `blur()`, `text-transform: uppercase` trong file của mình, trừ hình giả giao diện app thật.
5. Chữ đọc từ 16 px, chữ phụ từ 14 px, nhân `--k`. Chữ trắng trên màu phần học, nút xanh, nút đỏ từ 19 px đậm.
6. Xong gói khi đủ: `npm test` qua; `npm run check` qua; `node scripts/chup-man.mjs --chi <trang của gói>` 0 lỗi; ảnh trước và sau ở điện thoại, máy tính, Sáng, Tối; chạy thử với cỡ chữ "Rất lớn" và "giảm chuyển động". Commit trên nhánh của gói, không push.

## Các gói

G2 đến G6 không chung file nên chạy song song được. G7 chạy cuối, một người.

### G1. Các dạng câu còn lại: đã xong trong mẫu vòng 2

### G2. Phần thưởng trong lượt (mức vừa)

| Được sửa | Việc |
|---|---|
| `choi.vue`, phần sau câu cuối | Ghi "Đúng 8/10 câu" thay phần trăm. Lỗi mạng thì hiện câu dễ hiểu, không in lỗi kỹ thuật |
| `choi.vue`, tấm chấm | Thêm nút "Nghe" dùng phần đọc giọng sẵn có |
| `StreakFire.vue`, `LevelUp.vue`, `BoostScreen.vue`, `BoostChip.vue`, `BoostIcon.vue`, `LoseHeart.vue`, `CelebrateSky.vue` | Khiên cấp độ, thuốc tăng tốc, trái tim vỡ dựng 3D bằng `scripts/3d/`; nền là bầu trời chung |
| `PirateAttack.vue`, `PirateShip.vue` | Biển trời theo bộ trời chung. Trên điện thoại tin nhắn không bị cảnh cướp biển che |

Đây là gói duy nhất được mở `choi.vue`. Phần `<script>` chỉ sửa chỗ hiển thị.

### G3. Thử thách, Hàng ngày, Xếp hạng (mức thấp)

| Được sửa | Việc |
|---|---|
| `thu-thach.vue`, `hang-ngay.vue`, `xep-hang.vue`, `PageHead.vue` | Thay icon phẳng bằng `Art.vue`. Ô vào chơi có đáy. Nhiệm vụ chỉ để đọc thì bỏ đáy. Thanh tiến độ cao 14 px. Ba hạng đầu có bục. Bảng trống có Ớt và một nút "Học một bài". Lấp nửa dưới đang trống trên máy tính bằng cỡ chữ và khoảng cách rộng hơn, không thêm nội dung |

`PageHead.vue` dùng chung với `ho-so.vue` và `khao-sat.vue`: giữ nguyên tên thuộc tính.

### G4. Hồ sơ và tài khoản (mức vừa)

| Được sửa | Việc |
|---|---|
| `ho-so.vue`, `BadgeArt.vue` | Thẻ cấp độ một màu `--brand`, bỏ 12 gradient. Huy hiệu phẳng, chưa đạt thì xám kèm điều kiện đạt. Chữ 10 đến 14 px nâng lên 16 |
| `AccountCard.vue`, `khao-sat.vue`, `hoi.vue` | Ô nhập cao 56 px, nhãn 17 px, lỗi nằm ngay dưới ô |
| `InstallPrompt.vue`, `LangSwitch.vue`, `SusPrompt.vue` | Hộp nhắc cùng kiểu hộp "Mẹo" ở màn Học |

Không đổi câu chữ và thứ tự câu trong bảng khảo sát SUS (`khao-sat.vue`).

### G5. Trang giới thiệu và lần đầu vào (mức vừa)

| Được sửa | Việc |
|---|---|
| `Landing.vue`, `SiteStats.vue`, `ve-cybersafe.vue`, `gioi-thieu.vue` | Mở trang bằng một câu, một nút "Bắt đầu học" và ảnh thật của màn chơi. Bỏ chữ viết hoa. Không bịa số liệu, lời khen, logo |
| `chao.vue` | Không chọn sẵn "Từ 55 tuổi". Mỗi màn một câu hỏi, đáp án là `.card` |

### G6. Giải lao và phim (mức vừa)

| Được sửa | Việc |
|---|---|
| `ScreenBreak.vue`, `giai-lao.vue`, `components/games/*` | Màn đầu và màn kết của trò chơi theo token mới. Nút trong trò từ 56 px |
| `phim.vue`, `FilmPlayer.vue`, `FilmLens.vue`, `FilmActor.vue`, `xem-hoat-anh.vue` | Thanh điều khiển có nút Dừng và Nghe lại có chữ. Phụ đề 20 px, nền đặc |

### G7. Gộp và hoàn thiện (mức vừa, chạy cuối)

1. Gộp G2 đến G6, sửa các yêu cầu ngoài cột.
2. `index.vue`: nút nổi "Về bài đang học" khi cuộn xa; bấm bài khóa thì nêu tên bài cần làm trước kèm nút "Tới bài đó".
3. Icon app đã theo Ớt mới; `theme-color` trong `nuxt.config.ts` khớp `--brand`.
4. `OfflineBar.vue`, `NoteToast.vue`, bản tiếng Anh, chạy đủ 13 trang × 10 cỡ, thử Safari thật.
5. Cập nhật `HANDOVER.md` và [quy định giao diện](../_shared/giao-dien.md).

## Không làm trong đợt này

- `pre-test.vue` và `pages/admin/`. Trang pre-test là công cụ đo; đổi mặt trang giữa các lần đo làm lệch dữ liệu.
- **Chưa phát hành trước khi Post-test xong (mặc định: sau 05/01/2027).** `main.css` dùng chung, nên phát hành giao diện mới là đổi luôn font và màu của trang pre-test.
- Nội dung câu hỏi. Có một chỗ cần người viết nội dung xem: `app/utils/templates.js` dòng 84 đang hiện cho người chơi câu ghi chú nội bộ "(Kiểm tra lại quy định khi phát hành.)".
