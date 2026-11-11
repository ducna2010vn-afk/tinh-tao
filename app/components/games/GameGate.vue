<script setup lang="ts">
import type { Mood } from '../Vet.vue'
import { linkPool } from '~/utils/templates.js'
import { rng } from '~/utils/course'
// Gác cổng tên miền: mỗi xe mang biển số là một đường link. Xe chủ nhà thật thì mở cổng, xe giả thì chặn.
// Xe chạy vào (nổ máy, nhả khói), dừng chờ; mở cổng thì rú ga chạy qua, chặn thì bấm còi rồi lùi ra.
const emit = defineEmits<{ finish: [{ right: number; total: number; hearts: number }] }>()
const { log } = useStore()
const { play } = useSound()
const R = rng(Date.now() % 1e9)
const TOTAL = 10
const MODELS = ['sedan', 'suv', 'pickup', 'van', 'scooter', 'bus'] as const
const COLORS = ['#ef4444', '#2a78d6', '#f5a201', '#1baf7a', '#6250d6', '#e87ba4', '#0e7490', '#94a3b8']
const cars = Array.from({ length: TOTAL }, () => ({ ...(linkPool(R) as { text: string; bad: boolean }), model: R.pick([...MODELS]), color: R.pick(COLORS) }))
const HOSTS = ['abcbank.com.vn', 'saovietbank.com.vn', 'honghabank.com.vn', 'shopvui.vn', 'dichvucong.gov.vn', 'vneid.gov.vn']

