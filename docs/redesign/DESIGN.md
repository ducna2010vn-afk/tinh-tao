# Thiết kế CyberSafe: thế giới trên trời của Ớt

Trạng thái: mẫu vòng 2, chờ duyệt (23/12/2026), nhánh `redesign/duo`. Đã dựng thật: màn Học, màn chơi với đủ năm dạng câu, mọi màn thưởng, kết quả và popup, trò Gác cổng, trận hải tặc, thanh điều hướng, khung phải. Phần còn lại ở [PLAN.md](PLAN.md). Ớt có tài liệu riêng: [OT.md](OT.md).

Ý chính: người chơi đi trên con đường giữa trời, mỗi chủ đề lừa đảo là một hòn đảo. Mọi hình vẽ một kiểu: khối đơn giản, màu bệt, đúng một mảng tối cắt nét, không bóng loáng. Chế độ Tối là ban đêm ở cùng chỗ đó: cửa sổ sáng đèn, có trăng sao.

| | Sáng | Tối |
|---|---|---|
| Học, máy tính | ![Học, máy tính, sáng](anh/hoc-pc-sang.jpg) | ![Học, máy tính, tối](anh/hoc-pc-toi.jpg) |
| Học, điện thoại | ![Học, điện thoại, sáng](anh/hoc-dt-sang.jpg) | ![Học, điện thoại, tối](anh/hoc-dt-toi.jpg) |
| Chơi, máy tính | ![Chơi, đã chọn dấu hiệu](anh/choi-pc-sang.jpg) | ![Chơi, sau khi chấm](anh/choi-pc-toi-sai.jpg) |
| Chơi, điện thoại | ![Chơi, trả lời đúng](anh/choi-dt-sang-dung.jpg) | ![Chơi, đã chọn dấu hiệu](anh/choi-dt-toi.jpg) |
| Kết quả | ![Kết quả, sáng](anh/ket-qua-pc-sang.jpg) | ![Kết quả, tối](anh/ket-qua-pc-toi.jpg) |

Màn thưởng, kết quả, hải tặc (máy tính trên, điện thoại dưới):

![Các màn thưởng trên máy tính](anh/thuong-pc.jpg)

![Các màn thưởng trên điện thoại](anh/thuong-dt.jpg)

Popup:

![Các popup trên điện thoại](anh/popup-dt.jpg)

## 1. Một luật chất liệu

**Có đáy thì bấm được. Không có đáy thì chỉ để đọc.**

Đáy là dải màu sẫm liền dưới mặt nút, không nhòe. Bấm xuống thì mặt nút lún hết phần đáy trong 90 ms. Người lớn tuổi không phải đoán chỗ nào chạm được, và cả app chỉ cần học luật này một lần.

| Thứ | Đáy | Bo góc |
|---|---|---|
| Nút chính `.btn` | 6 px | 20 px |
| Thẻ chọn `.card` | 5 px | 20 px |
| Nút tròn trên lộ trình | cạnh vẽ liền trong hình | tròn |
| Khung đọc (khung bên phải, bong bóng lời Ớt, thẻ kết quả) | không có; nổi bằng bóng mềm `--float` | 22 đến 26 px |
| Nền màu báo tin (Mẹo hôm nay, tấm chấm điểm) | không có | 24 đến 30 px |

Mặt nút là một màu đặc, thêm một vệt sáng 2 px ở mép trên. Không chuyển màu, không quầng sáng, không kính mờ, không hạt nhiễu. Bóng mềm `--float` chỉ dành cho thứ để đọc đang nổi trên trời.

## 2. Màu

Khai trong [main.css](../../app/assets/main.css). Thẻ trắng (tối: xanh đêm `#1a2745` trên nền `#0f1930`) dùng chung cho cả bốn bảng màu; bảng màu chỉ đổi `--brand`.

| Vai | Token | Giá trị |
|---|---|---|
| Nút chính, mục đang chọn | `--brand` | biển `#1a6bee`, ngọc `#00806f`, rừng `#2f7d12`, san hô `#cf3b7b` |
| Chữ màu thương hiệu | `--brand-ink` | tự pha từ `--brand`; chữ không bao giờ dùng thẳng `--brand` |
| Sáu phần học | `--c1` … `--c6` | `#1f82f2` `#00a087` `#e86600` `#e8468f` `#9255f0` `#3f9f12` |
| Đúng, sai, vàng | `--green` `--red` `--gold` | `#2f9f22` `#e93f3f` `#ffc21a`, kèm `-lip` `-soft` `-ink` |
| Đáy | `*-lip` | mặt pha 22 đến 26% đen |
| Trời | `--sa` (trên), `--sb` (dưới) | mỗi phần học một màu, ngày và đêm; [SkyBg.vue](../../app/components/SkyBg.vue) gắn `data-sky`, `data-night` lên `html` |

