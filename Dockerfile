# CyberSafe chạy dạng máy chủ Node (Nitro preset node-server). Bản thật: máy chủ QCV, xem trien-khai/README.md.
# Build ở gốc repo: docker build -t cybersafe-app:thu .
# Máy chủ tự build bằng tệp này mỗi khi có tag v… mới (trien-khai/cap-nhat/cybersafe-capnhat).
FROM node:22-alpine AS build
WORKDIR /app
COPY . .
RUN npm ci --no-audit --no-fund
ENV NITRO_PRESET=node-server
RUN npx nuxt build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.output ./.output
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -qO- http://127.0.0.1:3000/manifest.webmanifest >/dev/null || exit 1
CMD ["node", ".output/server/index.mjs"]
