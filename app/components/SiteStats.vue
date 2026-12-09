<script setup lang="ts">
// Dải số liệu ở trang giới thiệu: số người chơi (tài khoản) và số máy từng ghé. Hỏi lại mỗi 30 giây khi đang xem;
// số chạy từ giá trị cũ tới giá trị mới, tăng thì nảy nhẹ. Giảm chuyển động: hiện thẳng số.
const shown = reactive({ players: 0, visitors: 0 })
const bump = reactive({ players: 0, visitors: 0 })
const ok = ref(false)
const el = ref<HTMLElement | null>(null)
let timer: ReturnType<typeof setInterval> | undefined, raf = 0, seen = false, busy = false, alive = true
const reduce = import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches

function tween(to: { players: number; visitors: number }) {
  const from = { ...shown }, t0 = performance.now(), dur = from.players || from.visitors ? 700 : 1400
  for (const k of ['players', 'visitors'] as const) if (to[k] > from[k] && (from[k] || from.players || from.visitors)) bump[k]++
  cancelAnimationFrame(raf)
  if (reduce) return Object.assign(shown, to)
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / dur), e = 1 - (1 - p) ** 3
    shown.players = Math.round(from.players + (to.players - from.players) * e)
    shown.visitors = Math.round(from.visitors + (to.visitors - from.visitors) * e)
    if (p < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
async function load() {
  if (document.hidden || !seen || busy) return
  busy = true // một yêu cầu một lúc: hai lượt trả về lệch thứ tự sẽ làm số tụt rồi tăng
  try { const v = await $fetch<{ players: number; visitors: number }>('/api/stats'); if (alive) { tween(v); ok.value = true } } catch {} finally { busy = false }
}
onMounted(() => {
  // chỉ hỏi khi dải số đang trong màn hình (lần đầu cuộn tới thì số chạy từ 0)
  const io = new IntersectionObserver(([e]) => { seen = e!.isIntersecting; if (seen) load() }, { threshold: 0.2 })
  io.observe(el.value!)
  timer = setInterval(load, 30_000)
  onBeforeUnmount(() => { alive = false; io.disconnect(); clearInterval(timer); cancelAnimationFrame(raf) })
})
const fmt = (n: number) => n.toLocaleString('vi-VN')
</script>

<template>
  <section ref="el" class="stats wrap" aria-labelledby="stats-h">
    <div class="head">
      <h2 id="stats-h">Cộng đồng CyberSafe</h2>
      <span class="live" :class="{ on: ok }"><i />Cập nhật trực tiếp</span>
    </div>
    <div class="tiles">
      <div class="tile blue">
        <span class="ic"><Icon name="user" :size="28" /></span>
        <b :key="bump.players" class="num">{{ fmt(shown.players) }}</b>
        <span class="lbl">người chơi đã tạo tài khoản</span>
      </div>
      <div class="tile gold">
        <span class="ic"><Icon name="eye" :size="28" /></span>
        <b :key="bump.visitors" class="num">{{ fmt(shown.visitors) }}</b>
        <span class="lbl">người đã ghé thăm từ trước tới nay</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.stats { padding-block: 72px 48px; }
.head { display: flex; align-items: center; justify-content: space-between; gap: 12px 20px; flex-wrap: wrap; margin-bottom: 26px; }
.head h2 { margin: 0; font-size: 42px; line-height: 1.1; color: var(--brand); letter-spacing: -0.5px; }
.live { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px; background: var(--surface); border: 2px solid var(--border); color: var(--muted); font-weight: 800; font-size: 14px; }
.live i { width: 10px; height: 10px; border-radius: 50%; background: var(--faint); }
.live.on i { background: var(--green); box-shadow: 0 0 0 0 color-mix(in srgb, var(--green) 60%, transparent); animation: ping 1.8s ease-out infinite; }
@keyframes ping { to { box-shadow: 0 0 0 10px transparent; } }
.tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.tile { --c: var(--brand); position: relative; overflow: hidden; display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto auto; column-gap: 18px; align-items: center; padding: 26px 28px; border-radius: 24px; background: color-mix(in srgb, var(--c) 9%, var(--card)); border: 2px solid color-mix(in srgb, var(--c) 45%, var(--border)); box-shadow: 0 6px 0 color-mix(in srgb, var(--c) 45%, var(--border)); }
.tile.gold { --c: var(--gold); }
/* vệt sáng chéo trang trí */
.tile::after { content: ''; position: absolute; right: -40px; top: -40px; width: 140px; height: 140px; border-radius: 50%; background: color-mix(in srgb, var(--c) 14%, transparent); pointer-events: none; }
.ic { grid-row: span 2; width: 60px; height: 60px; border-radius: 18px; display: grid; place-items: center; background: var(--c); color: #fff; box-shadow: 0 4px 0 color-mix(in srgb, var(--c) 70%, #000); }
.num { font-size: 46px; line-height: 1; font-weight: 900; color: var(--heading); font-variant-numeric: tabular-nums; letter-spacing: -1px; animation: pop 420ms var(--spring); }
.lbl { color: var(--muted); font-weight: 700; font-size: 15px; margin-top: 6px; }
@keyframes pop { 40% { transform: scale(1.12); color: var(--c); } }
@media (max-width: 760px) {
  .stats { padding-block: 40px 0; }
  .head { justify-content: center; text-align: center; }
  .tiles { grid-template-columns: 1fr; gap: 14px; }
  .tile { padding: 20px; }
  .num { font-size: 38px; }
  .head h2 { font-size: 32px; }
}
@media (prefers-reduced-motion: reduce) { .live.on i, .num { animation: none; } }
</style>
