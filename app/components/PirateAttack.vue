<script setup lang="ts">
// Hải tặc tấn công (specs/001-hai-tac-tan-cong): tàu lướt sóng vào → tình huống rẽ nhánh (dùng lại QCall) → kết quả.
// load: lời hứa trả về câu đã giấu đáp án, hoặc null khi máy chủ không sinh được: khi đó tàu lặng lẽ rút, bài đi tiếp.
import type { Item } from '~/utils/course'
import type { PirateEnd } from '~/composables/useRun'
import QCall from '~/components/QCall.vue'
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

const reduce = import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches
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

// Mỗi lựa chọn hỏi máy chủ (như cuộc gọi trong bài); lựa chọn kết thúc thì máy chủ ghi thắng/thua.
async function judge(st: number, i: number) {
  const r = await runner.pirateStep(props.runId, st, i, k)
  k++
  if (r.final) result.value = r.final
  else { mood.value = 2; setTimeout(() => { if (phase.value === 'play') mood.value = 1 }, 1600) }
  return r.choice
}
function onAnswer(r: { correct: boolean; detail?: any }) {
  const won = !r.detail?.timeout && !!result.value?.won
  if (won) { ship.value?.hit(); mood.value = 3; play('done') } else { mood.value = 4; play('lose') }
  if (!result.value) result.value = { won: false, sign: item.value?.feedback ?? '', safe: '' } // hết giờ: máy chủ không ghi gì
  setTimeout(() => (phase.value = 'end'), 700)
}
const finish = () => emit('done', { won: !!result.value?.won })
</script>

<template>
  <div class="raid" :class="`is-${phase}`" role="dialog" aria-label="Hải tặc tấn công" @click="phase === 'intro' && arrive()">
    <div class="sky" aria-hidden="true"><i v-for="n in 14" :key="n" :style="{ '--x': `${(n * 53) % 100}%`, '--y': `${(n * 29) % 45}%`, '--d': `${(n % 5) * 0.6}s` }" /></div>
    <div class="stage">
      <div class="ship-wrap"><PirateShip ref="ship" :mood="mood" /></div>
      <Transition name="title"><h1 v-if="phase === 'intro'" class="title">Hải tặc tấn công!</h1></Transition>
    </div>

    <Transition name="panel">
      <section v-if="phase === 'play' && item" class="panel">
        <QCall :item="item" :locked="false" :judge="judge" @answer="onAnswer" />
      </section>
    </Transition>

    <Transition name="panel">
      <section v-if="phase === 'end' && result" class="panel result" :class="result.won ? 'win' : 'lose'">
        <h2>{{ result.won ? 'Hạ được hải tặc!' : 'Hải tặc thắng ván này' }}</h2>
        <p v-if="result.won" class="bonus"><Icon name="bolt" :size="20" />+30 KN</p>
        <p v-if="result.sign" class="line"><b>Dấu hiệu:</b> {{ result.sign }}</p>
        <p v-if="result.safe" class="line"><b>Nên làm:</b> {{ result.safe }}</p>
        <button class="btn" :class="result.won ? 'green' : ''" @click="finish">Tiếp tục</button>
      </section>
    </Transition>
  </div>
</template>

<style scoped>
.raid { --wood: #8c4b26; --wood-d: #5e2f15; position: fixed; inset: 0; z-index: 40; display: flex; flex-direction: column; align-items: center; overflow: hidden auto;
  background: linear-gradient(#061a2b, #0b2f4a 55%, #14507a); animation: dusk 420ms var(--ease) both; }
@keyframes dusk { from { opacity: 0; } }
.is-leave { animation: dusk 420ms var(--ease) reverse both; }
/* sao lấp lánh nền đêm */
.sky i { position: absolute; left: var(--x); top: var(--y); width: 3px; height: 3px; border-radius: 50%; background: #fff; opacity: 0.6; animation: twinkle 2.4s ease-in-out var(--d) infinite; }
@keyframes twinkle { 50% { opacity: 0.15; } }

.stage { position: relative; width: min(760px, 100%); flex: none; display: grid; place-items: center; padding-top: max(24px, env(safe-area-inset-top)); transition: width 600ms var(--ease); }
/* biển trải hết bề ngang phía sau tàu; mép canvas mờ dần để sóng Rive hoà vào dải biển này */
.stage::before { content: ''; position: absolute; left: -50vw; right: -50vw; bottom: 0; height: 15%; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 56 12'%3E%3Cpath d='M0 12V6C10 0 18 0 28 6S46 12 56 6V12Z' fill='%232b8fd0'/%3E%3C/svg%3E") repeat-x 0 0 / 56px 12px, linear-gradient(transparent 11px, #2b8fd0 11px, #2377b0); animation: tide 2.4s linear infinite; }
@keyframes tide { to { background-position: -56px 0, 0 0; } }
.ship-wrap { position: relative; mask-image: linear-gradient(90deg, transparent, #000 5%, #000 96%, transparent); width: 100%; animation: sail-in 2.3s cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes sail-in { from { transform: translateX(110vw) rotate(-4deg); } 70% { transform: translateX(-2%) rotate(1.5deg); } to { transform: none; } }
.is-play .stage, .is-end .stage { width: min(380px, 70vw); }
.title { position: absolute; left: 0; right: 0; top: 46%; margin: 0; text-align: center; color: #ffd866; font-size: clamp(34px, 7vw, 64px); letter-spacing: -0.02em;
  text-shadow: 0 4px 0 #6e3819, 0 10px 30px rgba(0, 0, 0, 0.45); }
.title-enter-active { transition: transform 520ms var(--spring) 1.5s, opacity 300ms 1.5s; }
.title-enter-from { transform: scale(0.95) translateY(16px); opacity: 0; }
.title-leave-active { transition: opacity 200ms; }
.title-leave-to { opacity: 0; }

/* khung gỗ: nền sáng bên trong để dùng lại giao diện câu hỏi có sẵn, đủ tương phản */
.panel { position: relative; width: min(1100px, calc(100% - 24px)); margin: -8px auto max(16px, env(safe-area-inset-bottom)); padding: 18px; border-radius: 24px;
  background: var(--bg); border: 6px solid var(--wood); box-shadow: 0 6px 0 var(--wood-d), 0 24px 60px rgba(0, 0, 0, 0.45); }
.panel-enter-active { transition: transform 460ms var(--ease), opacity 300ms; }
.panel-enter-from { transform: translateY(40px); opacity: 0; }
.result { max-width: 520px; text-align: center; }
.result h2 { font-size: calc(28px * var(--k)); }
.win h2 { color: var(--green-ink); }
.lose h2 { color: var(--red-ink); }
.bonus { display: inline-flex; align-items: center; gap: 6px; margin: 10px 0 0; padding: 6px 14px; border-radius: 999px; background: color-mix(in srgb, var(--gold) 22%, var(--card)); color: var(--gold-ink); font-weight: 900; }
.line { margin: 12px 0 0; text-align: left; color: var(--text); }
.result .btn { margin-top: 18px; }
@media (prefers-reduced-motion: reduce) { .ship-wrap, .stage::before { animation: none; } .sky i { animation: none; } }
</style>
