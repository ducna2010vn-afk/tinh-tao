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
const netErr = ref('')
let errTimer: ReturnType<typeof setTimeout> | undefined
async function judge(st: number, i: number) {
  const r = await runner.pirateStep(props.runId, st, i, k).catch((e: Error) => {
    netErr.value = e.message; clearTimeout(errTimer); errTimer = setTimeout(() => (netErr.value = ''), 3500)
    throw e // QCall thả lựa chọn ra để chọn lại
  })
  netErr.value = ''
  k++
  if (r.final) result.value = r.final
  else { mood.value = 2; setTimeout(() => { if (phase.value === 'play') mood.value = 1 }, 1600) }
  return r.choice
}
async function onAnswer(r: { correct: boolean; detail?: any }) {
  // hết giờ: báo máy chủ (tính thua) để lấy lời giải; mất mạng thì vẫn kết thúc, chỉ không có lời giải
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
    <div class="stage">
      <div class="ship-wrap"><PirateShip ref="ship" :mood="mood" /></div>
      <Transition name="title"><h1 v-if="phase === 'intro'" class="title">Hải tặc tấn công!</h1></Transition>
    </div>

    <Transition name="panel">
      <section v-if="phase === 'play' && item" class="panel">
        <QCall :item="item" :locked="false" :judge="judge" @answer="onAnswer" />
        <Transition name="panel"><p v-if="netErr" class="net-err" role="alert"><Icon name="warn" :size="18" />{{ netErr }}. Chọn lại nhé.</p></Transition>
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
.stage::before, .stage::after { content: ''; position: absolute; left: -50vw; right: -50vw; bottom: 0; pointer-events: none; }
/* biển trải hết bề ngang sau tàu: hai lớp sóng sin rộng trôi lệch tốc độ, mép canvas mờ dần để hoà vào */
.stage::before { height: 30%; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 40'%3E%3Cpath d='M0 5 C40 5 80 15 120 15 C160 15 200 5 240 5 V40 H0 Z' fill='%231d6fa5'/%3E%3C/svg%3E") repeat-x 0 0 / 240px 40px, linear-gradient(transparent 20px, #1d6fa5 20px, rgba(29, 111, 165, 0)); animation: tide-b 6s linear infinite; }
.stage::after { height: 19%; z-index: 2; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 40'%3E%3Cpath d='M0 14 C40 14 80 26 120 26 C160 26 200 14 240 14 V40 H0 Z' fill='%232b8fd0'/%3E%3C/svg%3E") repeat-x 0 0 / 240px 40px, linear-gradient(transparent 30px, #2377b0 30px, rgba(35, 119, 176, 0)); animation: tide-f 4s linear infinite; }
@keyframes tide-b { to { background-position: 240px 0, 0 0; } }
@keyframes tide-f { to { background-position: -240px 0, 0 0; } }
.ship-wrap { position: relative; z-index: 1; /* chỉ dùng một biển chung (dải CSS trải hết bề ngang): làm mờ sóng riêng của Rive dưới mạn tàu */ mask-image: linear-gradient(#000 70%, transparent 77%); width: 100%; animation: sail-in 2.3s cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes sail-in { from { transform: translateX(110vw) rotate(-4deg); } 70% { transform: translateX(-2%) rotate(1.5deg); } to { transform: none; } }
.is-play .stage, .is-end .stage { width: min(380px, 70vw); }
.title { position: absolute; z-index: 3; left: 0; right: 0; top: calc(100% + 14px); margin: 0; text-align: center; color: #ffd866; font-size: clamp(34px, 7vw, 64px); letter-spacing: -0.02em;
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
.net-err { position: absolute; left: 50%; top: -58px; translate: -50% 0; z-index: 3; display: flex; align-items: center; gap: 8px; margin: 0; padding: 10px 16px; border-radius: 14px; background: var(--red-soft); color: var(--red-ink); font-weight: 800; box-shadow: 0 4px 0 color-mix(in srgb, var(--red) 30%, transparent); white-space: nowrap; }
.result h2 { font-size: calc(28px * var(--k)); }
.win h2 { color: var(--green-ink); }
.lose h2 { color: var(--red-ink); }
.bonus { display: inline-flex; align-items: center; gap: 6px; margin: 10px 0 0; padding: 6px 14px; border-radius: 999px; background: color-mix(in srgb, var(--gold) 22%, var(--card)); color: var(--gold-ink); font-weight: 900; }
.line { margin: 12px 0 0; text-align: left; color: var(--text); }
.result .btn { margin-top: 18px; }
/* điện thoại: trong bài, khung tin nhắn/cuộc gọi giãn theo chiều cao màn; ở đây khung gỗ cao theo nội dung nên phải đặt chiều cao */
@media (max-width: 899px) {
  .panel { padding: 12px; border-width: 5px; }
  .panel :deep(.qa) { display: flex; flex-direction: column; gap: 10px; }
  /* khung điện thoại cao theo màn (đủ thấy tin nhắn), phần còn lại cho tàu nhỏ + 4 lựa chọn: vừa một màn, không phải cuộn khi đồng hồ chạy */
  .panel :deep(.qa-scene) { height: max(260px, calc(100dvh - 470px)); min-height: 0; flex: none; } /* 375×667: còn chỗ cho 4 lựa chọn dưới tàu */
  .is-play .stage { width: min(120px, 32vw); padding-top: 6px; }
}
@media (prefers-reduced-motion: reduce) { .ship-wrap, .stage::before, .stage::after { animation: none; } .sky i { animation: none; } }
</style>