Màu phần học đi theo người chơi vào bài: bầu trời, đảo đặt điện thoại và thanh tiến độ dùng màu của phần đó.

Độ tương phản, tính từ mã màu (công thức WCAG 2.1):

| Cặp | Sáng | Tối | Cần |
|---|---|---|---|
| Chữ thường trên thẻ | 11,67 | 12,34 | 4,5 |
| Chữ phụ `--muted` trên thẻ và nền phụ, thấp nhất | 5,47 | 6,61 | 4,5 |
| Chữ thường nằm thẳng trên trời, thấp nhất sáu phần | 9,25 | 7,40 | 4,5 |
| Chữ phụ nằm thẳng trên trời, thấp nhất sáu phần | 4,75 | 4,69 | 4,5 |
| Chữ xanh, đỏ, vàng (`-ink`) trên nền nhạt cùng màu, thấp nhất | 5,51 | 7,29 | 4,5 |
| Chữ trắng trên bốn màu `--brand` | 4,60 đến 5,17 | như sáng | 4,5 |
| Chữ trắng trên màu phần học, nút xanh, nút đỏ | 3,29 đến 4,39 | như sáng | 3 (chữ to) |

Dòng cuối kéo theo một ràng buộc: chữ trên màu phần học, nút xanh và nút đỏ phải từ 19 px đậm trở lên. `test/dark-mode.test.ts` giữ các ngưỡng này; đổi mã màu làm tụt ngưỡng thì test hỏng.

## 3. Chữ

M PLUS Rounded 1c (Google Fonts, giấy phép OFL, đủ dấu tiếng Việt), độ đậm 500, 700, 800, 900. Đã đặt cạnh Nunito, Baloo 2, Lexend, Grandstander và Be Vietnam Pro với câu nhiều dấu; bản này tròn mà dấu vẫn rõ.

- Chữ nền 18 px, nhân hệ số `--k` theo cỡ chữ người dùng chọn (1; 1,15; 1,3).
- Nút 19 px đậm 800. Tên phần 26 px đậm 900.
- Viết hoa đầu câu. Không viết hoa cả cụm: chữ hoa có dấu khó đọc.
- Số đổi liên tục dùng `tabular-nums`.
- Chữ đọc trong màn chơi và màn kết quả từ 16 px. Nhãn thanh dưới của điện thoại là 14 px. Màn 320 px thu nhãn thanh dưới còn 11 px để đủ năm mục. Khung điện thoại giả lập theo cỡ của app thật. Các màn chưa làm còn 10 đến 14 px, đã ghi vào PLAN.

## 4. Tranh và linh vật

Tất cả dựng bằng mã trong `scripts/`, không lấy tài nguyên của Duolingo hay của ai khác. Cách dựng: [scripts/3d/README.md](../../scripts/3d/README.md).

Người dùng muốn hướng 2D (22/12). Tranh dựng bằng khối 3D để hình đúng phối cảnh và sửa nhanh, nhưng tô như tranh phẳng: màu bệt, một mặt trời từ trên trái, một bậc tối cắt nét gồm cả bóng đổ. Ban đêm nhuộm màu trăng, quanh đèn có quầng vàng cũng cắt nét. Ớt và các nhân vật dùng cùng công thức.

- **24 đảo** của lộ trình: nhà, hòm thư, ngân hàng, cây ATM, tiệm tạp hóa, trường học... mỗi đảo có bản ngày và bản đêm.
- **Nút lộ trình** là đồng xu theo màu phần, mang icon dạng bài: phong bì (thật hay lừa), kính lúp (tìm dấu hiệu), bong bóng (nhắn tin), điện thoại (cuộc gọi), vương miện vàng (ải trùm). Hai mốc giữa phần là rương.
- **Icon màu** `Art.vue` (điều hướng, tim, lửa, tia sét, huy hiệu, cúp) cùng kiểu tranh. **Icon một nét** `Icon.vue` cho hành động trong nút.
- **Ớt** đứng trên mỏm đất và hỏi câu hỏi trong bong bóng ([AskVet.vue](../../app/components/AskVet.vue)). Mỗi vùng màn hình chỉ có một Ớt.
- Tranh là ảnh WebP nền trong, cả bộ 6,4 MB; mỗi màn chỉ tải hình đang thấy. Không chạy 3D trên máy người chơi.

