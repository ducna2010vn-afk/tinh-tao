# specs - quy trình làm tính năng bằng spec-kit

Mỗi tính năng là một thư mục `NNN-ten-ngan/`, đi qua các bước dưới đây theo thứ tự. Thư mục đang làm ghi trong `../.specify/feature.json`. Mỗi bước do một lệnh `/speckit-*` thực hiện (hướng dẫn chi tiết trong `../.claude/skills/speckit-*/SKILL.md`).

## Inputs
- Reference (mọi bước): `../.specify/memory/constitution.md`, `../docs/_shared/quy-tac-noi-dung.md`
- Working: các file đã có trong thư mục tính năng

Do NOT load: các tính năng khác trong `specs/`, `../docs/_archive/` (trừ khi spec trỏ tới).

## Process

| Bước | Lệnh | Tạo ra | Kiểm |
|---|---|---|---|
| 1 | `/speckit-specify` | `spec.md`, `checklists/requirements.md` | checklist đạt hết; người dùng duyệt |
| 2 | `/speckit-clarify` (nếu còn mơ hồ) | sửa `spec.md` | không còn `[NEEDS CLARIFICATION]` |
| 3 | `/speckit-plan` | `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md` | mục Constitution Check không vi phạm chưa giải thích; người dùng duyệt |
| 4 | `/speckit-tasks` | `tasks.md` | mỗi task có đường dẫn file và thứ tự phụ thuộc |
| 5 | `/speckit-analyze` (tuỳ chọn) | báo cáo | không lỗi CRITICAL |
| 6 | `/speckit-implement` | mã nguồn + đánh dấu `[x]` trong `tasks.md` | lệnh kiểm trong [van-hanh](../docs/_shared/van-hanh.md) đều qua |
| 7 | `/speckit-converge` | thêm task còn thiếu | báo `Converged`; nếu chưa thì quay lại bước 6 |

## Outputs
- Thư mục tính năng đủ file trên; `../HANDOVER.md` trỏ tới `specs/<tính năng>/tasks.md`.

## Check
Người dùng xem kết quả mỗi bước trước khi sang bước sau. Trạng thái đọc từ đĩa: file nào đã có, task nào `[x]`.
