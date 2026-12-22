<script setup lang="ts">
// Nhân đôi KN: sét đánh xuống, ×2 đập vào giữa trời, Ớt cưỡi lên và cả bầu trời lao vút theo
const emit = defineEmits<{ done: [] }>()
const { play } = useSound()
const { boostLeft, boostLabel } = useStore()
const wide = useMedia('(min-width: 900px) and (min-height: 560px)')
const hero = ref<HTMLElement | null>(null)
const ts: ReturnType<typeof setTimeout>[] = []
// [trên %, dài vw, dày px, giây một lượt, trễ]
const STREAKS = Array.from({ length: 16 }, (_, i) => [(i * 41) % 100, 12 + ((i * 7) % 5) * 7, 4 + (i % 3) * 3, 0.9 + (i % 4) * 0.28, -((i * 13) % 10) / 6])
onMounted(() => {
  ts.push(setTimeout(() => { play('combo'); if (hero.value) burst(hero.value, ['bolt', '#ffd35b', '#ffffff', '#b39bff'], { n: 20, r: 0.54, spread: 5.6, size: 36 }) }, 420))
  ts.push(setTimeout(() => play('done'), 900))
})
onBeforeUnmount(() => ts.forEach(clearTimeout))
</script>

<template>
  <RewardStage tone="chop" label="Nhân đôi KN trong 10 phút" style="--act: 1300ms">
    <template #back>
      <div class="streaks"><i v-for="([y, w, h, s, d], i) in STREAKS" :key="i" :style="{ top: y + '%', width: w + 'vw', height: h + 'px', animationDuration: s + 's', animationDelay: d + 's' }" /></div>
    </template>
    <template #hero>
      <i class="strike" />
      <div ref="hero" class="ride">
        <b class="x">×2</b>
        <Vet mood="cheer" :size="wide ? 300 : 178" no-shadow no-tap />
      </div>
    </template>
    <template #front><i class="flash" /></template>
    <h1>Nhân đôi KN!</h1>
    <p class="clock"><b>{{ boostLeft > 0 ? boostLabel : '10:00' }}</b><span>Trong 10 phút tới</span></p>
    <template #act><button class="btn gold" @click="emit('done')">Tuyệt vời!</button></template>
  </RewardStage>
</template>

<style scoped>
.streaks { position: absolute; inset: -30% -20%; rotate: -22deg; animation: in 500ms ease-out 420ms both; }
.streaks i { position: absolute; right: -20%; border-radius: 9px; background: var(--ring); opacity: 0.34; animation: dash 1s linear infinite; }
.streaks i:nth-child(3n) { background: #ffd866; opacity: 0.6; }
@keyframes dash { from { transform: translateX(30vw); } to { transform: translateX(-190vw); } }
@keyframes in { from { opacity: 0; } }
.ride { position: absolute; inset: 0; animation: slam 520ms cubic-bezier(0.2, 1.3, 0.4, 1) 400ms both, float 3.6s ease-in-out 1200ms infinite alternate; }
@keyframes slam { from { transform: scale(2.4) rotate(-10deg); opacity: 0; } 35% { opacity: 1; } }
@keyframes float { to { transform: translate(10px, -14px) rotate(1.5deg); } }
.x { position: absolute; left: 0; right: 0; top: 29%; text-align: center; rotate: -9deg; font-weight: 900; font-size: calc(var(--S) * 0.66); line-height: 0.8; letter-spacing: -0.05em; color: #ffcb2e;
  text-shadow: 0 0.012em #e39a00, 0 0.024em #e39a00, 0 0.036em #e39a00, 0 0.048em #c97f00, 0 0.06em #c97f00, 0 0.072em #c97f00, 0 0.084em #c97f00, 0 0.096em #c97f00; }
.ride :deep(.vet) { position: absolute; left: 50%; top: -2%; translate: -38% 0; rotate: -8deg; animation: hop 620ms cubic-bezier(0.3, 1.3, 0.5, 1) 760ms both; }
@keyframes hop { from { transform: translate(-130%, 60%) rotate(-40deg) scale(0.6); opacity: 0; } 40% { opacity: 1; } }
/* tia sét đánh từ góc trên xuống giữa */
.strike { position: absolute; right: 2%; top: -50%; width: 62%; height: 108%; background: #fff6c9; clip-path: polygon(74% 0, 100% 0, 60% 42%, 84% 42%, 0 100%, 40% 54%, 16% 54%); transform-origin: 80% 0; animation: strike 620ms ease-out 180ms both; }
@keyframes strike { 0% { transform: scaleY(0); opacity: 1; } 34% { transform: scaleY(1); opacity: 1; } 52% { opacity: 0.25; } 64% { opacity: 1; } 100% { transform: scaleY(1); opacity: 0; } }
.flash { position: absolute; inset: 0; background: #fff; opacity: 0; animation: flash 420ms ease-out 380ms; }
@keyframes flash { 0% { opacity: 0.75; } 100% { opacity: 0; } }
.clock { display: inline-flex; align-items: center; gap: 14px; }
.clock b { padding: 4px 16px 6px; border-radius: 16px; background: rgba(0, 0, 0, 0.3); color: #ffd866; font-size: calc(34px * var(--k)); line-height: 1.2; font-weight: 900; font-variant-numeric: tabular-nums; }
.clock span { max-width: 9em; text-align: left; line-height: 1.25; }
@media (prefers-reduced-motion: reduce) { .streaks, .strike, .flash { display: none; } .ride, .ride :deep(.vet) { animation: none; } }
</style>
