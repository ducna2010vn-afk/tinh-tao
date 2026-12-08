<script setup lang="ts">
// Khoảnh khắc thua (nằm trong ScreenBreak, mốc khớp kính vỡ ở 1180ms, màn kết quả hiện ở 3000ms):
// tim rơi vào (nén giãn) trên quầng sáng → vết nứt chạy và loé sáng → vỡ: vòng sóng lan ra, vụn tim bắn tung,
// hai nửa tách rồi rơi theo trọng lực → chữ và vẹt buồn trồi lên. Chỉ transform/opacity: mượt cả trên máy yếu.
defineProps<{ text: string }>()
// Vẹt chỉ hiện ở 2,55 giây: dựng Rive (tải wasm, khởi tạo) sau khi kính vỡ xong để không khựng lúc nứt
const vet = ref(false)
let vt: ReturnType<typeof setTimeout> | undefined
onMounted(() => { vt = setTimeout(() => (vet.value = true), 1900) })
onBeforeUnmount(() => clearTimeout(vt))
// vụn tim: hướng bắn đều quanh vết nứt, lệch ngẫu nhiên một chút
const bits = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2 + (Math.random() - 0.5) * 0.5, v = 46 + Math.random() * 38
  return { x: Math.cos(a) * v, y: Math.sin(a) * v - 10, r: Math.round(Math.random() * 360), s: 0.6 + Math.random() * 0.7, d: Math.round(Math.random() * 80) }
})
</script>

<template>
  <div class="lose-card">
    <div class="stage" aria-hidden="true">
      <i class="aura" />
      <i class="wave" />
      <i v-for="(b, k) in bits" :key="k" class="bit" :style="{ '--x': `${b.x}px`, '--y': `${b.y}px`, '--r': `${b.r}deg`, '--s': b.s, '--d': `${b.d}ms` }" />
      <svg class="bh" viewBox="0 0 120 110">
        <defs>
          <linearGradient id="bh-g" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#ff9a86" /><stop offset="0.5" stop-color="#ef4b3c" /><stop offset="1" stop-color="#b3221a" /></linearGradient>
        </defs>
        <g class="bh-l">
          <path d="M60 18C55 9 46 2 34 2 18 2 4 14 4 32c0 22 16 44 56 72l4-20-10-16 12-16-14-16z" fill="url(#bh-g)" />
          <path d="M20 26c2-7 8-11 14-11" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round" />
        </g>
        <g class="bh-r"><path d="M60 18c5-9 14-16 26-16 16 0 30 12 30 30 0 22-16 44-56 72l4-20-10-16 12-16-14-16z" fill="url(#bh-g)" /></g>
        <!-- tim liền che đường nối hai nửa cho tới lúc tách -->
        <g class="bh-whole">
          <path d="M60 104C20 76 4 54 4 32 4 14 18 2 34 2c12 0 21 7 26 16 5-9 14-16 26-16 16 0 30 12 30 30 0 22-16 44-56 72z" fill="url(#bh-g)" />
          <path d="M20 26c2-7 8-11 14-11" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round" />
        </g>
        <path class="bh-glint" d="M60 18 52 36l14 16-12 16 10 16-4 20" fill="none" stroke="#fff6d6" stroke-width="7" stroke-linejoin="round" pathLength="1" />
        <path class="bh-crack" d="M60 18 52 36l14 16-12 16 10 16-4 20" fill="none" stroke="#4a0a06" stroke-width="3" stroke-linejoin="round" pathLength="1" />
      </svg>
    </div>
    <h2>{{ text }}</h2>
    <div class="lc-vet"><Vet v-if="vet" mood="sad" :size="124" no-tap /><span v-else class="vet-ph" /></div>
  </div>
</template>

