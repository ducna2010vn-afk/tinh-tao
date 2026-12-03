#!/bin/bash
# Xoá dữ liệu thử trong .data của bản chạy ở máy (không đụng tới dữ liệu trên trang thật, vốn nằm ở Redis).
#   bash scripts/xoa-du-lieu-thu.sh          xoá bài Pre/Mid/Post-test, dữ liệu thực nghiệm và khảo sát cũ, tham số BKT đã lưu
#   bash scripts/xoa-du-lieu-thu.sh --tat-ca xoá toàn bộ thư mục .data (cả nhật ký chơi, tài khoản thử)
set -euo pipefail
KV="$(cd "$(dirname "$0")/.." && pwd)/.data/kv"
[ -d "$KV" ] || { echo "Không có $KV, không có gì để xoá."; exit 0; }

if [ "${1:-}" = "--tat-ca" ]; then
  TARGETS=("$(dirname "$KV")")
else
  TARGETS=("$KV/pt" "$KV/pt-start" "$KV/pt-old" "$KV/exp" "$KV/exp-block" "$KV/exp-session" "$KV/exp-code" "$KV/survey" "$KV/bkt-params")
fi

echo "Sẽ xoá:"
for t in "${TARGETS[@]}"; do [ -e "$t" ] && echo "  $t"; done
read -r -p "Gõ y để xoá: " ok
[ "$ok" = "y" ] || { echo "Đã huỷ."; exit 0; }
for t in "${TARGETS[@]}"; do [ -e "$t" ] && rm -r -- "$t"; done
echo "Đã xoá. Khởi động lại máy chủ dev để bản đang chạy không giữ dữ liệu cũ trong bộ nhớ."
