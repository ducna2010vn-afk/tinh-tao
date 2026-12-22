# Vẹt Ớt, bản 3D

Dựng lại từ đầu ngày 22/12/2026 trên nhánh `redesign/duo-mascot`, bỏ Rive.

![Mọi trạng thái, nền sáng và tối](anh/ot-trang-thai.jpg)

## Hình dáng

Ớt là vẹt đỏ macaw, tên lấy từ quả ớt. Bốn dấu để nhận ra Ớt ở mọi cỡ:

1. Mào là một quả ớt, có đài xanh.
2. Mặt trắng, hai vệt lông đỏ trên má như vẹt macaw thật.
3. Mỏ trên màu ngà, mỏ dưới cam, mép cong thành nụ cười.
4. Khăn xanh cài khiên vàng: người canh cửa cho người chơi.

Cỡ từ 60 px trở xuống dùng bản tí hon: đầu to, thân nhỏ, để còn đọc được mắt ở 34 px.

![Cỡ 34, 52 và 72 px, chụp ở màn 2x](anh/ot-co-nho.jpg)

## Vì sao chọn Blender

![Ba cách đã thử](anh/ot-ba-cach.jpg)

Bản SVG chỉ vẽ một lượt để so, chưa chau chuốt. Bản Three.js dùng đúng mô hình của Blender nên so được trực tiếp: bóng gắt hơn, tải nặng hơn. Blender Cycles cho ánh sáng mềm nhất, cùng chất liệu với cảnh đất nặn của app, còn máy người chơi chỉ phải ghép ảnh.

## Các trạng thái

| `mood` | Diễn |
|---|---|
| `idle` | thở, chớp mắt, thỉnh thoảng ngó sang bên |
| `happy` | mắt cười, nhún hai nhịp |
| `cheer` | giơ hai cánh, nhảy ba cú, rồi lâu lâu nhảy lại. Mới thêm, dùng cho cuối bài |
| `wave` | vẫy cánh phải |
| `think` | cánh chống cằm, mắt nhìn lên |
| `surprised` | nảy lên, há mỏ, cánh dang |
| `determined` | mí sụp thẳng, cánh chống hông |
| `sad` | cúi đầu, cánh rủ, thở dài |
| `sleep` | nhắm mắt, thở chậm, chữ z bay |
| `lookLeft`, `lookRight` | quay hẳn đầu, lâu lâu liếc lại người chơi |

Chạm vào Ớt thì Ớt nhảy lên cười. `no-tap` tắt chạm, `no-shadow` tắt bóng dưới chân.

## Cách chạy

`scripts/vet3d/dung.py` render từng bộ phận (đầu ở 7 góc quay và 1 góc cúi, mắt, mỏ, mào, cánh, thân, đuôi) thành một atlas. `app/utils/vetRig.ts` ghép chúng trên canvas bằng khớp lò xo, nên đổi tâm trạng giữa chừng vẫn mượt. Quay đầu thì Ớt chớp mắt đúng lúc đổi hình.

| Đo được | |
|---|---|
| Tải lần đầu | 130 KB (Ớt đến 180 px) hoặc 222 KB (to hơn) |
| Đứng yên | 30 hình/giây; 60 trong 2,5 giây sau khi đổi tâm trạng |
| Ngoài màn hình | 0 hình/giây |
| CPU chậm 6 lần (Chromium) | vẫn giữ 30 hình/giây với hơn chục Ớt trên màn |
| Giảm chuyển động, hoặc cỡ từ 60 px | ảnh tĩnh, không tải atlas |

Chưa đo trên điện thoại thật và Safari thật; WebKit của Playwright chạy đúng.

## Sửa Ớt

```bash
uv venv --python 3.13 .cache/blender && uv pip install --python .cache/blender/bin/python bpy==5.3.1 scikit-image pillow
.cache/blender/bin/python scripts/vet3d/dung.py   # khoảng 2 phút, cần GPU
node scripts/make-vet-anh.mjs                     # ảnh tĩnh, icon app, email, ảnh xem trước link
```

Hình khối ở `scripts/vet3d/model.py`, màu và đèn ở `stage.py`, tư thế và nhịp diễn ở `app/utils/vetRig.ts`. Xem đủ trạng thái ở `/xem-hoat-anh?f=vet` khi chạy dev. `test/vet.test.ts` giữ cho không tâm trạng nào thiếu mảnh ảnh.
