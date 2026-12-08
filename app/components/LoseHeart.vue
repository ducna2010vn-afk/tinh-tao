<script setup lang="ts">
// Khoảnh khắc thua (nằm trong ScreenBreak): trái tim hiện giữa đống kính → nứt → vỡ đôi rơi xuống; chữ và vẹt buồn trồi lên sau.
// Mốc thời gian khớp ScreenBreak (kính vỡ ở 1180ms), màn kết quả hiện ở 3000ms.
defineProps<{ text: string }>()
</script>

<template>
  <div class="lose-card">
    <svg class="bh" viewBox="0 0 120 110" aria-hidden="true">
      <defs><linearGradient id="bh-g" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#ff8f7d" /><stop offset="0.55" stop-color="#ef4b3c" /><stop offset="1" stop-color="#b7261c" /></linearGradient></defs>
      <path class="bh-whole" d="M60 104C20 76 4 54 4 32 4 14 18 2 34 2c12 0 21 7 26 16 5-9 14-16 26-16 16 0 30 12 30 30 0 22-16 44-56 72z" fill="url(#bh-g)" />
      <g class="bh-l"><path d="M60 18C55 9 46 2 34 2 18 2 4 14 4 32c0 22 16 44 56 72l4-20-10-16 12-16-14-16z" fill="url(#bh-g)" /><path d="M20 26c2-7 8-11 14-11" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="5" stroke-linecap="round" /></g>
      <g class="bh-r"><path d="M60 18c5-9 14-16 26-16 16 0 30 12 30 30 0 22-16 44-56 72l4-20-10-16 12-16-14-16z" fill="url(#bh-g)" /></g>
      <path class="bh-crack" d="M60 18 52 36l14 16-12 16 10 16-4 20" fill="none" stroke="#5c0d08" stroke-width="3" stroke-linejoin="round" pathLength="1" />
    </svg>
    <h2>{{ text }}</h2>
    <div class="lc-vet"><Vet mood="sad" :size="124" no-tap /></div>
  </div>
</template>

<style scoped>
/* Màn thua: tim hiện giữa đống kính → nứt → vỡ đôi rơi xuống; chữ và vẹt buồn trồi lên sau. Mốc thời gian khớp ScreenBreak (vỡ ở 1180ms). */
.lose-card { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.bh { width: 132px; height: 121px; overflow: visible; filter: drop-shadow(0 10px 24px rgba(239, 75, 60, 0.45)); animation: bh-in 520ms cubic-bezier(0.34, 1.56, 0.64, 1) 1350ms both; }
@keyframes bh-in { from { opacity: 0; transform: scale(0.3); } }
.bh-crack { stroke-dasharray: 1; stroke-dashoffset: 1; animation: bh-crack 260ms ease-in 1820ms forwards, bh-fade 200ms ease-out 2120ms forwards; }
@keyframes bh-crack { to { stroke-dashoffset: 0; } }
@keyframes bh-fade { to { opacity: 0; } }
.bh-whole { animation: bh-fade 1ms linear 2100ms forwards; } /* tim liền (che đường nối hai nửa) cho tới lúc tách */
.bh-l, .bh-r { transform-box: fill-box; transform-origin: 50% 100%; }
.bh-l { animation: bh-l 700ms cubic-bezier(0.3, 0, 0.6, 1) 2100ms both; }
.bh-r { animation: bh-r 700ms cubic-bezier(0.3, 0, 0.6, 1) 2100ms both; }
@keyframes bh-l { to { transform: translate(-14px, 14px) rotate(-18deg); } }
@keyframes bh-r { to { transform: translate(14px, 18px) rotate(16deg); } }
.lose-card h2 { margin: 6px 0 0; color: #fff; font-size: calc(30px * var(--k)); text-shadow: 0 3px 0 rgba(0, 0, 0, 0.35); animation: e-up 420ms cubic-bezier(0.22, 1, 0.36, 1) 2050ms both; }
.lc-vet { animation: e-rise 560ms cubic-bezier(0.22, 1, 0.36, 1) 2250ms both; }
@media (prefers-reduced-motion: reduce) { .bh-l, .bh-r, .bh-crack, .bh-whole { animation: none; } .bh-crack { stroke-dashoffset: 0; } } /* tim nguyên có vết nứt, không chuyển động */
@keyframes e-up { from { opacity: 0; transform: translateY(12px); } }
@keyframes e-rise { from { opacity: 0; transform: translateY(36px) scale(0.96); } }
</style>
