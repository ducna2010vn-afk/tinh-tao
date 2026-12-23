<script setup lang="ts">
import type { Mood } from '../Vet.vue'
import { linkPool } from '~/utils/links.js'
import { rng } from '~/utils/course'
const emit = defineEmits<{ finish: [{ right: number; total: number; hearts: number }] }>()
const { log } = useStore()
const { play } = useSound()
const R = rng(Date.now() % 1e9)
const TOTAL = 10
const MODELS = ['sedan', 'suv', 'pickup', 'van', 'scooter', 'bus'] as const
const cars = Array.from({ length: TOTAL }, () => ({ ...(linkPool(R) as { text: string; bad: boolean }), model: R.pick([...MODELS]), color: R.pick([1, 2, 3, 4, 5]) }))
const HOSTS = ['abcbank.com.vn', 'saovietbank.com.vn', 'honghabank.com.vn', 'shopvui.vn', 'dichvucong.gov.vn', 'vneid.gov.vn']

const i = ref(0)
const hearts = ref(3)
const right = ref(0)
const phase = ref<'in' | 'wait' | 'pass' | 'back'>('in')
const verdict = ref<null | boolean>(null)
const opened = ref(false)
const car = computed(() => cars[i.value]!)
const mood = computed<Mood>(() => (verdict.value === null ? (phase.value === 'wait' ? 'think' : 'idle') : verdict.value ? 'happy' : 'surprised'))
const dem = useNight()
// cỡ cảnh so với bản 262 px, theo chiều cao màn để hai nút luôn nằm trong màn
const low = useMedia('(max-height: 700px)'), big = useMedia('(min-width: 700px) and (min-height: 860px)'), huge = useMedia('(min-width: 900px) and (min-height: 1000px)')
const u = computed(() => low.value ? 0.8 : huge.value ? 1.45 : big.value ? 1.25 : 1)
let shownAt = Date.now()
const host = (t: string) => t.split('/')[0]!
const real = (t: string) => { const h = host(t).split('.'); return h.slice(/\.(com|gov)\.vn$/.test(host(t)) ? -3 : -2).join('.') }
const parts = computed(() => { const t = car.value.text, r = real(t), k = host(t).lastIndexOf(r); return [t.slice(0, k), r, t.slice(k + r.length)] })

onMounted(() => play('engine'))
function arrived() { if (phase.value === 'in') { phase.value = 'wait'; shownAt = Date.now() } }

function judge(open: boolean) {
  if (phase.value !== 'wait' || verdict.value !== null) return
  const ok = open === !car.value.bad
  verdict.value = ok
  log({ mode: 'gac-cong', item: 'domain:' + car.value.text.slice(0, 30), kind: 'domain', scam: !!car.value.bad, correct: ok, rtMs: Date.now() - shownAt, trial: i.value + 1, hearts: hearts.value })
  if (ok) { right.value++; play('correct') } else { play('wrong'); if (open) hearts.value-- }
  if (open) { opened.value = true; play('gate'); setTimeout(() => { phase.value = 'pass'; play('rev') }, 380) }
  else { play('horn'); setTimeout(() => (phase.value = 'back'), 420) }
}
function gone() {
  if (phase.value !== 'pass' && phase.value !== 'back') return
  setTimeout(() => {
    if (hearts.value <= 0 || i.value + 1 >= TOTAL) return emit('finish', { right: right.value, total: TOTAL, hearts: hearts.value })
    verdict.value = null; opened.value = false; i.value++; phase.value = 'in'; play('engine')
  }, 700)
}
</script>

<template>
  <div class="gate-game" :style="{ '--u': `${u}px` }">
    <div class="top">
      <div><h2>Gác cổng tên miền</h2><p class="sub">Xe chủ nhà thật thì mở cổng, xe giả thì chặn.</p></div>
      <span class="hearts" aria-label="Số tim"><Art v-for="h in 3" :key="h" :name="h > hearts ? 'heartoff' : 'heart'" :size="28" /></span>
    </div>
    <div class="book" aria-label="Sổ chủ nhà"><small><Art name="book" :size="26" />Sổ chủ nhà</small><span v-for="d in HOSTS" :key="d">{{ d }}</span></div>

    <div class="scene" :class="{ dem }" aria-hidden="true">
      <i class="cloud c1" /><i class="cloud c2" /><i class="pho" /><i class="duong" />
      <div class="tram"><img src="/art/cong/tram.webp" alt=""><Vet class="ot" :size="Math.round(62 * u)" :mood="mood" no-shadow no-tap /><img src="/art/cong/tram-truoc.webp" alt=""></div>
      <div class="chan" :class="{ up: opened }"><img src="/art/cong/tru.webp" alt=""><img class="can" src="/art/cong/can.webp" alt=""></div>
      <div :key="i" class="car" :class="[phase, car.model]" @animationend.self="phase === 'in' ? arrived() : gone()">
        <div class="puffs"><i /><i /><i /></div>
        <div class="body"><img :src="`/art/cong/xe-${car.model}-${car.color}.webp`" alt=""><img class="banh a" src="/art/cong/banh.webp" alt=""><img class="banh b" src="/art/cong/banh.webp" alt=""></div>
      </div>
    </div>

    <div class="dock">
    <div class="plate-row">
      <small v-if="verdict === null" class="lbl">Biển số xe</small>
      <Transition name="why"><small v-if="verdict !== null" class="why" :class="verdict ? 'ok' : 'bad'" role="status"><i class="mark"><Icon :name="verdict ? 'check' : 'close'" :size="18" /></i><span><b v-if="!verdict" class="wrong">Chưa đúng</b>{{ car.bad ? 'Xe giả! Tên miền thật của nó là ' : 'Xe thật của ' }}<b>{{ real(car.text) }}</b></span></small></Transition>
      <span class="plate" :class="{ ok: verdict === true, bad: verdict === false }">
        <template v-if="verdict === null">{{ car.text }}</template>
        <template v-else>{{ parts[0] }}<b>{{ parts[1] }}</b>{{ parts[2] }}</template>
      </span>
    </div>

    <div class="row">
      <button class="btn red" :disabled="phase !== 'wait' || verdict !== null" @click="judge(false)"><Icon name="close" :size="22" /> Chặn</button>
      <button class="btn green" :disabled="phase !== 'wait' || verdict !== null" @click="judge(true)"><Icon name="check" :size="22" /> Mở cổng</button>
    </div>
    </div>
  </div>
