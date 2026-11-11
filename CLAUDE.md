# Tỉnh Táo

Game web (Nuxt 4 SPA + Nitro) dạy nhận biết lừa đảo trực tuyến. Kế hoạch hiện tại: `docs/plan.md`; cách làm: `docs/implement.md` (đọc mục 0 trước).

## Công cụ
Luôn dùng context-mode, codegraph, ponytail, headroom, context7, mcp-safari khi phù hợp. Giao việc đơn giản cho Qwen qua hermes-delegate và tự kiểm lại.

## Quy tắc
- Tận dụng giao diện có sẵn: tin nhắn Zalo trong `PhoneScene.vue`, cuộc gọi iPhone trong `CallScreen.vue`, trắc nghiệm trong `QChoice.vue`. Không viết lại.
- Chữ trên giao diện: ít nhất có thể, bỏ mọi chữ thừa. Theo skill humanizer.
- Không commit `.env`, `.data/`. Không sửa file docx báo cáo.
- Kiểm dữ liệu: `npm run check`. Chạy thử: preview tên `tinh-tao` (cổng 3000).
- Commit: `git -c user.name="Nguyễn Anh Đức" -c user.email="ducna2010.vn@gmail.com" commit`, cuối message có dòng Co-Authored-By của Claude.
