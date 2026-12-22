# Bộ dựng tranh

Mọi hình trong `public/art/` dựng bằng mã Python chạy Blender (`bpy`), không tải tài nguyên có sẵn. Muốn sửa hình thì sửa mã rồi chạy lại, không sửa tay file ảnh.

```bash
python3.13 -m venv ~/.venv-bpy && ~/.venv-bpy/bin/pip install bpy pillow numpy shapely   # một lần
mkdir -p .cache/font && curl -Lo .cache/font/MPLUSRounded1c-Black.ttf https://github.com/google/fonts/raw/main/ofl/mplusrounded1c/MPLUSRounded1c-Black.ttf   # chữ số nổi, giấy phép OFL
~/.venv-bpy/bin/python scripts/3d/scenes.py house atm            # vài đảo
~/.venv-bpy/bin/python scripts/3d/bieutuong.py icon heart        # một icon
```

| File | Dựng gì | Ra thư mục |
|---|---|---|
| `kit.py` | bảng màu, khối cơ bản, máy ảnh, cách tô phẳng | |
| `scenes.py` | 24 đảo của lộ trình, bản ngày và bản đêm (`-dem`) | `public/art/dao/` |
| `khoi.py` | bộ khối cho icon và đồ thưởng: bảng màu ba bậc (sáng, tối, chớp kim loại), hình 2D, tấm, viền, chữ, cách vẽ `ve()` | |
| `asset.py huy bang so thuong nen giay canh vat` | khiên cấp, băng tên, chữ số, ×2, ×3, cảnh và đồ của màn thưởng, mảnh văng | `public/art/thuong/`, `so/`, `giay/` |
| `bieutuong.py icon moi` | icon màu của app | `public/art/icon/` |
| `bieutuong.py hieu` | 17 huy hiệu hồ sơ | `public/art/hieu/` |
| `bieutuong.py nut` | nút lộ trình theo màu phần học và dạng bài | `public/art/nut/` |
| `popup.py` | cảnh đầu popup (`pop-*`) | `public/art/thuong/` |
| `cong.py` | xe, trạm gác, phố, đường của trò Gác cổng | `public/art/cong/` |
| `icons.py may` | mây | `public/art/may/` |
| `icons.py vat` | vật rời ở dải tên phần và cổng vào phần | `public/art/vat/` |
| `icons.py be` | mỏm đất cho Ớt đứng | `public/art/be/` |
| `icons.py san` | đảo đặt điện thoại ở màn chơi | `public/art/san/` |

- Không ghi tên hình thì dựng cả nhóm. `ART_OUT` đổi thư mục ra để xem thử trước. Cả bộ dựng lại mất khoảng 4 phút trên M5 Pro.
- Xem cả bộ ở cỡ thật, nền sáng và tối: `python3 -m http.server` ở gốc repo rồi mở `/docs/redesign/mau/asset.html` (`?dem=1`).
- Lần đầu trên máy Mac, Metal biên dịch mất khoảng một phút; sau đó mỗi hình vài giây.
- Cách tô (`render()` trong `kit.py`): lượt 1 lấy màu bệt; lượt 2 chiếu một mặt trời lên khối trắng rồi cắt ngưỡng thành sáng hoặc tối (`SUN`, `SHADE`); ban đêm nhuộm `MOON`, thêm lượt 3 cho quầng đèn (`lamp()`). Muốn cả bộ sáng hơn hay tối hơn thì chỉ sửa ba hằng số đó.
