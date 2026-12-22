<script setup lang="ts">
defineProps<{ text: string }>()
const vet = ref(false)
let vt: ReturnType<typeof setTimeout> | undefined
onMounted(() => { vt = setTimeout(() => (vet.value = true), 1900) })
onBeforeUnmount(() => clearTimeout(vt))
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
      <div class="bh"><img class="bh-l" src="/art/thuong/tim-trai.webp" alt=""><img class="bh-r" src="/art/thuong/tim-phai.webp" alt=""></div>
    </div>
    <h2>{{ text }}</h2>
    <div class="lc-vet"><img class="cloud" src="/art/thuong/may-mua.webp" alt=""><Vet v-if="vet" mood="sad" :size="150" no-tap no-shadow /><span v-else class="vet-ph" /><img class="isle" src="/art/be/1-dem.webp" alt=""></div>
  </div>
</template>

<style scoped>
.lose-card { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.stage { position: relative; width: 190px; height: 190px; }
.stage > i { position: absolute; left: 50%; top: 46%; pointer-events: none; }
.aura { width: 330px; height: 330px; margin: -165px 0 0 -165px; border-radius: 50%; background: radial-gradient(closest-side, rgba(255, 93, 86, 0.32) 0 62%, rgba(255, 93, 86, 0.15) 62.5% 99%, transparent); opacity: 0;
  animation: aura-in 600ms ease-out 1350ms forwards, aura-out 500ms ease-in 2100ms forwards; }
@keyframes aura-in { from { opacity: 0; transform: scale(0.5); } to { opacity: 1; transform: scale(1); } }
@keyframes aura-out { to { opacity: 0; transform: scale(1.3); } }
.wave { width: 120px; height: 120px; margin: -60px 0 0 -60px; border-radius: 50%; border: 3px solid rgba(255, 200, 190, 0.9); opacity: 0; transform: scale(0.3);
  animation: wave 650ms cubic-bezier(0.2, 0.7, 0.3, 1) 2100ms forwards; }
@keyframes wave { 0% { opacity: 0.95; transform: scale(0.3); } 100% { opacity: 0; transform: scale(2.4); border-width: 1px; } }
.bit:nth-of-type(even) { background: #c4142f; }
.bit { width: 17px; height: 17px; margin: -8px 0 0 -8px; background: #ff3d55; clip-path: polygon(20% 0, 100% 34%, 46% 100%, 0 58%); opacity: 0;
  animation: bit 900ms linear calc(2100ms + var(--d)) forwards; }
@keyframes bit {
  0% { opacity: 1; transform: translate(0, 0) rotate(0) scale(var(--s)); animation-timing-function: cubic-bezier(0.2, 0.8, 0.4, 1); }
  40% { opacity: 1; transform: translate(var(--x), var(--y)) rotate(var(--r)) scale(var(--s)); animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.5); }
  100% { opacity: 0; transform: translate(calc(var(--x) * 1.3), calc(var(--y) + 120px)) rotate(calc(var(--r) * 2)) scale(var(--s)); }
}
.bh { position: relative; width: 190px; height: 190px; opacity: 0; transform-origin: 50% 90%;
  animation: bh-in 720ms linear 1350ms forwards; }
@keyframes bh-in {
  0% { opacity: 0; transform: translateY(-40px) scale(0.6); animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.5); }
  45% { opacity: 1; transform: translateY(0) scale(1.12, 0.86); animation-timing-function: cubic-bezier(0.2, 0.8, 0.4, 1); }
  70% { transform: translateY(-6px) scale(0.96, 1.06); }
  100% { opacity: 1; transform: none; }
}
.bh img { position: absolute; inset: 0; width: 100%; height: 100%; transform-origin: 50% 80%; }
.bh-l { animation: half-l 1100ms linear 2100ms forwards; }
.bh-r { animation: half-r 1100ms linear 2100ms forwards; }
@keyframes half-l {
  0% { transform: none; animation-timing-function: cubic-bezier(0.2, 0.8, 0.4, 1); }
  28% { transform: translate(-20px, -6px) rotate(-16deg); }
  50% { transform: translate(-22px, -4px) rotate(-18deg); animation-timing-function: cubic-bezier(0.55, 0, 0.9, 0.4); }
  100% { transform: translate(-60px, 420px) rotate(-50deg); opacity: 0; }
}
@keyframes half-r {
  0% { transform: none; animation-timing-function: cubic-bezier(0.2, 0.8, 0.4, 1); }
  28% { transform: translate(20px, -4px) rotate(16deg); }
  50% { transform: translate(22px, -2px) rotate(18deg); animation-timing-function: cubic-bezier(0.55, 0, 0.9, 0.4); }
  100% { transform: translate(66px, 430px) rotate(54deg); opacity: 0; }
}
.lose-card h2 { margin: 10px 0 0; color: #fff; font-size: calc(30px * var(--k));  animation: e-up 460ms var(--ease) 2450ms both; }
.vet-ph { display: block; width: 150px; height: 150px; }
.lc-vet { position: relative; width: 300px; height: 300px; }
.lc-vet :deep(.vet), .vet-ph { position: absolute !important; z-index: 1; left: 50%; bottom: 118px; translate: -50% 0; }
.isle { position: absolute; left: 0; bottom: 0; width: 100%; } .cloud { position: absolute; z-index: 2; left: 50%; top: 0; width: 170px; translate: -50% -16%; animation: hang 700ms cubic-bezier(0.2, 1.3, 0.4, 1) 2800ms both; }
@keyframes hang { from { transform: translateX(140px); opacity: 0; } }
.lc-vet { animation: e-rise 600ms var(--ease) 2550ms both; }
@keyframes e-up { from { opacity: 0; transform: translateY(14px); } }
@media (prefers-reduced-motion: reduce) {
  .bh, .bh-l, .bh-r, .aura, .wave, .bit, .cloud { animation: none; }
  .bh { opacity: 1; } .bh-l { transform: translateX(-7px) rotate(-5deg); } .bh-r { transform: translateX(7px) rotate(5deg); } .wave, .bit { display: none; }
}
</style>
