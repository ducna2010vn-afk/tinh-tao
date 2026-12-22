# Nhân vật: Ớt, hải tặc và người trong phim

Dựng lại từ đầu ngày 22/12/2026 trên nhánh `redesign/duo-mascot`. Ứng dụng không còn Rive.

![Mọi nhân vật, nền sáng và tối](anh/nhan-vat.jpg)

## Kiểu vẽ: phẳng, 2D

Người dùng xem bản 3D xong muốn nhân vật ra chất 2D hơn, nên giữ nguyên hình và tư thế, đổi cách tô:

- Mỗi mảng một màu đặc, không bóng loáng, không chuyển màu, không viền sáng.
- Tối đa một mảng tối mép sắc ở phía khuất nắng. Mảng nào phẳng vẫn rõ hình thì bỏ hẳn.
- Bóng dưới chân là một hình bầu dục phẳng.
- Đổi hình (quay đầu, chớp mắt, đổi miệng) là đổi ngay, không hoà mờ, như phim vẽ tay.
- Chấm sáng trắng trong mắt vẫn giữ: bỏ đi thì mắt đờ.

![Trước và sau, cỡ lớn và cỡ 34 đến 72 px](anh/ot-phang-truoc-sau.jpg)

Vẫn dựng khối trong Blender rồi mới tô phẳng, vì như vậy mọi góc quay đầu đều đúng hình và sửa một chỗ là đổi cả bộ.

## Ớt

Vẹt đỏ macaw, tên lấy từ quả ớt. Bốn dấu để nhận ra Ớt ở mọi cỡ:

1. Mào là một quả ớt, có đài xanh.
2. Mặt trắng, hai vệt lông đỏ trên má như vẹt macaw thật.
3. Mỏ vàng, mép cong thành nụ cười.
4. Khăn xanh cài khiên vàng: người canh cửa cho người chơi.

Cỡ từ 60 px trở xuống dùng bản tí hon: đầu to, thân nhỏ, để còn đọc được mắt ở 34 px.

| `mood` | Diễn |
|---|---|
| `idle` | thở, chớp mắt, thỉnh thoảng ngó sang bên |
| `happy` | mắt cười, nhún hai nhịp |
| `cheer` | giơ hai cánh, nhảy ba cú, rồi lâu lâu nhảy lại; dùng cho cuối bài |
| `wave` | vẫy cánh phải |
| `think` | cánh chống cằm, mắt nhìn lên |
| `surprised` | nảy lên, há mỏ, cánh dang |
| `determined` | mí sụp thẳng, cánh chống hông |
| `sad` | cúi đầu, cánh rủ, thở dài |
| `sleep` | nhắm mắt, thở chậm, chữ z bay |
| `lookLeft`, `lookRight` | quay hẳn đầu, lâu lâu liếc lại người chơi |

Chạm vào Ớt thì Ớt nhảy lên cười. `no-tap` tắt chạm, `no-shadow` tắt bóng dưới chân.

## Người trong phim

`<FilmActor who pose talk paused>`. Sáu người, cùng khung xương, khác vóc, tóc, áo:

| `who` | Ai | Dấu riêng |
|---|---|---|
| `be` | Bé | tóc nâu dựng, áo cam sọc |
| `teen` | Lan | tóc đuôi ngựa, áo xanh ngọc |
| `teen-nam` | Minh, Hùng | tóc rối, áo hoodie vàng |
| `nguoi-lon` | Anh Tuấn | tóc xoăn ngắn, áo polo xanh |
| `nguoi-lon-nu` | Chị Mai | tóc ngang vai, áo hồng |
| `ba` | Bà Hoa | búi tóc bạc cài trâm, kính tròn, áo len đỏ |

`pose`: `idle`, `phone`, `surprised`, `worried`, `think`, `relieved`, `no`, `point`. `talk` cử động miệng.

![Sáu người, tám tư thế, nền sáng và tối](anh/nguoi-tu-the.jpg)

## Hải tặc

`<PirateShip mood>`: anh em họ xấu tính của Ớt, cùng khung xương, lông xanh lá, mũ ba góc, bịt mắt, móc sắt. `mood` 0 đến 4: tới nơi, chờ trả lời, đắc ý, thua, thắng. `hit()` cho tàu trúng đạn.

![Năm trạng thái của hải tặc](anh/hai-tac-tu-the.jpg)

## Cách chạy

Blender render từng bộ phận thành một atlas WebP cho mỗi nhân vật. Mã trong `app/utils/` ghép chúng trên canvas bằng khớp lò xo, nên đổi tâm trạng giữa chừng vẫn mượt.

| Phần | Ớt | Người | Hải tặc |
|---|---|---|---|
| Hình khối | `model.py` | `nguoi.py` | `hai_tac.py` |
| Render | `dung.py` | `dung_nguoi.py` | `dung_hai_tac.py` |
| Tư thế, nhịp diễn | `vetRig.ts` | `nguoiRig.ts` | `haiTacRig.ts` |
| Tải một lần | 71 KB (đến 180 px) hoặc 228 KB | 236 đến 291 KB mỗi người | 317 KB |

Dùng chung: màu và mảng tối ở `stage.py`, gom atlas ở `lop.py`, lò xo và chớp mắt ở `app/utils/rig.ts`, vòng vẽ ở `app/composables/useRigLoop.ts`.

Vòng vẽ chạy 60 hình/giây trong 2,5 giây sau khi đổi tư thế, 30 khi đứng yên, 0 khi ra ngoài màn hình. Giảm chuyển động thì chỉ vẽ một hình tĩnh. Đã đo trên Chromium và WebKit của Playwright; chưa thử điện thoại thật và Safari thật.

## Sửa nhân vật

```bash
uv venv --python 3.13 .cache/blender && uv pip install --python .cache/blender/bin/python bpy==5.3.1 scikit-image pillow
.cache/blender/bin/python scripts/vet3d/dung.py                # Ớt, khoảng 30 giây, cần GPU
.cache/blender/bin/python scripts/vet3d/dung_nguoi.py be ba    # người, khoảng 1 phút mỗi người
.cache/blender/bin/python scripts/vet3d/dung_hai_tac.py        # hải tặc và tàu
node scripts/make-vet-anh.mjs                                  # sửa Ớt xong thì xuất lại ảnh tĩnh, icon app, email
```

Xem khi chạy dev: `/xem-hoat-anh?f=vet`, `?f=nguoi`, `?f=nguoi/<who>`, `?f=hai-tac`. `test/vet.test.ts` và `test/nhan-vat.test.ts` giữ cho không tư thế nào thiếu mảnh ảnh.