</template>

<style scoped>
.gate-game { --e: var(--ease); flex: 1; display: flex; flex-direction: column; gap: 12px; }
.top { display: flex; align-items: flex-start; gap: 10px; } .top > div { flex: 1; }
h2 { font-size: calc(26px * var(--k)); } .sub { margin: 4px 0 0; color: var(--text); font-size: calc(17px * var(--k)); line-height: 1.4; }
.hearts { display: flex; gap: 2px; }
.book { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 12px 14px; border-radius: 22px; background: var(--card); box-shadow: var(--float); }
.book small { display: flex; align-items: center; gap: 8px; width: 100%; color: var(--heading); font-size: calc(17px * var(--k)); font-weight: 800; }
.book span { padding: 3px 9px; border-radius: 9px; background: var(--surface); color: var(--text); font: 700 calc(15px * min(var(--k), 1.15)) ui-monospace, Menlo, monospace; }
.scene { position: relative; flex: none; height: calc(262 * var(--u)); border-radius: 26px; overflow: hidden; background: #aee0ff; --pho: url(/art/cong/pho.webp); --duong: url(/art/cong/duong.webp); --may: #fff; }
.dem { background: #1f3264; --pho: url(/art/cong/pho-dem.webp); --duong: url(/art/cong/duong-dem.webp); --may: #48609a; }
.cloud { position: absolute; left: calc(-130 * var(--u)); width: calc(120 * var(--u)); aspect-ratio: 640 / 289; background: var(--may); -webkit-mask: var(--m) center / 100% 100% no-repeat; mask: var(--m) center / 100% 100% no-repeat; animation: drift 34s linear infinite; }
.c1 { --m: url(/art/may/1.webp); top: calc(12 * var(--u)); } .c2 { --m: url(/art/may/2.webp); top: calc(42 * var(--u)); width: calc(84 * var(--u)); animation-delay: -17s; }
@keyframes drift { to { transform: translateX(calc(100vw + 260px)); } }
.pho { position: absolute; inset: auto 0 41%; height: calc(136 * var(--u)); background: var(--pho) 30% 100% / auto 100% repeat-x; }
.duong { position: absolute; inset: auto 0 0; height: 42%; background: var(--duong) 0 0 / auto 100% repeat-x; }
.tram { position: absolute; right: calc(4 * var(--u)); bottom: 27%; width: calc(132 * var(--u)); aspect-ratio: 3 / 4; } .tram > img { position: absolute; inset: 0; width: 100%; height: 100%; }
.ot { position: absolute !important; left: 27%; bottom: 26%; }
.chan { position: absolute; right: calc(122 * var(--u)); bottom: 23%; width: calc(35 * var(--u)); aspect-ratio: 1 / 2; z-index: 1; } .chan > img:first-child { width: 100%; display: block; }
.can { position: absolute; right: 38%; top: 28%; width: calc(192 * var(--u)); max-width: none; translate: 8% -50%; transform-origin: 96% 50%; transition: transform 420ms cubic-bezier(0.2, 0.9, 0.3, 1); }
.up .can { transform: rotate(80deg); }
.car { position: absolute; left: 50%; bottom: 4%; width: calc(200 * var(--u)); margin-left: calc(-186 * var(--u)); z-index: 2; }
.body { position: relative; } .body > img:first-child { display: block; width: 100%; }
.banh { position: absolute; top: 76%; width: 16.6%; margin: -8.3% 0 0 -8.3%; } .a { left: 26.2%; } .b { left: 76.2%; }
.scooter .banh { width: 13%; margin: -6.5% 0 0 -6.5%; } .scooter .a { left: 35.7%; } .scooter .b { left: 72.6%; }
.car.in { animation: in 1.1s cubic-bezier(0.16, 0.84, 0.3, 1) both; }
.car.wait .body { animation: idle 0.18s ease-in-out infinite alternate; }
.car.pass { animation: pass 1s cubic-bezier(0.55, 0, 0.8, 0.4) both; }
.car.back { animation: back 1.1s cubic-bezier(0.4, 0, 0.6, 1) both; }
@keyframes in { from { transform: translateX(-120vw); } }
@keyframes pass { to { transform: translateX(120vw); } }
@keyframes back { 0% { transform: none; } 15% { transform: translateX(6px) rotate(-1deg); } 100% { transform: translateX(-120vw) rotate(-2deg); } }
@keyframes idle { to { transform: translateY(-1.5px); } }
.in .banh, .pass .banh { animation: spin 0.3s linear infinite; }
.back .banh { animation: spin 0.3s linear infinite reverse; }
@keyframes spin { to { transform: rotate(360deg); } }
.puffs { position: absolute; left: 0; bottom: 26px; }
.puffs i { position: absolute; width: 14px; height: 14px; border-radius: 50%; background: rgba(148, 163, 184, 0.75); opacity: 0; animation: puff 1.1s ease-out infinite; }
.puffs i:nth-child(2) { animation-delay: 0.36s; } .puffs i:nth-child(3) { animation-delay: 0.72s; }
.pass .puffs i { animation-duration: 0.5s; background: rgba(100, 116, 139, 0.85); }
@keyframes puff { 0% { opacity: 0.9; transform: translate(0, 0) scale(0.5); } 100% { opacity: 0; transform: translate(-34px, -18px) scale(1.8); } }
.bus { width: calc(226 * var(--u)); margin-left: calc(-212 * var(--u)); }
@media (prefers-reduced-motion: reduce) { .cloud, .body, .banh, .puffs i { animation: none !important; } }

.wrong { display: block; }
/* biển số và hai nút dính đáy: danh sách dài hay chữ rất lớn thì phần trên cuộn, chỗ bấm vẫn thấy */
.dock { --k: min(var(--ku), 1.15); position: sticky; bottom: 0; z-index: 3; margin-top: auto; display: grid; gap: 12px; padding: 12px 14px; border-radius: 26px; background: var(--card); box-shadow: var(--float); }
.plate-row { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; justify-content: flex-end; min-height: calc(112px * var(--k)); }
.plate-row > .lbl { margin-top: auto; color: var(--text); font-weight: 800; font-size: calc(16px * var(--k)); }
.plate { max-width: 100%; padding: 10px 14px; border-radius: 14px; border: 3px solid #24323a; background: #fff; color: #111; font: 800 calc(21px * var(--k)) / 1.3 ui-monospace, Menlo, monospace; overflow-wrap: anywhere; transition: border-color 200ms, background-color 200ms; }
.plate b { background: #ffe07a; border-radius: 5px; padding: 0 3px; }
.plate.ok { border-color: #2f9f22; background: #def7d2; }
.plate.bad { border-color: #e93f3f; background: #ffe3e0; animation: shake 380ms var(--ease); }
.why { display: flex; align-items: center; gap: 10px; text-align: left; border-radius: 16px; padding: 8px 14px 8px 8px; font-size: calc(17px * var(--k)); font-weight: 700; line-height: 1.35; overflow-wrap: anywhere; }
.why.ok { background: var(--green-soft); color: var(--green-ink); } .why.bad { background: var(--red-soft); color: var(--red-ink); }
.mark { flex: none; width: 32px; height: 32px; display: grid; place-items: center; border-radius: 50%; background: var(--green); color: #fff; } .bad .mark { background: var(--red); }
.why-enter-active { transition: opacity 220ms var(--e), transform 280ms var(--e); } .why-enter-from { opacity: 0; transform: translateY(6px); }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .row .btn { min-height: 64px; padding-inline: 10px; } .row .btn:disabled { color: #fff; opacity: 0.55; }
.row .btn:disabled.red { background: var(--red); box-shadow: 0 var(--h) 0 var(--red-lip); } .row .btn:disabled.green { background: var(--green); box-shadow: 0 var(--h) 0 var(--green-lip); }
@media (min-width: 900px) and (min-height: 700px) { .gate-game { gap: 16px; max-width: 900px; width: 100%; margin: 0 auto; } .dock { grid-template-columns: 1fr 1fr; align-items: center; gap: 20px; padding: 18px 22px; } }
@media (max-width: 359px) { .row .btn .icon { display: none; } }
@media (max-height: 700px) { .sub, .book small { display: none; } }
/* điện thoại xoay ngang: cảnh bên trái, biển số và nút bên phải */
@media (orientation: landscape) and (max-height: 500px) {
  .gate-game { --k: min(var(--ku), 1.15); display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: auto 1fr; gap: 10px 18px; }
  .top { grid-area: 1 / 1; } .scene { grid-area: 2 / 1; } .book { grid-area: 1 / 2 / 2 / 3; padding: 8px 12px; } .dock { grid-area: 2 / 2; margin: 0; align-self: start; padding: 10px 12px; }
}
</style>