## 5. Bố cục

**Học** giữ nguyên bố cục cũ: thanh trái, lộ trình ở giữa, khung phải. Đổi chất liệu và thêm:

- Dải tên phần dính dưới đầu trang, có 12 vạch tiến độ và nút "Mẹo".
- Đường ống nối các nút, đoạn đã qua có màu. Giữa hai phần có cổng: vật tượng trưng đậu trên mây, tên và chủ đề của phần sau.
- Trời đổi màu dần khi cuộn sang phần khác, mây gần và mây xa trôi lệch tốc độ.
- Nút đang học to hơn, có vòng sáng và nhãn "Bắt đầu".

**Chơi**: máy tính chia hai cột, điện thoại xếp dọc.

Trên máy tính rộng, điện thoại đứng trên một hòn đảo theo màu phần học; Ớt đứng cạnh, hỏi trong bong bóng.

1. Chưa chọn: ô trống viền đứt cho biết có mấy dấu hiệu; điện thoại đếm 0/3.
2. Đã chọn: chỗ chạm được tô vàng và đánh số; danh sách bên phải ghi lại đúng số đó.
3. Đã chấm: chỗ đúng xanh, bỏ sót gạch vàng, chọn nhầm đỏ và gạch ngang. Mỗi dấu hiệu có một dòng giải thích. Trên điện thoại, khung máy thu lại còn tin nhắn để nhường chỗ cho lời giải thích.

Màn thấp (điện thoại xoay ngang, máy 320 px) bỏ thanh trạng thái và ô nhập giả để dành chỗ cho tin nhắn.

### Màn thưởng và màn chen giữa

Người dùng chê bản đầu (22/12): "rất phèn, ai slop, asset đơn giản". Bản đó xếp khiên, chữ, nút dọc giữa màn trên nền tia sáng. Từ nay:

1. Mỗi màn là **một cảnh có chuyện**, dựng trong [RewardStage.vue](../../app/components/RewardStage.vue): trời, mây xa, vòng lông vẹt, vật chính trên đảo hoặc trên biển, Ớt có mặt trong cảnh, rồi mây hoặc sóng tiền cảnh. Không xếp dọc giữa màn trên tia sáng.
2. Máy tính: lời bên trái, cảnh bên phải. Điện thoại: cảnh ở trên, lời và nút nằm trên dải mây dưới.
3. Cảnh là hình vuông tự co theo phần trời mà lời để lại, nên cỡ chữ "Rất lớn" hay lời dài không đè lên hình.
4. Mỗi loại một tông: lên level là ban ngày (`rang`), nhân KN là đêm tím có sét (`chop`), chuỗi ngày là lửa trại lúc hoàng hôn (`hoang`), rương là ngọc (`kho`), chưa đạt là trời mưa (`mua`), thắng hải tặc là biển bình minh (`bien`), thua là biển đêm (`giong`). Các tông này giữ nguyên ở chế độ Tối.
5. Nhịp chung: mây trôi xuống như máy quay đi lên (0 đến 1,1 giây), vật chính rơi vào chỗ (từ 0,3 giây), văng lông vẹt và ruy băng lúc chạm, lời hiện (1 giây), nút hiện (1,5 giây).
6. Con số và danh hiệu ghép từ ảnh chữ số nổi `art/so/` và dải băng `art/thuong/bang-*`.

Màn kết quả của bài học dùng cảnh của phần đang học và một tấm phiếu có răng cưa ghi KN, độ chính xác, thời gian. Popup dùng chung [Pop.vue](../../app/components/Pop.vue): tấm giấy có cảnh ở đầu, vật và Ớt nhô khỏi mép trên; bong bóng chuỗi ngày và KN trên đầu trang có dải minh họa cùng họ. Ba bài kiểm tra (`pre-test.vue`) dùng cùng trời, đảo, tấm chữ, popup và cảnh thưởng này, nhưng luôn là ban ngày.

## 6. Chuyển động

