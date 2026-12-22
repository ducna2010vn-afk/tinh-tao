<script setup lang="ts">
const emit = defineEmits<{ done: [] }>()
const { play } = useSound()
const SPARKS = Array.from({ length: 14 }, (_, i) => ({ a: (360 / 14) * i + (i % 2) * 9, d: 90 + (i % 3) * 34, s: 6 + (i % 4) * 2 }))
const mood = ref<'idle' | 'cheer'>('idle')
onMounted(() => {
  setTimeout(() => play('combo'), 380)
  setTimeout(() => { play('done'); mood.value = 'cheer' }, 820)
})
</script>

<template>
  <div class="boost" role="dialog" aria-label="Nhân đôi KN trong 10 phút">
    <div class="center">
      <div class="badge-wrap">
        <CelebrateSky />
        <span v-for="(p, i) in SPARKS" :key="i" class="spark" :style="{ '--a': `${p.a}deg`, '--d': `${p.d}px`, '--s': `${p.s}px`, '--i': i }" aria-hidden="true" />
        <div class="badge">
          <Icon name="bolt" :size="78" class="bolt" /><b>×2</b>
          <i class="shine" aria-hidden="true" />
        </div>
      </div>
      <div class="vet-row"><Vet :size="130" :mood="mood" /></div>
      <h1>Nhân đôi KN!</h1>
      <p class="timer"><Icon name="clock" :size="18" /> Trong <b>10 phút</b> tới</p>
    </div>
    <button class="btn gold shine-btn" @click="emit('done')">Tuyệt vời!</button>
  </div>
</template>

<style scoped>
.boost { --e: var(--ease); position: fixed; inset: 0; z-index: 35; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: max(40px, env(safe-area-inset-top)) 18px max(24px, env(safe-area-inset-bottom)); overflow: hidden auto; overscroll-behavior: contain; color: #fff; text-align: center;
  background: color-mix(in srgb, var(--brand) 78%, #0b1c4a); animation: bg 420ms var(--e) both; }
@keyframes bg { from { opacity: 0; } }
.center { position: relative; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; max-width: 380px; }
.badge-wrap { position: relative; isolation: isolate; width: 190px; height: 190px; display: grid; place-items: center; }
.badge { position: relative; width: 176px; height: 176px; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden;
  background: linear-gradient(118deg, #ffd043 50%, #ffc21a calc(50% + 1px)); box-shadow: 0 9px 0 #d98f00;
  animation: drop 760ms cubic-bezier(0.34, 1.4, 0.64, 1) 300ms both; }
@keyframes drop { 0% { opacity: 0; transform: translateY(-120px) rotate(-18deg) scale(0.85); } 60% { opacity: 1; } 100% { transform: none; } }
.badge b { font-size: 50px; line-height: 0.9; font-weight: 900; color: #6b3a00; letter-spacing: -1px; }
.bolt { color: #fff; margin-bottom: -4px; animation: zap 1.6s ease-in-out 1.2s infinite; }
@keyframes zap { 0%, 80%, 100% { transform: none; } 85% { transform: scale(1.18) rotate(-8deg); } 90% { transform: scale(1.05) rotate(6deg); } }
.shine { position: absolute; inset: -20%; background: linear-gradient(115deg, transparent 42%, rgba(255, 255, 255, 0.5) 42.3% 57%, transparent 57.3%); transform: translateX(-120%); animation: shine 1100ms var(--e) 900ms both, shine 1100ms var(--e) 3.4s both; }
@keyframes shine { to { transform: translateX(120%); } }
.spark { position: absolute; left: 50%; top: 50%; width: var(--s); height: var(--s); margin: calc(var(--s) / -2); border-radius: 50%; background: #ffd043; opacity: 0;
  animation: burst 900ms var(--e) calc(820ms + var(--i) * 12ms) both; }
@keyframes burst { 0% { opacity: 1; transform: rotate(var(--a)) translateY(0) scale(1); } 100% { opacity: 0; transform: rotate(var(--a)) translateY(calc(var(--d) * -1)) scale(0.4); } }
.vet-row { margin-top: -6px; animation: up 560ms var(--e) 700ms both; }
h1 { color: #fff; font-size: calc(38px * var(--k)); animation: up 480ms var(--e) 980ms both; }
p { margin: 0; color: rgba(255, 255, 255, 0.9); font-size: calc(18px * var(--k)); line-height: 1.45; animation: up 480ms var(--e) 1100ms both; }
p b { color: #ffd65c; }
.timer { display: inline-flex; align-items: center; gap: 6px; margin-top: 2px; padding: 6px 14px; border-radius: 999px; background: rgba(0, 0, 0, 0.25); font-weight: 800; animation: up 480ms var(--e) 1220ms both; }
@keyframes up { from { opacity: 0; transform: translateY(16px); } }
.shine-btn { position: relative; width: 100%; max-width: 420px; animation: up 420ms var(--e) 1450ms both; }
@media (prefers-reduced-motion: reduce) { .bolt { animation: none; } }
</style>
