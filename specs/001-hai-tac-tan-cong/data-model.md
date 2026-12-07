# Data model: Hải tặc tấn công

## PirateScenario (chỉ ở máy chủ, trong `RunRec.pirate.sc`)
| Trường | Kiểu | Ràng buộc |
|---|---|---|
| `tactic` | 1..6 | nhóm thủ đoạn đã nhắm |
| `channel` | `'msg' \| 'call'` | kênh chính |
| `sender` | string ≤ 40 | tên giả, không trùng thương hiệu thật |
| `intro` | string ≤ 140 | lời dẫn, ghi vai chứ không tên riêng |
| `steps` | Step[2..4] | |
| `sign` | string ≤ 160 | dấu hiệu lừa chính (giải thích sau) |
| `safe` | string ≤ 160 | cách xử lý an toàn |

**Step**: `{ via: 'msg' \| 'call', say: string ≤ 280, choices: Choice[4] }`

**Choice**: `{ t: string ≤ 60, good: true \| false \| null, to?: số bước, fb: string ≤ 140 }`
- `good: true` kết thúc thắng, `false` kết thúc thua, `null` sang `to` (mặc định bước kế).
- Ràng buộc: mỗi bước có ≥ 1 lựa chọn `true` hoặc `null` dẫn tới bước có `true`; `to` chỉ trỏ về phía sau (không vòng lặp); bước cuối không có `null`.

Ánh xạ sang `Item` để dùng `QCall`: `{ kind: 'branch', id: 'pirate', intro, steps: [{ via, say, sender, channel, choices }] }`; bản gửi trình duyệt qua `redact` (chỉ còn `t`).

## PirateState trong lượt chơi (`RunRec.pirate`)
| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `at` | number | sau câu thứ mấy (ri) thì tấn công |
| `sc?` | PirateScenario | có sau khi sinh thành công |
| `route` | number[] | lựa chọn đã chọn |
| `at2` | number | thời điểm chọn gần nhất (chống bấm nhanh, 800 ms như cuộc gọi) |
| `won?` | boolean | kết quả cuối; có rồi thì không chọn tiếp |
| `failed?` | true | sinh lỗi/bị loại: không hiện |

Chuyển trạng thái: `scheduled` (có `at`) → `generated` (có `sc`) hoặc `failed` → `done` (có `won`). Bỏ dở: lượt chơi hết hạn, không cộng gì.

## PirateRhythm (khoá `pirate:<uid>` hoặc `pirate:g:<ip-hash>`, TTL 30 ngày)
| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `since` | number | số bài thường bắt đầu từ lần tấn công trước |
| `day` | `YYYY-MM-DD` | ngày của `n` |
| `n` | number | số lần tấn công trong ngày |

Cập nhật lúc tạo lượt bài thường: `since++`; nếu xếp hải tặc thì `since = 0`, `n++`.

## Sự kiện ghi log
`{ type: 'pirate', lesson, tactic, steps, outcome: 'win' | 'lose' | 'skip' | 'fail', rtMs }` qua `log()` có sẵn (gửi khi người chơi đồng ý), tách khỏi sự kiện quyết định bài học (`isDecision` loại vì có `type`).
