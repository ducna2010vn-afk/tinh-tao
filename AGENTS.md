# CyberSafe (tinh-tao)

Game web (Nuxt 4 SPA + Nitro) dạy nhận biết lừa đảo trực tuyến; đề tài nghiên cứu KHKT có thực nghiệm Pre/Mid/Post-test. Ra khỏi repo: bản web trên máy chủ QCV (gắn tag `v…`; xem [trien-khai/README.md](trien-khai/README.md)).

## Ở đâu có gì

| Chỗ | Chứa gì |
|---|---|
| `HANDOVER.md` | trạng thái hiện tại, việc vừa làm, việc tiếp (đọc đầu tiên) |
| `.specify/memory/constitution.md` | sáu nguyên tắc bắt buộc của dự án |
| `docs/_shared/` | quy tắc nội dung câu hỏi, lệnh vận hành |
| `specs/` | tính năng làm theo spec-kit, quy trình ở [specs/CONTEXT.md](specs/CONTEXT.md) |
| `app/` | giao diện: `pages/`, `components/` (Q*.vue là dạng câu), `utils/` (chấm, thưởng, chọn câu, BKT), `data/` (kho câu hỏi) |
| `server/` | API Nitro: `api/run/*` chơi và chấm, `api/pretest/*` thực nghiệm, `api/chat.post.ts` chatbot Gemini, `utils/` |
| `scripts/` | dựng linh vật Ớt (`vet3d/`, `make-vet-anh.mjs`), kiểm dữ liệu, mô phỏng |
| `test/` | test chạy bằng `npm test` |
| `docs/mo-phong/` | kết quả mô phỏng (do `scripts/mo-phong.mjs` ghi) |
| `docs/_archive/` | kế hoạch các đợt đã xong; chỉ đọc khi cần tra nguồn gốc |
| `_tools/links.py` | kiểm mọi link và đường dẫn trong tài liệu |

## Đi đâu theo việc

| Nếu | Đọc | Dừng ở |
|---|---|---|
| bắt đầu phiên | [HANDOVER.md](HANDOVER.md) | biết việc tiếp |
| làm tính năng mới hoặc bảo trì lớn | [specs/CONTEXT.md](specs/CONTEXT.md) | điểm kiểm của bước đang làm |
| sửa lỗi nhỏ | constitution + file liên quan | `npm test` qua |
| viết hoặc sửa câu hỏi | [quy-tac-noi-dung](docs/_shared/quy-tac-noi-dung.md) | `npm run check` qua |
| chạy thử, commit, deploy | [van-hanh](docs/_shared/van-hanh.md) | `/trien-khai.txt` báo THÀNH CÔNG đúng tag |
| sửa tài liệu | file đó | `python3 -I _tools/links.py` qua |
| làm phim bài học | [01-phim](docs/san-xuat/01-phim/CONTEXT.md) | `npm run check` qua |
| viết câu Thiếu nhi | [02-thieu-nhi](docs/san-xuat/02-thieu-nhi/CONTEXT.md) | `npm run check` qua |
| dịch tiếng Anh | [03-dich](docs/san-xuat/03-dich/CONTEXT.md) | `npm run check` in 100% |
| sửa giao diện nhiều cỡ màn | [giao-dien](docs/_shared/giao-dien.md) | `node scripts/chup-man.mjs` 0 lỗi |

## Một quy tắc

Không báo xong khi chưa qua điểm kiểm; trả lời người dùng ngắn, tiếng Việt, theo skill humanizer.
