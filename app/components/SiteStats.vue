<script setup lang="ts">
const shown = reactive({ players: 0, visitors: 0 })
const bump = reactive({ players: 0, visitors: 0 })
const ok = ref(false)
const el = ref<HTMLElement | null>(null)
let raf = 0, seen = false, busy = false, alive = true
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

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
  if (document.hidden || !seen || busy || ok.value) return
  busy = true
  try { const v = await $fetch<{ players: number; visitors: number }>('/api/stats'); if (alive) { tween(v); ok.value = true } } catch {} finally { busy = false }
}
onMounted(() => {
  const io = new IntersectionObserver(([e]) => { seen = e!.isIntersecting; if (seen) load() }, { threshold: 0.2 })
  io.observe(el.value!)
  onBeforeUnmount(() => { alive = false; io.disconnect(); cancelAnimationFrame(raf) })
})
const fmt = (n: number) => n.toLocaleString('vi-VN')
</script>

<template>
  <section ref="el" class="stats" aria-labelledby="stats-h">
    <div class="head">
      <h2 id="stats-h">Cộng đồng CyberSafe</h2>
      <span class="live" :class="{ on: ok }"><i />Cập nhật trực tiếp</span>
    </div>
    <div class="tiles">
      <div class="tile noi">
        <img src="/art/icon/nguoichoi.webp" alt="" width="192" height="192" loading="lazy">
        <b :key="bump.players" class="num">{{ fmt(shown.players) }}</b>
        <span class="lbl">người chơi đã tạo tài khoản</span>
      </div>
      <div class="tile noi">
        <img src="/art/icon/mat.webp" alt="" width="192" height="192" loading="lazy">
        <b :key="bump.visitors" class="num">{{ fmt(shown.visitors) }}</b>
        <span class="lbl">lượt truy cập từ trước tới nay</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.head { display: flex; align-items: center; justify-content: space-between; gap: 12px 20px; flex-wrap: wrap; margin-bottom: 30px; }
.phim .head h2 { margin: 0; }
.live { display: inline-flex; align-items: center; gap: 10px; color: var(--chu); font-weight: 800; font-size: calc(18px * var(--k)); }
.live i { width: 14px; height: 14px; border-radius: 50%; background: var(--faint); }
.live.on i { background: var(--green); animation: nhay 1.8s ease-in-out infinite; }
@keyframes nhay { 50% { transform: scale(1.35); } }
.tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
.tile { display: grid; grid-template-columns: auto 1fr; column-gap: 22px; align-items: end; padding: 30px 32px; border-radius: 32px; }
.tile img { grid-row: span 2; width: clamp(84px, 9vw, 128px); height: auto; align-self: center; }
.num { font-size: clamp(48px, 5.6vw, 80px); line-height: 1; font-weight: 900; color: var(--heading); font-variant-numeric: tabular-nums; letter-spacing: -0.03em; animation: pop 420ms var(--spring); }
.lbl { align-self: start; color: var(--muted); font-weight: 700; font-size: calc(18px * var(--k)); line-height: 1.35; margin-top: 8px; }
@keyframes pop { 40% { transform: scale(1.08); } }
@media (max-width: 860px) {
  .head { justify-content: center; text-align: center; }
  .tiles { grid-template-columns: 1fr; gap: 14px; }
  .tile { padding: 22px; column-gap: 16px; }
}
</style>
