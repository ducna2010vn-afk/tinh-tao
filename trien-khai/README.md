# Triển khai bản thật (máy chủ QCV, từ 16/12/2026)

Từ 16/12/2026, `https://cybersafe.ai4education.tech` chạy trên máy chủ QCV, không còn chạy trên Vercel và Upstash. Toàn bộ dữ liệu cũ đã chép từ Upstash sang Redis trên máy chủ (11.863 khóa, đối chiếu khớp từng khóa).

**Nguyên tắc**
- Người chơi và dữ liệu chơi (tài khoản, tiến độ, dữ liệu nghiên cứu) **chỉ nằm trên máy chủ QCV**.
- GitHub chỉ chứa mã. Máy chủ chỉ **kéo** mã về, không đẩy gì lên.
- Không đưa lên repo: `.env`, khóa API, mật khẩu, dữ liệu người chơi.

## Kiến trúc

```
Trình duyệt ──HTTPS──▶ Caddy (reverse proxy dùng chung, tự gia hạn chứng chỉ)
                         └─▶ app: Nuxt/Nitro node-server (Dockerfile ở gốc repo), 127.0.0.1:3300
                               ├─▶ srh: cổng REST giả Upstash ─▶ Redis 7.4 (AOF, lưu đĩa)
                               └─▶ Gemini API (chatbot, hải tặc)
```

- **Mã game không đổi so với bản Vercel.** App vẫn dùng driver Upstash (`server/plugins/storage.ts`, `@upstash/redis`). Container `srh` ([serverless-redis-http](https://github.com/hiett/serverless-redis-http)) dịch các lời gọi REST đó sang Redis thật. Vì vậy `KV_REST_API_URL` trỏ vào `http://srh:80`.
- Redis đặt `maxmemory 400mb` với chính sách `volatile-lru`: khi đầy chỉ đẩy ra các khóa có hạn (lượt chơi, bộ đếm giới hạn), không bao giờ đụng tài khoản hay dữ liệu nghiên cứu.
- Nhật ký container xoay vòng, tối đa 3 tệp × 10 MB.

## Các tệp trong thư mục này

| Tệp | Trên máy chủ | Việc |
|---|---|---|
| `../Dockerfile` | build ở gốc repo | Ảnh app: `npm ci`, `nuxt build` với `NITRO_PRESET=node-server`, chạy bằng user `node`. |
| `compose.yml` | `/srv/cybersafe/compose.yml` | Ba container: app, srh, redis. Biến bí mật lấy từ `/srv/cybersafe/.env` (chỉ có trên máy chủ). |
| `Caddyfile.mau` | trích từ Caddyfile của proxy | Khối site CyberSafe và trang `/trien-khai.txt`. |
| `cap-nhat/` | `/usr/local/sbin/cybersafe-capnhat` + systemd timer | Tự cập nhật khi có tag `v…` mới (xem bên dưới). |
| `sao-luu/` | `/usr/local/sbin/cybersafe-saoluu` + systemd timer | Sao lưu Redis và cấu hình bằng restic mỗi 6 giờ, giữ 30 ngày. |
| `chep-du-lieu.mjs` | `/srv/cybersafe/chep-du-lieu.mjs` | Chép và đối chiếu toàn bộ khóa giữa hai kho REST kiểu Upstash. Đã dùng một lần để chuyển dữ liệu từ Upstash. |

Các bản trong repo chỉ để tham khảo và đối chiếu. Máy chủ chạy bản của chính nó; quản trị máy chủ sửa ở đó trước, rồi chép về đây. Riêng **`Dockerfile` ở gốc repo thì máy chủ dùng thật** mỗi lần build.

## Cập nhật bản mới: gắn tag `v…`

1. Commit và push lên `main`. **Chỉ push thì game chưa đổi.**
2. Gắn tag lớn hơn tag cũ, ví dụ `v1.0.1`:
   - trên GitHub: **Releases → Create a new release → Choose a tag → Create new tag on publish → Publish release**;
   - hoặc dòng lệnh: `git tag v1.0.1 && git push origin v1.0.1`.
3. Cứ 5 phút máy chủ kiểm GitHub một lần. Khi thấy tag mới, nó:
   1. build bằng `Dockerfile` của repo;
   2. chạy thử ở cổng phụ, kiểm `/`, `/manifest.webmanifest` và `/api/session` đều trả 200;
   3. chuyển người chơi sang bản mới;
   4. kiểm lại lần nữa, không khỏe thì tự lùi về bản trước.
4. Xem kết quả: `https://cybersafe.ai4education.tech/trien-khai.txt`.

**Quy tắc tag**
- Tag phải bắt đầu bằng `v`; máy chủ luôn chọn tag lớn nhất.
- Tag nào đã lỗi thì không build lại, nên sau khi sửa phải gắn tag mới.
- Muốn quay về bản cũ: gắn một tag **mới, lớn hơn** vào commit cũ, ví dụ `git tag v1.2.1 v1.1.0 && git push origin v1.2.1`.

**Trước khi gắn tag:** chạy `npm run check`, `npm test` và `npm run build`; cả ba phải qua. Thử build ảnh giống máy chủ: `docker build -t cybersafe-app:thu .`

## Biến môi trường trên máy chủ

Các biến nằm trong `/srv/cybersafe/.env`, chỉ quản trị máy chủ sửa: `NUXT_SESSION_PASSWORD`, `NUXT_ADMIN_PASSWORD`, `NUXT_GEMINI_API_KEY`, `NUXT_MAIL_FROM`, `NUXT_RESEND_KEY` (để trống, đã tắt gửi mail), `SRH_TOKEN`, `APP_TAG` (do script cập nhật ghi). `NUXT_TRUST_PROXY=1` đặt sẵn trong `compose.yml`.

Thêm biến mới (ví dụ `NUXT_GEMINI_MODEL`): báo quản trị máy chủ thêm vào `.env` **trước** khi gắn tag cho bản mã cần biến đó.

**Chatbot báo "Ớt chưa kết nối được":** `/api/chat` trả kèm `data.reason` (model, mã lỗi, số ms) đọc được từ ngoài; nhật ký máy chủ ghi chi tiết hơn, không ghi khoá.

```sh
cd /srv/cybersafe
sudo docker compose -p cybersafe logs --since 24h app | grep '\[gemini\]'
sudo docker compose -p cybersafe exec -T app node --input-type=module - < src/trien-khai/thu-gemini.mjs
```

Lệnh cuối thử từng khoá với từng model: `400`/`403` là khoá hoặc dự án Google hỏng, `429` là hết hạn mức, `lỗi mạng` hay `TimeoutError` là container không ra được `generativelanguage.googleapis.com`.

## Những việc không còn dùng

- Vercel (project `tinh-tao`, team ducanh14) không còn nhận người chơi. Tên miền đã trỏ về máy chủ QCV.
- Upstash: giữ nguyên làm bản dự phòng tới ít nhất 15/01/2027, không còn ghi vào.
- Lệnh `vercel logs` trong các tài liệu cũ không còn tác dụng. Nhật ký app nằm trên máy chủ (`docker logs cybersafe-app-1`) và chỉ quản trị máy chủ xem được.
