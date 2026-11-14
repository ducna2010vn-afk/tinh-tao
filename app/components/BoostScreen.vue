<script setup lang="ts">
// Màn thưởng "×2 KN trong 10 phút": tia sáng xoay, huy hiệu ×2 rơi xuống và loé sáng, tia lửa bung ra, vẹt reo, rồi chữ và nút.
const emit = defineEmits<{ done: [] }>()
const { play } = useSound()
const SPARKS = Array.from({ length: 14 }, (_, i) => ({ a: (360 / 14) * i + (i % 2) * 9, d: 90 + (i % 3) * 34, s: 6 + (i % 4) * 2 }))
const mood = ref<'idle' | 'happy'>('idle')
onMounted(() => {
  setTimeout(() => play('combo'), 380)
  setTimeout(() => { play('done'); mood.value = 'happy' }, 820)
})
</script>

<template>
  <div class="boost" role="dialog" aria-label="Nhân đôi KN trong 10 phút">
    <div class="rays" aria-hidden="true" />
    <div class="glow" aria-hidden="true" />
    <div class="center">
      <div class="badge-wrap">
        <span v-for="(p, i) in SPARKS" :key="i" class="spark" :style="{ '--a': `${p.a}deg`, '--d': `${p.d}px`, '--s': `${p.s}px`, '--i': i }" aria-hidden="true" />
        <div class="badge">
          <Icon name="bolt" :size="44" class="bolt" />
          <b>×2</b>
          <i class="shine" aria-hidden="true" />
        </div>
      </div>
      <div class="vet-row"><Vet :size="110" :mood="mood" /></div>
      <h1>Nhân đôi KN!</h1>
      <p>Bài làm xuất sắc, lại thêm chút may mắn. KN từ bài học và thử thách trong <b>10 phút</b> tới được nhân đôi.</p>
      <div class="timer"><Icon name="clock" :size="18" /> 10:00</div>
    </div>
    <button class="btn gold shine-btn" @click="emit('done')">Tuyệt vời!</button>
  </div>
</template>

<style scoped>
.boost { --e: cubic-bezier(0.22, 1, 0.36, 1); position: fixed; inset: 0; z-index: 35; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: max(40px, env(safe-area-inset-top)) 18px max(24px, env(safe-area-inset-bottom)); overflow: hidden; color: #fff; text-align: center;
  background: radial-gradient(120% 80% at 50% 30%, color-mix(in srgb, var(--brand) 88%, #fff), color-mix(in srgb, var(--brand) 55%, #000) 70%); animation: bg 420ms var(--e) both; }
@keyframes bg { from { opacity: 0; } }
/* tia sáng xoay chậm sau huy hiệu */
.rays { position: absolute; left: 50%; top: 30%; width: 160vmax; height: 160vmax; translate: -50% -50%; background: repeating-conic-gradient(from 0deg, rgba(255, 255, 255, 0.09) 0deg 9deg, transparent 9deg 22.5deg); mask: radial-gradient(closest-side, #000 20%, transparent 70%); animation: rays-in 900ms var(--e) 120ms both, spin 26s linear infinite; }
@keyframes rays-in { from { opacity: 0; scale: 0.6; } }
@keyframes spin { to { rotate: 360deg; } }
.glow { position: absolute; left: 50%; top: 30%; width: 320px; height: 320px; translate: -50% -50%; border-radius: 50%; background: radial-gradient(closest-side, rgba(255, 214, 92, 0.55), transparent); animation: pulse 2.4s ease-in-out 900ms infinite, rays-in 700ms var(--e) 300ms both; }
@keyframes pulse { 50% { scale: 1.12; opacity: 0.75; } }
.center { position: relative; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; max-width: 380px; }
.badge-wrap { position: relative; width: 150px; height: 150px; display: grid; place-items: center; }
/* huy hiệu rơi xuống, xoay về thẳng, nảy nhẹ khi chạm đất */
.badge { position: relative; width: 136px; height: 136px; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden;
  background: radial-gradient(circle at 32% 28%, #fff3b0, #ffc83d 45%, #f59e0b 80%); box-shadow: 0 8px 0 #c47a06, 0 18px 40px -10px rgba(0, 0, 0, 0.45), inset 0 -6px 0 rgba(0, 0, 0, 0.08);
  animation: drop 760ms cubic-bezier(0.34, 1.4, 0.64, 1) 300ms both; }
@keyframes drop { 0% { opacity: 0; transform: translateY(-120px) rotate(-18deg) scale(0.85); } 60% { opacity: 1; } 100% { transform: none; } }
.badge b { font-size: 50px; line-height: 0.9; font-weight: 900; color: #7a3b00; letter-spacing: -1px; text-shadow: 0 2px 0 rgba(255, 255, 255, 0.5); }
.bolt { color: #b45309; margin-bottom: -2px; animation: zap 1.6s ease-in-out 1.2s infinite; }
@keyframes zap { 0%, 80%, 100% { transform: none; } 85% { transform: scale(1.18) rotate(-8deg); } 90% { transform: scale(1.05) rotate(6deg); } }
/* vệt loé chạy chéo qua huy hiệu */
.shine { position: absolute; inset: -20%; background: linear-gradient(115deg, transparent 40%, rgba(255, 255, 255, 0.75) 50%, transparent 60%); transform: translateX(-120%); animation: shine 1100ms var(--e) 900ms both, shine 1100ms var(--e) 3.4s both; }
@keyframes shine { to { transform: translateX(120%); } }
/* tia lửa bung ra khi huy hiệu chạm đất */
.spark { position: absolute; left: 50%; top: 50%; width: var(--s); height: var(--s); margin: calc(var(--s) / -2); border-radius: 50%; background: #ffe58a; box-shadow: 0 0 10px 2px rgba(255, 220, 120, 0.8); opacity: 0;
  animation: burst 900ms var(--e) calc(820ms + var(--i) * 12ms) both; }
@keyframes burst { 0% { opacity: 1; transform: rotate(var(--a)) translateY(0) scale(1); } 100% { opacity: 0; transform: rotate(var(--a)) translateY(calc(var(--d) * -1)) scale(0.4); } }
.vet-row { margin-top: -6px; animation: up 560ms var(--e) 700ms both; }
h1 { color: #fff; font-size: calc(32px * var(--k)); text-shadow: 0 3px 0 rgba(0, 0, 0, 0.18); animation: up 480ms var(--e) 980ms both; }
p { margin: 0; color: rgba(255, 255, 255, 0.9); font-size: calc(16px * var(--k)); line-height: 1.45; animation: up 480ms var(--e) 1100ms both; }
p b { color: #ffd65c; }
.timer { display: inline-flex; align-items: center; gap: 6px; margin-top: 4px; padding: 6px 14px; border-radius: 999px; background: rgba(0, 0, 0, 0.22); font-weight: 900; font-variant-numeric: tabular-nums; animation: up 480ms var(--e) 1220ms both; }
@keyframes up { from { opacity: 0; transform: translateY(16px); } }
.shine-btn { position: relative; width: 100%; max-width: 420px; animation: up 420ms var(--e) 1450ms both; }
@media (prefers-reduced-motion: reduce) { .rays, .glow, .bolt { animation: none; } }
</style>