const i = ref(0)
const hearts = ref(3)
const right = ref(0)
const phase = ref<'in' | 'wait' | 'pass' | 'back'>('in')
const verdict = ref<null | boolean>(null) // đúng/sai của lượt vừa chấm
const opened = ref(false) // cần chắn đang nâng
const car = computed(() => cars[i.value]!)
const mood = computed<Mood>(() => (verdict.value === null ? (phase.value === 'wait' ? 'think' : 'idle') : verdict.value ? 'happy' : 'surprised'))
let shownAt = Date.now()
// Tên miền thật = 2–3 khúc cuối trước dấu "/": tô đậm khi chấm để dạy cách đọc từ phải sang trái.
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
  if (ok) { right.value++; play('correct') } else { play('wrong'); if (open) hearts.value-- } // chặn nhầm xe thật không mất tim
  if (open) { opened.value = true; play('gate'); setTimeout(() => { phase.value = 'pass'; play('rev') }, 380) }
  else { play('horn'); setTimeout(() => (phase.value = 'back'), 420) }
}
// Xe đã ra khỏi khung: sang xe kế (hoặc kết thúc).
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
      <span class="hearts" aria-label="Số tim"><Icon v-for="h in 3" :key="h" name="heart" :size="22" :class="{ lost: h > hearts }" /></span>
    </div>
    <div class="book" aria-label="Sổ chủ nhà"><small>Sổ chủ nhà</small><span v-for="d in HOSTS" :key="d">{{ d }}</span></div>

    <div class="scene" :class="{ moving: phase === 'in' || phase === 'pass' || phase === 'back' }" aria-hidden="true">
      <div class="sky"><i class="cloud c1" /><i class="cloud c2" /></div>
      <svg class="city" viewBox="0 0 400 90" preserveAspectRatio="none">
        <rect x="10" y="30" width="44" height="60" rx="4" /><rect x="60" y="10" width="36" height="80" rx="4" /><rect x="102" y="42" width="54" height="48" rx="4" />
        <rect x="200" y="22" width="40" height="68" rx="4" /><rect x="246" y="48" width="60" height="42" rx="4" /><rect x="312" y="16" width="34" height="74" rx="4" />
        <circle cx="176" cy="66" r="20" class="tree" /><circle cx="360" cy="70" r="18" class="tree" /><circle cx="384" cy="74" r="14" class="tree" />
      </svg>
      <div class="walk" />
      <div class="road"><i class="dash" /></div>

      <!-- trạm gác: vẹt Ớt ngồi trong cửa sổ -->
      <div class="booth"><div class="roof" /><div class="win"><Vet :size="58" :mood="mood" no-tap /></div><div class="base" /></div>
      <div class="barrier" :class="{ up: opened }"><i class="post" /><i class="arm" /></div>

      <div :key="i" class="car" :class="[phase, car.model]" :style="{ '--body': car.color }" @animationend.self="phase === 'in' ? arrived() : gone()">
        <div class="puffs"><i /><i /><i /></div>
        <svg viewBox="0 0 160 84" class="body">
          <template v-if="car.model === 'sedan'">
            <path d="M14 56 C14 46 22 40 34 40 L50 40 L66 24 C70 20 74 18 80 18 L106 18 C112 18 117 21 120 26 L130 40 L140 42 C148 44 152 49 152 56 L152 62 L14 62 Z" fill="var(--body)" />
            <path d="M58 40 L70 26 C72 24 75 23 78 23 L92 23 L92 40 Z M96 23 L106 23 C110 23 113 25 115 28 L123 40 L96 40 Z" fill="#cfefff" />
            <path d="M14 56 L152 56 L152 62 L14 62 Z" fill="#000" opacity="0.18" />
          </template>
          <template v-else-if="car.model === 'suv'">
            <path d="M12 58 L12 40 C12 34 16 30 22 30 L46 30 L58 14 L122 14 C128 14 132 18 134 24 L140 38 C148 40 152 46 152 54 L152 64 L12 64 Z" fill="var(--body)" />
            <path d="M54 30 L62 19 L86 19 L86 30 Z M90 19 L118 19 C122 19 125 22 126 25 L130 30 L90 30 Z" fill="#cfefff" />
            <rect x="60" y="8" width="56" height="6" rx="3" fill="#475569" />
            <path d="M12 58 L152 58 L152 64 L12 64 Z" fill="#000" opacity="0.18" />
          </template>
          <template v-else-if="car.model === 'pickup'">
            <path d="M10 60 L10 42 L80 42 L80 60 Z" fill="var(--body)" />
            <path d="M80 60 L80 22 C80 18 83 16 87 16 L116 16 C122 16 126 19 129 24 L138 40 C147 42 152 47 152 54 L152 62 L80 62 Z" fill="var(--body)" />
            <path d="M86 22 L114 22 C118 22 121 24 123 27 L129 38 L86 38 Z" fill="#cfefff" />
            <rect x="10" y="38" width="70" height="5" rx="2" fill="#000" opacity="0.2" />
            <path d="M10 56 L152 56 L152 62 L10 62 Z" fill="#000" opacity="0.18" />
          </template>
          <template v-else-if="car.model === 'van'">
            <path d="M10 62 L10 16 C10 12 13 10 17 10 L112 10 C118 10 122 13 125 18 L140 40 C148 42 152 48 152 55 L152 64 L10 64 Z" fill="#f8fafc" />
            <path d="M10 46 L152 46 L152 54 L10 54 Z" fill="var(--body)" />
            <path d="M116 16 C119 16 121 18 123 21 L133 38 L112 38 L112 16 Z" fill="#cfefff" />
            <text x="58" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="var(--body)" font-family="Nunito, Arial">GiaoNhanh</text>
          </template>
          <template v-else-if="car.model === 'scooter'">
            <!-- xe máy có người lái đội mũ bảo hiểm -->
            <path d="M44 60 C44 50 54 44 66 44 L98 44 L108 30 L114 30 L106 46 C118 46 126 52 128 60 Z" fill="var(--body)" />
            <path d="M70 44 C70 34 76 28 86 28 L92 28 L92 44 Z" fill="#334155" />
            <circle cx="88" cy="16" r="10" fill="#f5a201" /><path d="M80 16 L96 16 L96 22 L82 22 Z" fill="#1e293b" opacity="0.7" />
            <path d="M84 26 L92 26 L98 42 L86 42 Z" fill="#2563eb" />
            <path d="M92 32 L108 34" stroke="#2563eb" stroke-width="5" stroke-linecap="round" />
          </template>
          <template v-else>
            <path d="M6 62 L6 14 C6 10 9 8 13 8 L140 8 C146 8 150 12 151 18 L154 50 C155 56 152 62 146 62 Z" fill="var(--body)" />
            <g fill="#cfefff"><rect x="14" y="16" width="22" height="18" rx="3" /><rect x="42" y="16" width="22" height="18" rx="3" /><rect x="70" y="16" width="22" height="18" rx="3" /><rect x="98" y="16" width="22" height="18" rx="3" /><path d="M126 16 L142 16 C145 16 147 18 147 21 L149 40 L126 40 Z" /></g>
            <rect x="6" y="44" width="148" height="6" fill="#fff" opacity="0.55" />
          </template>
          <g class="wheel" :style="{ transformOrigin: car.model === 'scooter' ? '56px 64px' : '40px 64px' }"><circle :cx="car.model === 'scooter' ? 56 : 40" cy="64" r="12" fill="#1f2937" /><circle :cx="car.model === 'scooter' ? 56 : 40" cy="64" r="5" fill="#cbd5e1" /><rect :x="(car.model === 'scooter' ? 56 : 40) - 1" y="53" width="2" height="22" fill="#cbd5e1" /></g>
          <g class="wheel" :style="{ transformOrigin: car.model === 'scooter' ? '118px 64px' : '124px 64px' }"><circle :cx="car.model === 'scooter' ? 118 : 124" cy="64" r="12" fill="#1f2937" /><circle :cx="car.model === 'scooter' ? 118 : 124" cy="64" r="5" fill="#cbd5e1" /><rect :x="(car.model === 'scooter' ? 118 : 124) - 1" y="53" width="2" height="22" fill="#cbd5e1" /></g>
          <circle v-if="car.model !== 'scooter'" cx="149" cy="50" r="3" fill="#fde68a" />
        </svg>
      </div>
    </div>

    <!-- biển số = đường link cần soi -->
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
.gate-game { --e: cubic-bezier(0.22, 1, 0.36, 1); flex: 1; display: flex; flex-direction: column; gap: 10px; }
.top { display: flex; align-items: flex-start; gap: 10px; } .top > div { flex: 1; }
h2 { font-size: calc(22px * var(--k)); } .sub { margin: 2px 0 0; color: var(--muted); font-size: calc(14px * var(--k)); }
.hearts { display: flex; color: #e5484d; } .hearts .lost { color: var(--locked); }
.book { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 10px; border-radius: 14px; background: var(--card); border: 2px solid var(--border); }
.book small { width: 100%; color: var(--muted); font-size: calc(12px * var(--k)); }
.book span { padding: 2px 8px; border-radius: 8px; background: var(--surface); font: 700 calc(12px * var(--k)) ui-monospace, Menlo, monospace; }

/* Cảnh đường phố: trời, nhà, vỉa hè, mặt đường có vạch chạy khi xe di chuyển */
.scene { position: relative; height: 230px; border-radius: 20px; overflow: hidden; border: 2px solid var(--border); background: var(--card); }
.sky { position: absolute; inset: 0 0 46%; background: linear-gradient(color-mix(in srgb, var(--brand) 22%, var(--card)), color-mix(in srgb, var(--brand) 8%, var(--card))); }
.cloud { position: absolute; width: 70px; height: 22px; border-radius: 20px; background: color-mix(in srgb, #fff 80%, transparent); animation: drift 26s linear infinite; }
.cloud::before { content: ''; position: absolute; left: 14px; top: -12px; width: 32px; height: 26px; border-radius: 50%; background: inherit; }
.c1 { top: 18px; left: -80px; } .c2 { top: 44px; left: -80px; width: 50px; animation-delay: -13s; }
@keyframes drift { to { transform: translateX(calc(100vw + 160px)); } }
.city { position: absolute; left: 0; right: 0; bottom: 46%; width: 100%; height: 70px; fill: color-mix(in srgb, var(--brand) 25%, var(--surface)); }
.city .tree { fill: color-mix(in srgb, #1baf7a 70%, var(--surface)); }
.walk { position: absolute; left: 0; right: 0; bottom: 38%; height: 8%; background: color-mix(in srgb, var(--border) 80%, #9ca3af); }
.road { position: absolute; left: 0; right: 0; bottom: 0; height: 38%; background: #3f4a52; overflow: hidden; }
.dash { position: absolute; left: -40px; right: -40px; top: 48%; height: 5px; background: repeating-linear-gradient(90deg, #f8fafc 0 26px, transparent 26px 52px); opacity: 0.8; }
.moving .dash { animation: road 0.5s linear infinite; }
@keyframes road { to { transform: translateX(-52px); } }

.booth { position: absolute; right: 8px; bottom: 34%; width: 82px; display: flex; flex-direction: column; align-items: center; z-index: 1; }
.roof { width: 92px; height: 14px; border-radius: 8px 8px 2px 2px; background: var(--red); }
.win { width: 72px; height: 62px; display: grid; place-items: end center; overflow: hidden; background: color-mix(in srgb, #cfefff 70%, var(--card)); border: 5px solid #f8fafc; border-bottom: 0; }
.base { width: 80px; height: 26px; background: #f8fafc; border-top: 4px solid var(--red); }
.barrier { position: absolute; right: 96px; bottom: 30%; width: 12px; height: 56px; z-index: 3; }
.post { position: absolute; inset: 0; border-radius: 6px; background: #334155; }
.arm { position: absolute; right: 6px; top: 6px; width: 150px; height: 10px; border-radius: 5px; background: repeating-linear-gradient(90deg, #e5484d 0 16px, #fff 16px 32px); transform-origin: right center; transition: transform 420ms var(--e); }
.barrier.up .arm { transform: rotate(82deg); }

/* Xe: chạy vào (giảm tốc), chờ (rung máy, nhả khói), qua cổng (tăng tốc), lùi ra */
.car { position: absolute; left: 50%; bottom: 8%; width: 170px; margin-left: -150px; z-index: 2; }
.body { display: block; width: 100%; overflow: visible; filter: drop-shadow(0 6px 4px rgba(0, 0, 0, 0.25)); }
.car.in { animation: in 1.1s cubic-bezier(0.16, 0.84, 0.3, 1) both; }
.car.wait .body { animation: idle 0.18s ease-in-out infinite alternate; }
.car.pass { animation: pass 1s cubic-bezier(0.55, 0, 0.8, 0.4) both; }
.car.back { animation: back 1.1s cubic-bezier(0.4, 0, 0.6, 1) both; }
@keyframes in { from { transform: translateX(-120vw); } }
@keyframes pass { to { transform: translateX(120vw); } }
@keyframes back { 0% { transform: none; } 15% { transform: translateX(6px) rotate(-1deg); } 100% { transform: translateX(-120vw) rotate(-2deg); } }
@keyframes idle { to { transform: translateY(-1.5px); } }
.wheel { transform-box: view-box; }
.in .wheel, .pass .wheel { animation: spin 0.3s linear infinite; }
.back .wheel { animation: spin 0.3s linear infinite reverse; }
@keyframes spin { to { transform: rotate(360deg); } }
.puffs { position: absolute; left: -6px; bottom: 16px; }
.puffs i { position: absolute; width: 14px; height: 14px; border-radius: 50%; background: rgba(148, 163, 184, 0.75); opacity: 0; animation: puff 1.1s ease-out infinite; }
.puffs i:nth-child(2) { animation-delay: 0.36s; } .puffs i:nth-child(3) { animation-delay: 0.72s; }
.pass .puffs i { animation-duration: 0.5s; background: rgba(100, 116, 139, 0.85); }
@keyframes puff { 0% { opacity: 0.9; transform: translate(0, 0) scale(0.5); } 100% { opacity: 0; transform: translate(-34px, -18px) scale(1.8); } }
.scooter { width: 130px; margin-left: -120px; }
.bus { width: 190px; margin-left: -170px; }

.plate-row { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.plate-row > .lbl { color: var(--muted); font-weight: 800; font-size: calc(12px * var(--k)); text-transform: uppercase; letter-spacing: 0.5px; }
.plate { max-width: 100%; padding: 8px 14px; border-radius: 10px; border: 3px solid #24323a; background: #fff; color: #111; font: 800 calc(17px * var(--k)) ui-monospace, Menlo, monospace; overflow-wrap: anywhere; box-shadow: 0 3px 0 #24323a; transition: border-color 200ms, background-color 200ms; }
.plate b { background: #fde68a; border-radius: 4px; padding: 0 2px; }
.plate.ok { border-color: var(--green); background: #dcfce7; box-shadow: 0 3px 0 var(--green); }
.plate.bad { border-color: var(--red); background: #ffe6dd; box-shadow: 0 3px 0 var(--red); animation: shake 380ms var(--ease); }
.why { background: var(--card); border: 2px solid var(--border); border-radius: 10px; padding: 4px 10px; font-size: calc(14px * var(--k)); color: var(--text); }
.why-enter-active { transition: opacity 220ms var(--e), transform 280ms var(--e); } .why-enter-from { opacity: 0; transform: translateY(6px); }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: auto; } .row .btn { min-height: 60px; font-size: calc(16px * var(--k)); }
@media (prefers-reduced-motion: reduce) { .cloud, .dash, .puffs i { animation: none; } }
</style>
