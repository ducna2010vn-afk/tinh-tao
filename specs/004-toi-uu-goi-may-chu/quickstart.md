# Quickstart: đo lại

```bash
NITRO_PRESET=node-server npx nuxi build
node scripts/bench/mock-upstash.mjs 8079 5 &          # kho giả, độ trễ 5 ms
PORT=3100 KV_REST_API_URL=http://127.0.0.1:8079 KV_REST_API_TOKEN=x \
  NUXT_SESSION_PASSWORD=$(openssl rand -hex 32) NUXT_TRUST_PROXY=1 node .output/server/index.mjs &
ulimit -n 65536
bash scripts/bench/run.sh u500 N=500 RAMP=60 LESSONS=3    # kết quả: scripts/bench/out/r-u500.json(.txt)
```

Đọc: `cmdsPerLesson`, `bytesPerLesson`, `callsPerLesson`, `errorRate`, p95 từng API. Không chạy vào production (đốt hạn mức thật).

Mục tiêu so với số gốc (500 người, 3 bài): lệnh kho/bài ≤ 15 (gốc ~82), 0 lệnh SCAN trên đường chơi, xếp hạng p95 < 1 s ở 2000 người, lần gọi/bài giảm ≥ 10% (gốc 12,7).