<style scoped>
.lose-card { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.stage { position: relative; width: 132px; height: 121px; }
.stage > i { position: absolute; left: 50%; top: 46%; pointer-events: none; }
/* quầng đỏ sau tim: hiện cùng tim, thở nhẹ, tắt khi tim vỡ */
.aura { width: 230px; height: 230px; margin: -115px 0 0 -115px; border-radius: 50%; background: radial-gradient(circle, rgba(255, 90, 70, 0.45), rgba(255, 90, 70, 0) 65%); opacity: 0;
  animation: aura-in 600ms ease-out 1350ms forwards, aura-out 500ms ease-in 2100ms forwards; }
@keyframes aura-in { from { opacity: 0; transform: scale(0.5); } to { opacity: 1; transform: scale(1); } }
@keyframes aura-out { to { opacity: 0; transform: scale(1.3); } }
/* vòng sóng lúc vỡ */
.wave { width: 120px; height: 120px; margin: -60px 0 0 -60px; border-radius: 50%; border: 3px solid rgba(255, 200, 190, 0.9); opacity: 0; transform: scale(0.3);
  animation: wave 650ms cubic-bezier(0.2, 0.7, 0.3, 1) 2100ms forwards; }
@keyframes wave { 0% { opacity: 0.95; transform: scale(0.3); } 100% { opacity: 0; transform: scale(2.4); border-width: 1px; } }
/* vụn tim: bắn ra (chậm dần) rồi rơi */
.bit { width: 11px; height: 11px; margin: -5.5px 0 0 -5.5px; border-radius: 3px; background: linear-gradient(135deg, #ffb3a3, #e23b30); box-shadow: 0 0 8px rgba(255, 120, 100, 0.55); opacity: 0;
  animation: bit 900ms linear calc(2100ms + var(--d)) forwards; }
@keyframes bit {
  0% { opacity: 1; transform: translate(0, 0) rotate(0) scale(var(--s)); animation-timing-function: cubic-bezier(0.2, 0.8, 0.4, 1); }
  40% { opacity: 1; transform: translate(var(--x), var(--y)) rotate(var(--r)) scale(var(--s)); animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.5); }
  100% { opacity: 0; transform: translate(calc(var(--x) * 1.3), calc(var(--y) + 120px)) rotate(calc(var(--r) * 2)) scale(var(--s)); }
}
/* tim rơi vào, nén giãn rồi đứng yên */
.bh { position: relative; width: 132px; height: 121px; overflow: visible; filter: drop-shadow(0 12px 22px rgba(239, 75, 60, 0.5)); opacity: 0; transform-origin: 50% 90%;
  animation: bh-in 720ms linear 1350ms forwards; }
@keyframes bh-in {
  0% { opacity: 0; transform: translateY(-40px) scale(0.6); animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.5); }
  45% { opacity: 1; transform: translateY(0) scale(1.12, 0.86); animation-timing-function: cubic-bezier(0.2, 0.8, 0.4, 1); }
  70% { transform: translateY(-6px) scale(0.96, 1.06); }
  100% { opacity: 1; transform: none; }
}
/* vết nứt chạy từ đỉnh xuống, có lằn sáng chạy trước */
.bh-crack, .bh-glint { stroke-dasharray: 1; stroke-dashoffset: 1; }
.bh-glint { filter: blur(1.5px); opacity: 0; animation: crack 280ms ease-in 1800ms forwards, glint 420ms ease-out 1800ms forwards; }
.bh-crack { animation: crack 280ms ease-in 1820ms forwards, fade 160ms ease-out 2100ms forwards; }
@keyframes crack { to { stroke-dashoffset: 0; } }
@keyframes glint { 0% { opacity: 0; } 30% { opacity: 1; } 100% { opacity: 0; } }
@keyframes fade { to { opacity: 0; } }
.bh-whole { animation: fade 1ms linear 2100ms forwards; }
/* hai nửa: tách ra (chậm dần) rồi rơi theo trọng lực, mờ dần */
.bh-l, .bh-r { transform-box: fill-box; transform-origin: 50% 100%; }
.bh-l { animation: half-l 1100ms linear 2100ms forwards; }
.bh-r { animation: half-r 1100ms linear 2100ms forwards; }
@keyframes half-l {
  0% { transform: none; animation-timing-function: cubic-bezier(0.2, 0.8, 0.4, 1); }
  28% { transform: translate(-20px, -6px) rotate(-16deg); }
  50% { transform: translate(-22px, -4px) rotate(-18deg); animation-timing-function: cubic-bezier(0.55, 0, 0.9, 0.4); }
  100% { transform: translate(-40px, 260px) rotate(-50deg); opacity: 0; }
}
@keyframes half-r {
  0% { transform: none; animation-timing-function: cubic-bezier(0.2, 0.8, 0.4, 1); }
  28% { transform: translate(20px, -4px) rotate(16deg); }
  50% { transform: translate(22px, -2px) rotate(18deg); animation-timing-function: cubic-bezier(0.55, 0, 0.9, 0.4); }
  100% { transform: translate(44px, 270px) rotate(54deg); opacity: 0; }
}
.lose-card h2 { margin: 10px 0 0; color: #fff; font-size: calc(30px * var(--k)); text-shadow: 0 3px 0 rgba(0, 0, 0, 0.35), 0 0 24px rgba(255, 110, 90, 0.35); animation: e-up 460ms cubic-bezier(0.22, 1, 0.36, 1) 2450ms both; }
.vet-ph { display: block; width: 124px; height: 124px; }
.lc-vet { animation: e-rise 600ms cubic-bezier(0.22, 1, 0.36, 1) 2550ms both; }
@keyframes e-up { from { opacity: 0; transform: translateY(14px); } }
@keyframes e-rise { from { opacity: 0; transform: translateY(36px) scale(0.96); } }
/* giảm chuyển động: tim nguyên có vết nứt, không bay vụn */
@media (prefers-reduced-motion: reduce) {
  .bh, .bh-l, .bh-r, .bh-crack, .bh-glint, .bh-whole, .aura, .wave, .bit { animation: none; }
  .bh { opacity: 1; } .bh-crack { stroke-dashoffset: 0; } .wave, .bit, .bh-glint { display: none; }
}
</style>
