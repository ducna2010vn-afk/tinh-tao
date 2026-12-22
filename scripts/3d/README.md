# Bộ dựng tranh

Mọi hình trong `public/art/` dựng bằng mã Python chạy Blender (`bpy`), không tải tài nguyên có sẵn. Muốn sửa hình thì sửa mã rồi chạy lại, không sửa tay file ảnh.

```bash
python3.13 -m venv ~/.venv-bpy && ~/.venv-bpy/bin/pip install bpy pillow numpy   # một lần
~/.venv-bpy/bin/python scripts/3d/scenes.py house atm            # vài đảo
~/.venv-bpy/bin/python scripts/3d/icons.py icon heart            # một icon
```

| File | Dựng gì | Ra thư mục |
|---|---|---|
| `kit.py` | bảng màu, khối cơ bản, máy ảnh, cách tô phẳng | |
| `scenes.py` | 24 đảo của lộ trình, bản ngày và bản đêm (`-dem`) | `public/art/dao/` |
| `icons.py nut` | nút lộ trình theo màu phần học và dạng bài | `public/art/nut/` |
| `icons.py icon` | icon điều hướng, tim, lửa, rương, huy hiệu, cúp | `public/art/icon/` |
| `icons.py may` | mây | `public/art/may/` |
| `icons.py vat` | vật rời ở dải tên phần và cổng vào phần | `public/art/vat/` |
| `icons.py be` | mỏm đất cho Ớt đứng | `public/art/be/` |
| `icons.py san` | đảo đặt điện thoại ở màn chơi | `public/art/san/` |

- Không ghi tên hình thì dựng cả nhóm. `ART_OUT` đổi thư mục ra để xem thử trước. Cả bộ dựng lại mất khoảng 4 phút trên M5 Pro.
- Lần đầu trên máy Mac, Metal biên dịch mất khoảng một phút; sau đó mỗi hình vài giây.
- Cách tô (`render()` trong `kit.py`): lượt 1 lấy màu bệt; lượt 2 chiếu một mặt trời lên khối trắng rồi cắt ngưỡng thành sáng hoặc tối (`SUN`, `SHADE`); ban đêm nhuộm `MOON`, thêm lượt 3 cho quầng đèn (`lamp()`). Muốn cả bộ sáng hơn hay tối hơn thì chỉ sửa ba hằng số đó.
