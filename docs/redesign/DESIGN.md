# Thiết kế CyberSafe, bản có đáy

Trạng thái: mẫu chờ duyệt (22/12/2026), nhánh `redesign/duo`. Đã dựng thật: màn Học, màn chơi dạng "Chạm vào chỗ đáng ngờ", token, nút, thẻ, linh vật, tranh cảnh. Phần còn lại ở [PLAN.md](PLAN.md).

| | Sáng | Tối |
|---|---|---|
| Học, máy tính | ![Học, máy tính, sáng](anh/hoc-pc-sang.jpg) | ![Học, máy tính, tối](anh/hoc-pc-toi.jpg) |
| Học, điện thoại | ![Học, điện thoại, sáng](anh/hoc-dt-sang.jpg) | ![Học, điện thoại, tối](anh/hoc-dt-toi.jpg) |
| Chơi, máy tính | ![Chơi, đã chọn một dấu hiệu](anh/choi-pc-sang.jpg) | ![Chơi, sau khi chấm](anh/choi-pc-toi-sai.jpg) |
| Chơi, điện thoại | ![Chơi, trả lời đúng](anh/choi-dt-sang-dung.jpg) | ![Chơi, đã chọn một dấu hiệu](anh/choi-dt-toi.jpg) |

## 1. Một luật chất liệu

**Có đáy thì bấm được. Không có đáy thì chỉ để đọc.**

Đáy là dải màu sẫm liền dưới mặt nút, không nhòe. Bấm xuống thì mặt nút lún hết phần đáy trong 90 ms. Người lớn tuổi không phải đoán chỗ nào chạm được, và cả app chỉ cần học luật này một lần.

| Thứ | Đáy | Bo góc |
|---|---|---|
| Nút chính `.btn` | 5 px | 16 px |
| Thẻ chọn `.card` | 4 px | 18 px |
| Nút tròn trên lộ trình `.node` | 8 px | tròn |
| Khung đọc (khung bên phải, bong bóng lời Ớt, danh sách dấu hiệu) | không có, chỉ viền 2 px | 18 đến 20 px |
| Nền màu báo tin (Mẹo hôm nay, tấm chấm điểm) | không có, không viền | 18 px |

Mặt màu là một màu đặc. Không dùng gradient, kính mờ, bóng nhòe hay hạt nhiễu. Bên trong khung điện thoại giả lập thì theo giao diện thật của app nhắn tin, nên thanh đầu Zalo vẫn có dải màu.

## 2. Màu

Khai trong [main.css](../../app/assets/main.css). Nền trắng (tối: xanh đen `#101a22`) dùng chung cho cả bốn bảng màu; bảng màu chỉ đổi `--brand`.

| Vai | Token | Giá trị |
|---|---|---|
| Nút chính, mục đang chọn | `--brand` | biển `#1a6bee`, ngọc `#00806f`, rừng `#2f7d12`, san hô `#cf3b7b` |
| Chữ màu thương hiệu | `--brand-ink` | tự pha từ `--brand`; chữ không bao giờ dùng thẳng `--brand` |
| Sáu phần học | `--c1` … `--c6` | `#1f82f2` `#00a087` `#e86600` `#e8468f` `#9255f0` `#3f9f12` |
| Đúng, sai, vàng | `--green` `--red` `--gold` | `#2f9f22` `#e93f3f` `#ffc21a`, kèm `-lip` `-soft` `-ink` |
| Đáy | `*-lip` | mặt pha 22 đến 26% đen |

Màu phần học đi theo người chơi vào bài: thanh tiến độ trong bài dùng màu của phần đó.

Độ tương phản, tính từ mã màu (công thức WCAG 2.1):

| Cặp | Sáng | Tối | Cần |
|---|---|---|---|
| Chữ thường trên nền trang | 11,67 | 14,60 | 4,5 |
| Chữ phụ `--muted`, thấp nhất trên mọi nền | 5,47 | 7,04 | 4,5 |
| Tên phần học, thấp nhất trong sáu màu | 4,88 | 9,98 | 4,5 |
| Chữ xanh, đỏ, vàng (`-ink`), thấp nhất | 4,77 | 7,66 | 4,5 |
| Chữ trắng trên bốn màu `--brand` | 4,60 đến 5,17 | như sáng | 4,5 |
| Chữ trắng trên màu phần học, nút xanh, nút đỏ | 3,29 đến 4,39 | như sáng | 3 (chữ to) |

Dòng cuối kéo theo một ràng buộc: chữ trên màu phần học, nút xanh và nút đỏ phải từ 19 px đậm trở lên. `test/dark-mode.test.ts` giữ các ngưỡng này; đổi mã màu làm tụt ngưỡng thì test hỏng.

## 3. Chữ

M PLUS Rounded 1c (Google Fonts, giấy phép OFL, đủ dấu tiếng Việt), độ đậm 500, 700, 800, 900. Đã đặt cạnh Nunito, Baloo 2, Lexend, Grandstander và Be Vietnam Pro với câu nhiều dấu; bản này tròn mà dấu vẫn rõ.

- Chữ nền 18 px, nhân hệ số `--k` theo cỡ chữ người dùng chọn (1; 1,15; 1,3).
- Nút 19 px đậm 800. Tên phần 26 px đậm 900.
- Viết hoa đầu câu. Không viết hoa cả cụm: chữ hoa có dấu khó đọc.
- Số đổi liên tục dùng `tabular-nums`.
- Chữ nhỏ nhất trên hai màn đã làm là 14 px (nhãn thanh dưới của điện thoại, dòng phụ trong khung chat). Màn 320 px thu nhãn thanh dưới còn 11 px để đủ năm mục. Khung điện thoại giả lập theo cỡ của app thật. Các màn chưa làm còn 10 đến 14 px, đã ghi vào PLAN.

