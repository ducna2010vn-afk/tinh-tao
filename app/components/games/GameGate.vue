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
  <div class="gate-game">
    <div class="top">
      <div><h2>Gác cổng tên miền</h2><p class="sub">Xe chủ nhà thật thì mở cổng, xe giả thì chặn.</p></div>
      <span class="hearts" aria-label="Số tim"><Art v-for="h in 3" :key="h" :name="h > hearts ? 'heartoff' : 'heart'" :size="28" /></span>
    </div>
    <div class="book" aria-label="Sổ chủ nhà"><small>Sổ chủ nhà</small><span v-for="d in HOSTS" :key="d">{{ d }}</span></div>

    <div class="scene" :class="{ dem }" aria-hidden="true">
      <i class="cloud c1" /><i class="cloud c2" /><i class="pho" /><i class="duong" />
      <div class="tram"><img src="/art/cong/tram.webp" alt=""><Vet class="ot" :size="62" :mood="mood" no-shadow no-tap /><img src="/art/cong/tram-truoc.webp" alt=""></div>
      <div class="chan" :class="{ up: opened }"><img src="/art/cong/tru.webp" alt=""><img class="can" src="/art/cong/can.webp" alt=""></div>
      <div :key="i" class="car" :class="[phase, car.model]" @animationend.self="phase === 'in' ? arrived() : gone()">
        <div class="puffs"><i /><i /><i /></div>
        <div class="body"><img :src="`/art/cong/xe-${car.model}-${car.color}.webp`" alt=""><img class="banh a" src="/art/cong/banh.webp" alt=""><img class="banh b" src="/art/cong/banh.webp" alt=""></div>
      </div>
    </div>

    <div class="plate-row">
      <small class="lbl">Biển số xe</small>
      <span class="plate" :class="{ ok: verdict === true, bad: verdict === false }">
        <template v-if="verdict === null">{{ car.text }}</template>
        <template v-else>{{ parts[0] }}<b>{{ parts[1] }}</b>{{ parts[2] }}</template>
      </span>
      <Transition name="why"><small v-if="verdict !== null" class="why">{{ car.bad ? 'Xe giả! Tên miền thật của nó là ' : 'Xe thật của ' }}<b>{{ real(car.text) }}</b></small></Transition>
    </div>

    <div class="row">
      <button class="btn red" :disabled="phase !== 'wait' || verdict !== null" @click="judge(false)"><Icon name="close" :size="22" /> Chặn</button>
      <button class="btn green" :disabled="phase !== 'wait' || verdict !== null" @click="judge(true)"><Icon name="check" :size="22" /> Mở cổng</button>
    </div>
  </div>
</template>

<style scoped>
.gate-game { --e: var(--ease); flex: 1; display: flex; flex-direction: column; gap: 10px; }
.top { display: flex; align-items: flex-start; gap: 10px; } .top > div { flex: 1; }
h2 { font-size: calc(22px * var(--k)); } .sub { margin: 2px 0 0; color: var(--muted); font-size: calc(14px * var(--k)); }
.hearts { display: flex; gap: 2px; }
.book { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 10px; border-radius: 14px; background: var(--card); border: 2px solid var(--border); }
.book small { width: 100%; color: var(--muted); font-size: calc(12px * var(--k)); }
.book span { padding: 2px 8px; border-radius: 8px; background: var(--surface); font: 700 calc(12px * var(--k)) ui-monospace, Menlo, monospace; }
.scene { position: relative; height: 262px; border-radius: 24px; overflow: hidden; background: linear-gradient(#8fd6ff, #d8f1ff 60%); --pho: url(/art/cong/pho.webp); --duong: url(/art/cong/duong.webp); --may: #fff; }
.dem { background: linear-gradient(#132247, #2b4280 60%); --pho: url(/art/cong/pho-dem.webp); --duong: url(/art/cong/duong-dem.webp); --may: #48609a; }
.cloud { position: absolute; left: -130px; width: 120px; aspect-ratio: 640 / 289; background: var(--may); -webkit-mask: var(--m) center / 100% 100% no-repeat; mask: var(--m) center / 100% 100% no-repeat; animation: drift 34s linear infinite; }
.c1 { --m: url(/art/may/1.webp); top: 12px; } .c2 { --m: url(/art/may/2.webp); top: 42px; width: 84px; animation-delay: -17s; }
@keyframes drift { to { transform: translateX(calc(100vw + 260px)); } }
.pho { position: absolute; inset: auto 0 41%; height: 136px; background: var(--pho) 30% 100% / auto 100% repeat-x; }
.duong { position: absolute; inset: auto 0 0; height: 42%; background: var(--duong) 0 0 / auto 100% repeat-x; }
.tram { position: absolute; right: 4px; bottom: 27%; width: 132px; aspect-ratio: 3 / 4; } .tram > img { position: absolute; inset: 0; width: 100%; height: 100%; }
.ot { position: absolute !important; left: 27%; bottom: 26%; }
.chan { position: absolute; right: 122px; bottom: 23%; width: 35px; aspect-ratio: 1 / 2; z-index: 1; } .chan > img:first-child { width: 100%; display: block; }
.can { position: absolute; right: 38%; top: 28%; width: 192px; max-width: none; translate: 8% -50%; transform-origin: 96% 50%; transition: transform 420ms cubic-bezier(0.2, 0.9, 0.3, 1); }
.up .can { transform: rotate(80deg); }
.car { position: absolute; left: 50%; bottom: 4%; width: 200px; margin-left: -186px; z-index: 2; }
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
.bus { width: 226px; margin-left: -212px; }
@media (prefers-reduced-motion: reduce) { .cloud, .body, .banh, .puffs i { animation: none !important; } }

.plate-row { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.plate-row > .lbl { color: var(--muted); font-weight: 800; font-size: calc(12px * var(--k)); text-transform: uppercase; letter-spacing: 0.5px; }
.plate { max-width: 100%; padding: 8px 14px; border-radius: 10px; border: 3px solid #24323a; background: #fff; color: #111; font: 800 calc(17px * var(--k)) ui-monospace, Menlo, monospace; overflow-wrap: anywhere; box-shadow: 0 3px 0 #24323a; transition: border-color 200ms, background-color 200ms; }
.plate b { background: #fde68a; border-radius: 4px; padding: 0 2px; }
.plate.ok { border-color: var(--green); background: #dcfce7; box-shadow: 0 3px 0 var(--green); }
.plate.bad { border-color: var(--red); background: #ffe6dd; box-shadow: 0 3px 0 var(--red); animation: shake 380ms var(--ease); }
.why { background: var(--card); border: 2px solid var(--border); border-radius: 10px; padding: 4px 10px; font-size: calc(14px * var(--k)); color: var(--text); }
.why-enter-active { transition: opacity 220ms var(--e), transform 280ms var(--e); } .why-enter-from { opacity: 0; transform: translateY(6px); }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: auto; } .row .btn:disabled { color: #fff; opacity: 0.55; } .row .btn { min-height: 60px; font-size: calc(16px * var(--k)); }
</style>
