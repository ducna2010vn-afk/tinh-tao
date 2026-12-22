<script setup lang="ts">
import type { Item } from '~/utils/course'
import type { PirateEnd } from '~/composables/useRun'
const props = defineProps<{ runId: string; load: Promise<Item | null> }>()
const emit = defineEmits<{ done: [{ won: boolean | null }] }>()
const runner = useRun()
const { play } = useSound()

const phase = ref<'intro' | 'play' | 'end' | 'leave'>('intro')
const mood = ref(0)
const item = ref<Item | null>(null)
const result = ref<PirateEnd | null>(null)
const ship = ref<any>(null)
let arrived = false, k = 0

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const INTRO = reduce ? 300 : 2300
function arrive() {
  if (arrived) return
  arrived = true; mood.value = 1
  if (item.value) phase.value = 'play'
}
onMounted(() => {
  play('crack')
  setTimeout(arrive, INTRO)
  props.load.then(it => {
    if (!it) { phase.value = 'leave'; setTimeout(() => emit('done', { won: null }), 500); return }
    item.value = it
    if (arrived) phase.value = 'play'
  })
})

const netErr = ref('')
let errTimer: ReturnType<typeof setTimeout> | undefined
async function judge(st: number, i: number) {
  const r = await runner.pirateStep(props.runId, st, i, k).catch((e: Error) => {
    netErr.value = e.message; clearTimeout(errTimer); errTimer = setTimeout(() => (netErr.value = ''), 3500)
    throw e
  })
  netErr.value = ''
  k++
  if (r.final) result.value = r.final
  else { mood.value = 2; setTimeout(() => { if (phase.value === 'play') mood.value = 1 }, 1600) }
  return r.choice
}
async function onAnswer(r: { correct: boolean; detail?: any }) {
  if (r.detail?.timeout && !result.value) result.value = (await runner.pirateStep(props.runId, 0, 0, k, true).catch(() => null))?.final ?? { won: false, sign: '', safe: '' }
  const won = !!result.value?.won
  if (won) { ship.value?.hit(); mood.value = 3; play('done') } else { mood.value = 4; play('lose') }
  setTimeout(() => (phase.value = 'end'), 700)
}
const finish = () => emit('done', { won: !!result.value?.won })
</script>

<template>
  <div class="raid" :class="`is-${phase}`" role="dialog" aria-label="Hải tặc tấn công" @click="phase === 'intro' && arrive()">
    <div class="sky" aria-hidden="true"><i v-for="n in 14" :key="n" :style="{ '--x': `${(n * 53) % 100}%`, '--y': `${(n * 29) % 45}%`, '--d': `${(n % 5) * 0.6}s` }" /></div>
    <i v-for="n in 4" :key="n" class="cloud" :class="`c${n}`" aria-hidden="true" />
    <div class="stage">
      <div class="ship-wrap"><PirateShip ref="ship" :mood="mood" /></div>
      <Transition name="title"><h1 v-if="phase === 'intro'" class="title">Hải tặc tấn công!</h1></Transition>
    </div>

    <i v-for="n in 3" :key="n" class="swell" :class="`s${n}`" aria-hidden="true" />
    <Transition name="panel">
      <section v-if="phase === 'play' && item" class="panel">
        <QCall :item="item" :locked="false" :judge="judge" @answer="onAnswer" />
        <Transition name="panel"><p v-if="netErr" class="net-err" role="alert"><Icon name="warn" :size="18" />{{ netErr }}. Chọn lại nhé.</p></Transition>
      </section>
    </Transition>

    <RewardStage v-if="phase === 'end' && result" :tone="result.won ? 'bien' : 'giong'" :label="result.won ? 'Hạ được hải tặc!' : 'Hải tặc thắng ván này'">
      <template #hero="{ s }">
        <i class="far" />
        <div class="foe" :class="{ away: result.won }"><PirateShip :mood="mood" /></div>
        <i class="far near" :class="{ away: result.won }" />
        <img class="isle" :class="{ small: !result.won }" :src="`/art/be/${result.won ? 1 : '1-dem'}.webp`" alt="">
        <Chest v-if="result.won" class="loot" win :delay="1500" />
        <Vet class="me" :class="{ small: !result.won }" :mood="result.won ? 'cheer' : 'sad'" :size="s * (result.won ? 0.3 : 0.26)" no-shadow no-tap />
      </template>
      <h1>{{ result.won ? 'Hạ được hải tặc!' : 'Hải tặc thắng ván này' }}</h1>
      <p v-if="result.won" class="bonus"><Art name="bolt" :size="30" />+30 KN</p>
      <div v-if="result.sign || result.safe" class="note">
        <p v-if="result.sign"><b>Dấu hiệu:</b> {{ result.sign }}</p>
        <p v-if="result.safe"><b>Nên làm:</b> {{ result.safe }}</p>
      </div>
      <template #act><button class="btn gold" @click="finish">Tiếp tục</button></template>
    </RewardStage>
  </div>