## 4. Tranh và linh vật

Tất cả vẽ bằng mã trong `scripts/`, không lấy tài nguyên của Duolingo hay của ai khác.

- **Ớt** vẽ theo vẹt đỏ Nam Mỹ (scarlet macaw): đỏ, vàng, xanh trên cánh. Mỗi vùng màn hình chỉ có một Ớt.
- **24 cảnh, bốn nhân vật, tàu cướp biển**: màu đặc, phần dưới cắt ngang một màu sẫm hơn, cùng ý với đáy nút.
- **Icon màu** `Art.vue` cho thanh điều hướng, tim, chuỗi ngày, kinh nghiệm, rương. **Icon một nét** `Icon.vue` cho hành động trong nút.
- Nút trên lộ trình mang icon theo dạng bài: phong bì (thật hay lừa), kính lúp (tìm dấu hiệu), bong bóng (nhắn tin), điện thoại (cuộc gọi), vương miện vàng (ải trùm).

Sửa hình thì sửa file trong `scripts/` rồi chạy lại, không sửa tay file trong `public/`.

## 5. Bố cục

**Học** giữ nguyên bố cục cũ: thanh trái, lộ trình ở giữa, khung phải. Đổi chất liệu và thêm:

- Dải tên phần dính dưới đầu trang, có 12 vạch tiến độ và nút "Mẹo".
- Đường nối giữa các nút. Đoạn đã qua có màu.
- Nút đang học to hơn, có vòng sáng và nhãn "Bắt đầu".

**Chơi**: máy tính chia hai cột, điện thoại xếp dọc.

1. Chưa chọn: Ớt nói yêu cầu, đếm 0/3.
2. Đã chọn: chỗ chạm được tô vàng và đánh số; danh sách bên phải ghi lại đúng số đó.
3. Đã chấm: chỗ đúng xanh, bỏ sót gạch vàng, chọn nhầm đỏ và gạch ngang. Mỗi dấu hiệu có một dòng giải thích. Trên điện thoại, khung máy thu lại còn tin nhắn để nhường chỗ cho lời giải thích.

Màn thấp (điện thoại xoay ngang, máy 320 px) bỏ thanh trạng thái và ô nhập giả để dành chỗ cho tin nhắn.

## 6. Chuyển động

| Lúc | Gì | Bao lâu |
|---|---|---|
| Bấm | lún hết đáy | 90 ms |
| Đổi trạng thái thẻ | màu viền, nền | 140 ms |
| Vào màn | trồi lên 14 px, lần lượt cách nhau 55 ms | 380 ms |
| Chấm | nền tấm kết quả đổi màu, Ớt đổi nét mặt | 160 ms |

Vị trí và kích thước chỉ động bằng `transform`, `opacity`. Hiệu ứng khi rê chuột chỉ chạy trên máy có chuột. Máy bật "giảm chuyển động" thì mọi chuyển động còn 1 ms.

## 7. Cho người lớn tuổi

- Nút chính cao 56 px trở lên, mọi chỗ chạm từ 44 px, gồm cả tên người gửi trong tin nhắn.
- Không giấu thao tác sau rê chuột, vuốt hay giữ lâu.
- Màu không đứng một mình: đúng và sai luôn có dấu tích, dấu chéo và chữ.
- Trả lời sai ghi "Chưa đúng", không trách.
- Mỗi màn một nút chính, luôn ở mép dưới.
- Nút có chữ. Riêng điện thoại hẹp, nút hỏi Ớt và gọi người thân chỉ còn icon, có nhãn cho trình đọc màn hình.

## 8. Không làm

- Không lấy con cú, nhân vật, icon, âm thanh, font hay mã màu xanh lá của Duolingo.
- Không thêm đáy cho thứ không bấm được. Không bỏ đáy của thứ bấm được.
- Không thêm màu ngoài token. Cần màu mới thì thêm token và thêm vào test.
- Không thêm thư viện UI. App chạy Vue, các bộ Bklit, Watermelon, Kokonut là React.

## 9. Nguồn đã dùng

| Nguồn | Dùng vào đâu |
|---|---|
| Skill `design-web` (mục Duolingo, inspiration, assets) | hướng chất liệu, danh sách font, số đo đáy và bo góc |
| Skill `ux-principles`, `impeccable` (craft-floor) | cỡ chạm, thời lượng, một nút chính mỗi màn |
| Skill `make-interfaces-feel-better` | bo góc đồng tâm, `tabular-nums`, `text-wrap`, không `transition: all`. Không theo "bóng thay viền" và "co 0.96 khi bấm" vì trái luật có đáy |
| Skill `awwwards-auteur-director` | chỉ đọc; hướng điện ảnh, WebGL không hợp app cho người lớn tuổi |
| MCP `getdesign` | đọc phần xem trước của Todoist và Replit, không mở bản trả phí |
| MCP `mobbin`, `refero` | đăng nhập được nhưng tìm kiếm đòi gói trả phí, nên không có ảnh tham khảo từ đây |
| `60fps` | trả phí, không dùng |
| Tìm web về lộ trình và màn phản hồi của Duolingo | chỉ đọc tóm tắt kết quả tìm kiếm, dùng làm ý, không coi là số đo chính thức |
| Bklit, Watermelon, img2threejs, text-animations, clone-website | không dùng: React hoặc không có việc cần đến |
