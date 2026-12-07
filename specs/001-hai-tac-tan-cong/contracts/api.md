# Contracts: API hải tặc

Mọi lỗi theo cách các API `run/*` đang làm (`createError` có `message` tiếng Việt). Trình duyệt coi mọi lỗi của `/api/run/pirate` là "bỏ lượt", không báo người chơi.

## `POST /api/run` (sửa)
Thêm vào phản hồi: `pirate?: number` — vị trí `ri` mà sau khi chấm xong câu đó thì hải tặc tấn công. Không có trường này nghĩa là lượt này không có hải tặc.

## `POST /api/run/pirate` (mới) — sinh tình huống
Body: `{ id: string, tactic?: number }`
- 409 nếu lượt không có hải tặc, đã sinh rồi (trả lại bản cũ thay vì sinh lại khi `sc` có sẵn), hoặc câu `at` chưa được chấm.
- 403 nếu tài khoản đang thực nghiệm hoặc không phải lượt của mình.
- 429 khi vượt hạn mức; 204 khi sinh lỗi/bị loại/quá 6 giây.
- 200: `{ item: Item }` — tình huống đã giấu đáp án (`kind: 'branch'`, `id: 'pirate'`, lựa chọn chỉ có `t`).

## `POST /api/run/pirate-step` (mới) — chấm một lựa chọn
Body: `{ id: string, step: number, choice: number, k: number }` (`k`: số lựa chọn đã gửi, để gửi lại trả đúng kết quả cũ như `/api/run/step`).
- 409 nếu chưa sinh, đã kết thúc, bước không khớp. 429 nếu chọn nhanh dưới 800 ms (trình duyệt tự chờ, như các API khác).
- 200: `{ choice: { t, good, fb, to? }, final?: { won: boolean, sign: string, safe: string } }`.

## `POST /api/run/end` (sửa)
Không đổi body. Khi `run.pirate.won` thì `result.parts` có thêm `{ label: 'Hạ hải tặc', xp: 30 × mult }`.

## Rive `public/pirate.riv`
- Artboard `Pirate` (tàu + vẹt + sóng), state machine `Pirate`.
- Input số `mood`: 0 lướt vào, 1 chờ, 2 đắc ý (khi người chơi chọn trung tính), 3 tức tối (người chơi thắng), 4 khoái chí (người chơi thua).
- Input trigger `hit`: rung tàu khi người chơi chọn đúng một bước.
- Hoạt ảnh lặp trong mọi trạng thái: nhấp nhô, buồm, cờ, sóng.
