<script setup lang="ts">
// Chuỗi ngày: đêm lửa trại trên đảo. Dây đèn bảy ngày sáng dần, một tia lửa bay lên thắp đèn hôm nay
const props = defineProps<{ streak: number; days: { d: string; on: boolean; today: boolean }[] }>()
const emit = defineEmits<{ done: [] }>()
const { play } = useSound()
const lit = ref(matchMedia('(prefers-reduced-motion: reduce)').matches)
const fire = ref<HTMLElement | null>(null), ember = ref<HTMLElement | null>(null), lamps = ref<HTMLElement[]>([])
// đèn treo theo dây võng: y = 4·k·t(1−t)
const at = (i: number) => { const t = (i + 0.5) / 7; return { left: `${t * 100}%`, top: `${4 * t * (1 - t) * 100}%`, '--i': i } }
let ts: ReturnType<typeof setTimeout> | undefined
onMounted(() => {
  if (lit.value) return
  ts = setTimeout(() => {
    const i = props.days.findIndex(d => d.today), a = fire.value?.getBoundingClientRect(), b = lamps.value[i]?.getBoundingClientRect()
    if (!a || !b || !ember.value) return void (lit.value = true)
    const x0 = a.left + a.width / 2, y0 = a.top + a.height * 0.3, x1 = b.left + b.width / 2, y1 = b.top + b.height * 0.6
    ember.value.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(.4)`, opacity: 0 },
      { transform: `translate(${(x0 + x1) / 2 + (x1 < x0 ? 60 : -60)}px, ${(y0 + y1) / 2}px) scale(1.3)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${x1}px, ${y1}px) scale(1)`, opacity: 1 },
    ], { duration: 760, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => {
      lit.value = true; play('combo')
      if (lamps.value[i]) burst(lamps.value[i]!, ['#ffd35b', '#ff8a3d', '#fff3c9'], { n: 12, r: 0.62, spread: 6, size: 24 })
    }
  }, 1250)
})
onBeforeUnmount(() => clearTimeout(ts))
</script>

<template>
  <RewardStage tone="hoang" :fit="0.9" :drop="0.13" :head="74" :label="`${streak} ngày liên tiếp`" style="--act: 1700ms">
    <template #back><div class="stars" /></template>
    <template #hero="{ s }">
      <b class="num" :class="{ long: streak > 99 }">{{ streak }}</b>
      <div class="camp">
        <img src="/art/thuong/lua-trai.webp" alt="">
        <div ref="fire" class="fire"><img src="/art/thuong/lua.webp" alt=""></div>
        <Vet mood="happy" :size="s * 0.31" no-shadow no-tap />
      </div>
    </template>
    <template #front>
      <div class="rope">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M-6 -25C30 131 70 131 106 -25" vector-effect="non-scaling-stroke" /></svg>
        <span v-for="(w, i) in days" :key="i" ref="lamps" class="lamp" :class="{ on: w.today ? lit : w.on, today: w.today }" :style="at(i)"><i><img :src="`/art/thuong/den-${(w.today ? lit : w.on) ? 'sang' : 'tat'}.webp`" alt=""><small>{{ w.d }}</small></i></span>
      </div>
      <i ref="ember" class="ember" />
    </template>
    <h1>{{ streak }} ngày liên tiếp!</h1>
    <p>Giữ lửa ngày mai nhé!</p>
    <template #act><button class="btn gold" @click="emit('done')">Tiếp tục</button></template>
  </RewardStage>
</template>

<style scoped>
.stars { position: absolute; inset: 0 0 55%; background-image: radial-gradient(2px 2px at 24px 38px, #fff, transparent), radial-gradient(1.6px 1.6px at 130px 92px, #ffe0c4, transparent), radial-gradient(2.4px 2.4px at 212px 168px, #fff, transparent), radial-gradient(1.6px 1.6px at 74px 214px, #ffe9b8, transparent); background-size: 300px 260px; opacity: 0.6; }
.num { position: absolute; left: 0; right: 0; top: 1%; text-align: center; font-weight: 900; font-size: calc(var(--S) * 0.5); line-height: 0.8; letter-spacing: -0.06em; font-variant-numeric: tabular-nums; color: #fff0cc;
  text-shadow: 0 0.012em #f2a65a, 0 0.024em #f2a65a, 0 0.036em #f2a65a, 0 0.048em #d9793a, 0 0.06em #d9793a, 0 0.072em #d9793a, 0 0.084em #d9793a; animation: grow 820ms cubic-bezier(0.2, 1.35, 0.4, 1) 520ms both; }
.num.long { font-size: calc(var(--S) * 0.44); top: 6%; left: 0; }
@keyframes grow { from { transform: translateY(58%) scale(0.72); opacity: 0; } 30% { opacity: 1; } }
.camp { position: absolute; left: -7%; right: -7%; bottom: -3%; animation: arrive 900ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.camp > img { display: block; width: 100%; }
@keyframes arrive { from { transform: translateY(60%); opacity: 0; } }
.fire { position: absolute; left: 38%; bottom: 45%; width: 25%; margin-left: -12.5%; animation: ignite 700ms cubic-bezier(0.2, 1.35, 0.4, 1) 620ms both; transform-origin: 50% 96%; }
.fire img { display: block; width: 100%; transform-origin: 50% 96%; animation: sway 1.4s ease-in-out infinite; }
@keyframes ignite { from { transform: scale(0.1); opacity: 0; } }
@keyframes sway { 50% { transform: scale(0.97, 1.06) skewX(-3deg); } }
.camp :deep(.vet) { position: absolute; left: 64%; bottom: 33%; translate: -50% 0; }
.rope { position: absolute; left: 1%; right: 1%; top: 5dvh; height: 5dvh; animation: hang 900ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes hang { from { transform: translateY(-30vh); } }
.rope svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.rope path { fill: none; stroke: #1c0b2a; stroke-width: 3; }
.lamp { position: absolute; translate: -50% -2%; width: 13vw; max-width: 58px; }
.lamp i { display: grid; justify-items: center; gap: 2px; font-style: normal; transform-origin: 50% 0; animation: swing 3.2s ease-in-out calc(var(--i) * -0.7s) infinite alternate; }
@keyframes swing { from { rotate: -4deg; } to { rotate: 4deg; } }
.lamp img { width: 100%; }
.lamp small { font-size: calc(16px * var(--k)); font-weight: 800; color: rgba(255, 255, 255, 0.86); }
.lamp.today small { color: #ffd866; }
.lamp.today.on i img { animation: light 520ms cubic-bezier(0.2, 1.6, 0.4, 1); }
@keyframes light { from { scale: 0.6; } }
.ember { position: absolute; left: -9px; top: -9px; width: 18px; height: 18px; border-radius: 50%; background: #ffe08a; box-shadow: 0 0 0 6px rgba(255, 190, 90, 0.35), 0 0 0 13px rgba(255, 170, 70, 0.18); opacity: 0; }
@media (min-width: 900px) and (min-height: 560px), (min-width: 640px) and (orientation: landscape) and (max-height: 559px) { .rope { top: 2dvh; height: 5dvh; } .lamp { max-width: 92px; width: 5.6vw; } .lamp small { font-size: calc(18px * var(--k)); } }
@media (prefers-reduced-motion: reduce) { .num, .camp, .fire, .fire img, .rope, .lamp i { animation: none; } }
@media (min-width: 640px) and (orientation: landscape) and (max-height: 559px) { .rope { left: 43%; } .lamp { width: 4.6vw; } }
</style>