| Lúc | Gì | Bao lâu |
|---|---|---|
| Bấm nút | lún hết đáy | 90 ms |
| Chạm đảo | đảo nhún, văng xu hoặc tim | 520 ms |
| Cuộn sang phần khác | trời đổi màu | 900 ms |
| Vào bài, ra bài | máy quay lướt xuyên mây | 1.100 ms |
| Chọn dấu hiệu | bút dạ quét vàng, đoạn chữ bay sang danh sách | 300 và 420 ms |
| Chấm | huy hiệu xoay vào chỗ, văng giấy màu khi đúng; từng dấu hiệu hiện lần lượt cách nhau 110 ms | 620 ms |
| Tiến độ | thanh chạy có đà, một vệt sáng lướt qua | 700 ms |
| Kết quả | đảo trồi lên, nhà rồi Ớt rơi xuống, cúp rơi cạnh Ớt, phiếu in từng dòng, đóng dấu | 1.800 ms |
| Lên level | khiên cũ rơi xuống bệ, văng giấy, số lật sang level mới | 1.800 ms |
| Rương | rơi, rung, bật nắp, văng xu | 1.750 ms |

Vị trí và kích thước động bằng `transform`, `translate`, `scale`, `opacity`; hai chỗ khác là vệt bút dạ (`background-size`) và thanh tiến độ (`width`). Máy bật "giảm chuyển động" thì mọi chuyển động còn 1 ms, không văng, không bay.

## 7. Cho người lớn tuổi

- Nút chính cao 56 px trở lên, mọi chỗ chạm từ 44 px, gồm cả tên người gửi trong tin nhắn.
- Không giấu thao tác sau rê chuột, vuốt hay giữ lâu.
- Màu không đứng một mình: đúng và sai luôn có dấu tích, dấu chéo và chữ.
- Trả lời sai ghi "Chưa đúng", không trách.
- Mỗi màn một nút chính, luôn ở mép dưới.
- Nút có chữ. Riêng điện thoại hẹp, nút hỏi Ớt và gọi người thân chỉ còn icon, có nhãn cho trình đọc màn hình.

## 8. Không làm

- Không lấy con cú, nhân vật, icon, âm thanh, font hay mã màu xanh lá của Duolingo.
- Không thêm hình vẽ bằng công cụ khác: thêm vào `scripts/3d/` để cùng nét, cùng hướng nắng. Không thêm bóng loáng, chuyển màu.
- Không thêm đáy cho thứ không bấm được. Không bỏ đáy của thứ bấm được.
- Không thêm màu ngoài token. Cần màu mới thì thêm token và thêm vào test.
- Không thêm thư viện UI. App chạy Vue, các bộ Bklit, Watermelon, Kokonut là React.

## 9. Nguồn đã xem

Xem trang thật bằng trình duyệt rồi chụp lại, chỉ lấy ý, không lấy hình.

| Nguồn | Lấy ý gì |
|---|---|
| Finch, Khan Academy Kids | trời, mặt trời, đồi làm nền cho nhân vật |
| Mimo, Airbnb (thanh điều hướng 3D), 3dicons.co | icon và vật nhỏ có khối |
| Dribbble: Roman Klčo (đảo bay), Oleg (núi), Annie Rudisill (giao diện có khối) | đảo bay, bố cục cảnh |
| Dribbble, tìm "level up screen", "victory screen game ui", "streak screen", "reward popup game": Phich (Level Up, khiên có cánh), Re2deer (sao và dải băng), Kris Anfalova (xong bài) | màn thưởng có cảnh, vật thưởng to, dải băng danh hiệu |
| Duolingo (trang chủ, bài blog về lộ trình), Brilliant, Headspace | nút có đáy, lộ trình, nhịp thưởng |
| 60fps (phần mở miễn phí), Elevate, Yousician, Family, Amie, !Boring | cách chuyển động và vi tương tác |
| MCP `awwwards` | tìm kiếm trang đoạt giải, không có mẫu nào dùng thẳng |
| MCP `mobbin`, `refero`, `getdesign` | vòng 1: tìm kiếm mobbin và refero đòi gói trả phí, getdesign chỉ xem phần xem trước. Vòng 2, gồm cả đợt màn thưởng: phiên làm việc này vẫn bị đòi đăng nhập nên không dùng |
| Skill `design-web`, `ux-principles`, `make-interfaces-feel-better` | cỡ chạm, thời lượng, bo góc đồng tâm |
