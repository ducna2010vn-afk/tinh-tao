# Trang chủ và trang Giới thiệu cuộn kiểu phim (a26, 23/12/2026)

Nhánh `redesign/duo-landing`, gốc `aaf4e80`. Chỉ đổi giao diện: chữ, số liệu, lời gọi API và khóa lưu trên máy giữ nguyên.

## Ý tưởng

Cả trang là một ngày trên bầu trời của Ớt. Người đọc cuộn tới đâu thì mặt trời đi tới đó: sáng, trưa, chiều, đêm, rạng đông, rồi lại sáng.

| Trang chủ | Trang Giới thiệu |
|---|---|
| Làng hải đăng, bay xuyên lớp mây | Phần mở đầu và bốn thẻ chương |
| Tin nhắn mồi rơi vào điện thoại, chọn đáp án | 1. Bản án rơi thành chồng hồ sơ, đếm tới 9.800 |
| Kính lúp soi tên miền giả, tàu hải tặc hiện ra | 2. Tàu lừa đảo đi qua sáu bước, Ớt hạ rào, bước 5 và 6 chìm |
| Nhà bà nhấc mái, Ớt trả lời cuộc gọi lạ | 3. Ba tấm thẻ trách nhiệm chồng lên nhau |
| Bảy ngày, bảy đảo, rương mở | 4. Bảy lưỡi câu, dây đứt thì hiện câu "Bạn nghĩ lại" |
| Số liệu cộng đồng, nhóm thực hiện, cảnh kết | Cảnh kết dùng chung |

`/ve-cybersafe` dùng lại `Landing.vue`; khách chưa đăng nhập bị chuyển sang `/chao` như trước.

## Công cụ và lý do

- **GSAP 3.15 và ScrollTrigger**: gói mới duy nhất, chỉ tải ở hai trang này. Dùng để tua cảnh theo vị trí cuộn.
- **Ghim cảnh bằng `position: sticky`**: trình duyệt vẫn cuộn như thường, không giữ tay người dùng.
- **Không dùng Lenis**: đổi cảm giác con lăn, không giúp gì trên điện thoại.
- **Không dựa vào CSS scroll timeline**: iPhone đời cũ chưa hỗ trợ.
- Đã xem Animals in Crisis, Kind Helps, Pluck, two26.studio, duolingo.com và weltio. Mobbin và Refero cần đăng nhập nên không dùng.

## File

- `app/composables/useCuon.ts`: máy chạy cảnh. `useCuon(el, dựng, { moc })` trả `buoc` (đang ở mốc nào), `gan` (sắp tới thì mới tải nhân vật).
- `app/assets/cuon.css`: kiểu chung, đầu trang, chân trang.
- `app/components/cuon/`: mỗi cảnh một file; `Troi.vue` là bầu trời chung.
- Ảnh: `public/art/canh/`, dựng bằng `scripts/3d/canh.py` (`python scripts/3d/canh.py luat` để dựng một nhóm).
- Độ dài một cảnh: biến `--dai`. Khoảng cách giữa các trạm: biến `--b`, `SauBuoc` và `LuoiCau` đọc thẳng từ CSS; `MoiNgay` còn ghi số trong mã, đổi thì sửa cả hai chỗ.

## Cỡ màn và giảm chuyển động

- Màn đứng, màn đứng thấp (dưới 700 px), điện thoại ngang (cao tới 500 px) và ngang rất thấp (tới 340 px) có luật riêng trong từng cảnh.
- Bật giảm chuyển động thì không tải GSAP; mỗi cảnh hiện sẵn ở trạng thái cuối, đủ chữ.

## Số đo trên bản dựng thật, máy Mac

| | Trang chủ | Giới thiệu |
|---|---|---|
| Khung hình khi CPU chậm 6 lần, 390×844 | 58,8 fps | 59,3 fps |
| Tải đầu trên điện thoại | khoảng 1,5 MB | 1,3 đến 1,6 MB |

Đo ở `43c7870`, trước hai commit chỉnh màn ngang và cảnh sáu bước. Chưa đo trên điện thoại yếu thật.

## Ảnh

| | Trước | Sau |
|---|---|---|
| Trang chủ, máy tính | ![Trang chủ cũ trên máy tính](anh/landing/truoc-trang-chu-may-tinh.jpg) | ![Trang chủ mới trên máy tính](anh/landing/sau-trang-chu-may-tinh.jpg) |
| Trang chủ, điện thoại | ![Trang chủ cũ trên điện thoại](anh/landing/truoc-trang-chu-dien-thoai.jpg) | ![Trang chủ mới trên điện thoại](anh/landing/sau-trang-chu-dien-thoai.jpg) |
| Giới thiệu, máy tính | ![Giới thiệu cũ trên máy tính](anh/landing/truoc-gioi-thieu-may-tinh.jpg) | ![Giới thiệu mới trên máy tính](anh/landing/sau-gioi-thieu-may-tinh.jpg) |
| Giới thiệu, điện thoại | ![Giới thiệu cũ trên điện thoại](anh/landing/truoc-gioi-thieu-dien-thoai.jpg) | ![Giới thiệu mới trên điện thoại](anh/landing/sau-gioi-thieu-dien-thoai.jpg) |

Chế độ tối: [trang chủ](anh/landing/sau-trang-chu-toi.jpg), [giới thiệu](anh/landing/sau-gioi-thieu-toi.jpg). Giảm chuyển động: [trang chủ](anh/landing/sau-giam-chuyen-dong.jpg).

## Bản tiếng Anh

Hai câu mới, "Soi kỹ mới thấy kẻ lừa đứng sau." và "ngày liền", đã có bản dịch trong `en.tay.json` của `release/v1.2.0`.