</template>

<style scoped>
.raid { --wood: #8c4b26; --wood-d: #5e2f15; position: fixed; inset: 0; z-index: 40; display: flex; flex-direction: column; align-items: center; overflow: hidden auto;
  background: #0d2f4d; animation: dusk 420ms var(--ease) both; }
@keyframes dusk { from { opacity: 0; } }
.is-leave { animation: dusk 420ms var(--ease) reverse both; }
.sky::after { content: ''; position: absolute; left: 50%; top: 40dvh; width: min(74vmin, 640px); aspect-ratio: 1; border-radius: 50%; translate: -50% -50%; background: #ffe7a8;
  box-shadow: 0 0 0 7vmin rgba(255, 231, 168, 0.16), 0 0 0 16vmin rgba(255, 231, 168, 0.09), 0 0 0 28vmin rgba(255, 231, 168, 0.05); transition: translate 700ms var(--ease), scale 700ms var(--ease); }
.raid:not(.is-intro) .sky::after { translate: -50% -110%; scale: 0.5; }
.cloud { position: absolute; width: 34vmax; aspect-ratio: 640 / 289; background: #1d4a72; -webkit-mask: var(--m) center / 100% 100% no-repeat; mask: var(--m) center / 100% 100% no-repeat; animation: drift 26s ease-in-out infinite alternate; }
.c1 { --m: url(/art/may/1.webp); left: -9vmax; top: 6dvh; } .c2 { --m: url(/art/may/2.webp); right: -10vmax; top: 15dvh; animation-duration: 32s; }
.c3 { --m: url(/art/may/3.webp); left: 4%; top: 30dvh; width: 22vmax; background: #163c60; } .c4 { --m: url(/art/may/1.webp); right: 3%; top: 1dvh; width: 18vmax; background: #163c60; }
@keyframes drift { from { transform: translateX(-3vw); } to { transform: translateX(3vw); } }
.sky i { position: absolute; left: var(--x); top: var(--y); width: 3px; height: 3px; border-radius: 50%; background: #fff; opacity: 0.6; animation: twinkle 2.4s ease-in-out var(--d) infinite; }
@keyframes twinkle { 50% { opacity: 0.15; } }

.stage { position: relative; width: min(760px, 100%); flex: none; display: grid; place-items: center; padding-top: max(24px, env(safe-area-inset-top)); transition: width 600ms var(--ease), margin 600ms var(--ease); }
.is-intro .stage { margin-top: max(0px, 40dvh - min(330px, 44vw)); }
.stage::before, .stage::after { content: ''; position: absolute; left: -50vw; right: -50vw; bottom: 0; pointer-events: none; }
/* mặt biển: mép sóng 24px rồi màu đặc; bóng kéo màu xuống hết màn hình mà không sinh thanh cuộn */
.stage::before { height: 24%; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 24'%3E%3Cpath d='M0 6 C40 6 80 18 120 18 C160 18 200 6 240 6 V24 H0 Z' fill='%231d6fa5'/%3E%3C/svg%3E") repeat-x 0 0 / 240px 24px, linear-gradient(#1d6fa5, #1d6fa5) 0 23px no-repeat; animation: tide-b 6s linear infinite; }
.stage::after { height: 11%; min-height: 24px; z-index: 2; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 24'%3E%3Cpath d='M0 6 C40 6 80 18 120 18 C160 18 200 6 240 6 V24 H0 Z' fill='%232b8fd0'/%3E%3C/svg%3E") repeat-x 0 0 / 240px 24px, linear-gradient(#2b8fd0, #2b8fd0) 0 23px no-repeat; box-shadow: 0 100vh 0 100vh #2b8fd0; clip-path: inset(0 0 -200vh 0); animation: tide-f 4s linear infinite; }
@keyframes tide-b { to { background-position: 240px 0, 0 23px; } }
@keyframes tide-f { to { background-position: -240px 0, 0 23px; } }
.ship-wrap { position: relative; z-index: 1; width: 100%; animation: sail-in 2.3s cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes sail-in { from { transform: translateX(110vw) rotate(-4deg); } 70% { transform: translateX(-2%) rotate(1.5deg); } to { transform: none; } }
.is-play .stage { width: min(230px, 70vw); }
.panel :deep(.qa-scene) { height: min(58dvh, 560px); padding: 0; place-items: center; }
.panel :deep(.qa-scene)::before { content: none; }
/* ba lớp sóng gần, càng gần càng sẫm */
.swell { position: absolute; left: -480px; right: -480px; bottom: 0; z-index: 2; background: var(--w); pointer-events: none; animation: roll 8s linear infinite;
  --wave: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 24'%3E%3Cpath d='M0 6 C40 6 80 18 120 18 C160 18 200 6 240 6 V24 H0 Z'/%3E%3C/svg%3E");
  -webkit-mask: var(--wave) 0 0 / 480px 48px repeat-x, linear-gradient(#000, #000) 0 47px no-repeat; mask: var(--wave) 0 0 / 480px 48px repeat-x, linear-gradient(#000, #000) 0 47px no-repeat; }
.s1 { --w: #1c79b8; height: 36dvh; } .s2 { --w: #14507d; height: 25dvh; animation-duration: 6s; animation-direction: reverse; } .s3 { --w: #0b3458; height: 12dvh; animation-duration: 4.5s; }
@keyframes roll { to { translate: 480px 0; } }
.title { position: absolute; z-index: 3; left: 0; right: 0; top: calc(100% + 1dvh); margin: 0; text-align: center; text-wrap: balance; color: #ffd866; font-size: clamp(54px, 9vw, 104px); line-height: 1; letter-spacing: -0.03em;
  text-shadow: 0 5px 0 #6e3819, 0 10px 0 rgba(6, 26, 46, 0.55); }
.title { animation: slam 560ms cubic-bezier(0.2, 1.5, 0.4, 1) 1.1s both; }
@keyframes slam { from { transform: scale(1.7) rotate(-5deg); opacity: 0; } }
.title-leave-active { transition: opacity 200ms; }
.title-leave-to { opacity: 0; }
.panel { position: relative; z-index: 3; width: min(1100px, calc(100% - 24px)); margin: -8px auto max(16px, env(safe-area-inset-bottom)); padding: 18px; border-radius: 24px;
  background: var(--bg); border: 6px solid var(--wood); box-shadow: 0 6px 0 var(--wood-d); }
.panel-enter-active { transition: transform 460ms var(--ease), opacity 300ms; }
.panel-enter-from { transform: translateY(40px); opacity: 0; }
.net-err { position: absolute; left: 50%; top: -58px; translate: -50% 0; z-index: 3; display: flex; align-items: center; gap: 8px; margin: 0; padding: 10px 16px; border-radius: 14px; background: var(--red-soft); color: var(--red-ink); font-weight: 800; box-shadow: 0 4px 0 color-mix(in srgb, var(--red) 30%, transparent); white-space: nowrap; }
/* kết quả: biển xa, tàu, đảo trước mặt; toạ độ theo khung hero của RewardStage */
.far { position: absolute; left: -130%; right: -70%; top: 47%; height: 110%; background: var(--far); -webkit-mask: var(--wave) 0 0 / 240px 24px repeat-x, linear-gradient(#000, #000) 0 23px no-repeat; mask: var(--wave) 0 0 / 240px 24px repeat-x, linear-gradient(#000, #000) 0 23px no-repeat; }
.near { top: 63%; } .near.away { top: 51.5%; }
.foe { position: absolute; left: 0; width: 96%; bottom: 33%; animation: loom 1100ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.foe.away { left: 38%; width: 60%; bottom: 45%; rotate: 7deg; animation: flee 1500ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes loom { from { transform: translateX(-60%) scale(0.7); opacity: 0; } }
@keyframes flee { from { transform: translate(-60%, 20%) scale(1.5); } }
.isle { position: absolute; left: -4%; width: 100%; bottom: -16%; animation: rise 900ms cubic-bezier(0.16, 1, 0.3, 1) 120ms both; }
.isle.small { left: 52%; width: 56%; bottom: -2%; }
@keyframes rise { from { transform: translateY(70%); opacity: 0; } }
.loot { left: 5%; bottom: 14%; width: 54%; }
.me { position: absolute !important; right: 9%; bottom: 13%; animation: hop 560ms cubic-bezier(0.2, 1.3, 0.4, 1) 520ms both; }
.me.small { right: 7%; bottom: 15%; }
@keyframes hop { from { transform: translate(80%, -60%); opacity: 0; } }
.bonus { display: inline-flex; align-items: center; gap: 6px; padding: 6px 18px 6px 10px; border-radius: 999px; background: #fff0bf; color: #6b4300 !important; font-weight: 900 !important; }
.note { display: grid; gap: 6px; padding: 14px 18px; border-radius: 18px; background: color-mix(in srgb, var(--fg) 86%, transparent); text-align: left; animation: note 520ms cubic-bezier(0.16, 1, 0.3, 1) 1100ms both; }
@keyframes note { from { opacity: 0; transform: translateY(18px); } }
.note p { text-wrap: pretty !important; } .note b { color: #ffd866; }
@media (max-width: 899px) {
  .panel { padding: 12px; border-width: 5px; }
  .panel :deep(.qa) { display: flex; flex-direction: column; gap: 10px; }
  .panel :deep(.qa-scene) { height: max(260px, calc(100dvh - 470px)); min-height: 0; flex: none; }
  .is-play .stage { width: min(120px, 32vw); padding-top: 6px; }
}
@media (prefers-reduced-motion: reduce) { .ship-wrap, .stage::before, .stage::after { animation: none; } .sky i, .cloud, .swell, .title, .foe, .isle, .me, .note { animation: none !important; } }
</style>
