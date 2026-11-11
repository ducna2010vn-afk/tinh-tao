<script setup lang="ts">
import { linkPool } from '~/utils/templates.js'
import { rng } from '~/utils/course'
// Mini game "Gác cổng tên miền": mỗi chiếc xe mang biển số là một đường link. Xe của chủ nhà thật thì mở cổng, xe giả thì chặn.
const route = useRoute()
const { state, log } = useStore()
let shownAt = Date.now()
const { play } = useSound()
const R = rng(Date.now() % 1e9)
const TOTAL = 10
const cars = Array.from({ length: TOTAL }, () => linkPool(R) as { text: string; bad: boolean })
const i = ref(0)
const hearts = ref(3)
const right = ref(0)
const last = ref<null | boolean>(null)
const done = ref(false)
const car = computed(() => cars[i.value]!)
// Tên miền thật = hai/ba khúc cuối trước dấu "/": tô đậm khi chấm để dạy cách đọc từ phải sang trái.
const real = (t: string) => { const host = t.split('/')[0]!.split('.'); return host.slice(/\.(com|gov)\.vn$/.test(t.split('/')[0]!) ? -3 : -2).join('.') }

function judge(open: boolean) {
  if (last.value !== null) return
  const ok = open === !car.value.bad
  last.value = ok
  // Mỗi xe là một quyết định thật/giả: dùng chung phân tích d′ với bài học (dạng câu "domain").
  log({ mode: 'gac-cong', item: 'domain:' + car.value.text.slice(0, 30), kind: 'domain', scam: !!car.value.bad, correct: ok, rtMs: Date.now() - shownAt, trial: i.value + 1, hearts: hearts.value })
  if (ok) { right.value++; play('correct') } else { play('wrong'); if (open) hearts.value-- } // chặn nhầm xe thật không mất tim
  setTimeout(() => {
    last.value = null
    if (hearts.value <= 0 || i.value + 1 >= TOTAL) return finish()
    i.value++
    shownAt = Date.now()
  }, 1500)
}
const stars = computed(() => { const p = right.value / TOTAL; return hearts.value <= 0 ? 0 : p >= 1 ? 3 : p >= 0.8 ? 2 : p >= 0.6 ? 1 : 0 })
function finish() {
  done.value = true
  log({ type: 'session', mode: 'gac-cong', lesson: route.query.nut as string | undefined, outcome: stars.value >= 2 ? 'win' : 'lose', n: i.value + 1, right: right.value, score: stars.value, hearts: hearts.value })
  const id = route.query.nut as string | undefined
  if (stars.value >= 2) { state.value.xp += 10; if (id) state.value.done[id] = 1; play('done') } else play('lose')
}
</script>

<template>
  <div class="mini">
    <header class="bar">
      <NuxtLink to="/" class="x" aria-label="Thoát"><Icon name="close" :size="26" /></NuxtLink>
      <div class="track"><span class="fill" :style="{ width: (i / TOTAL) * 100 + '%' }" /></div>
      <span class="hearts"><Icon v-for="h in 3" :key="h" name="heart" :size="22" :class="{ lost: h > hearts }" /></span>
    </header>

    <div v-if="done" class="end pop">
      <Owl :mood="stars >= 2 ? 'happy' : 'sad'" :size="130" />
      <div class="stars"><Icon v-for="s in 3" :key="s" name="star" :size="46" :class="{ on: s <= stars }" /></div>
      <h1>{{ stars >= 2 ? 'Gác cổng giỏi lắm!' : 'Chưa đạt, thử lại nhé' }}</h1>
      <p>Đúng {{ right }}/{{ TOTAL }} xe. {{ stars >= 2 ? '+10 KN' : 'Cần từ 2 sao để mở rương.' }}</p>
      <p class="tip">Mẹo: đọc tên miền từ PHẢI sang TRÁI, bỏ qua phần sau dấu “/”.</p>
      <button v-if="stars < 2" class="btn shine" @click="$router.go(0)">Chơi lại</button>
      <NuxtLink to="/" class="btn" :class="{ ghost: stars < 2 }">Về lộ trình</NuxtLink>
    </div>

    <main v-else class="body">
      <h2>Gác cổng tên miền</h2>
      <p class="sub">Xe nào của chủ nhà thật thì mở cổng. Xe giả thì chặn.</p>
      <div class="book"><small>Sổ chủ nhà</small><span v-for="d in ['abcbank.com.vn', 'saovietbank.com.vn', 'honghabank.com.vn', 'shopvui.vn', 'dichvucong.gov.vn', 'vneid.gov.vn']" :key="d">{{ d }}</span></div>
      <div class="road">
        <div class="gate" :class="{ open: last === true && !car.bad, shut: last !== null && car.bad }"><i /><i /></div>
        <Transition name="drive" mode="out-in">
          <div :key="i" class="car" :class="last === null ? '' : last ? 'ok' : 'bad'">
            <svg viewBox="0 0 120 56" width="150"><rect x="6" y="20" width="108" height="24" rx="10" fill="var(--c2)" /><path d="M28 20l10-14h40l12 14z" fill="var(--c5)" /><path d="M41 10h16v10H35zM61 10h15l8 10H61z" fill="#dff3fa" /><circle cx="32" cy="46" r="9" fill="#24323a" /><circle cx="88" cy="46" r="9" fill="#24323a" /><circle cx="32" cy="46" r="4" fill="#cfd8dc" /><circle cx="88" cy="46" r="4" fill="#cfd8dc" /></svg>
            <span class="plate">{{ car.text }}</span>
            <small v-if="last !== null" class="why">{{ car.bad ? 'Xe giả! Nhà thật của nó là ' : 'Xe thật của ' }}<b>{{ real(car.text) }}</b></small>
          </div>
        </Transition>
      </div>
      <div class="row">
        <button class="btn red" :disabled="last !== null" @click="judge(false)"><Icon name="close" :size="22" /> Chặn</button>
        <button class="btn green" :disabled="last !== null" @click="judge(true)"><Icon name="check" :size="22" /> Mở cổng</button>
      </div>
    </main>
  </div>
</template>

<style scoped>
.mini { min-height: 100dvh; max-width: 640px; margin: 0 auto; display: flex; flex-direction: column; }
.bar { display: flex; align-items: center; gap: 14px; padding: max(12px, env(safe-area-inset-top)) 16px 8px; }
.x { color: var(--faint); display: grid; }
.track { position: relative; flex: 1; height: 16px; border-radius: 8px; background: var(--locked); overflow: hidden; }
.fill { position: absolute; inset: 0 auto 0 0; border-radius: 8px; background: var(--gold); transition: width 400ms var(--spring); }
.hearts { display: flex; color: #e5484d; } .hearts .lost { color: var(--locked); }
.body { flex: 1; display: flex; flex-direction: column; gap: 12px; padding: 12px 16px max(18px, env(safe-area-inset-bottom)); }
h2 { font-size: calc(22px * var(--k)); } .sub { margin: 0; color: var(--muted); font-size: calc(15px * var(--k)); }
.book { display: flex; flex-wrap: wrap; gap: 6px; padding: 10px 12px; border-radius: 16px; background: var(--card); border: 2px solid var(--border); }
.book small { width: 100%; color: var(--muted); font-size: calc(13px * var(--k)); }
.book span { padding: 3px 8px; border-radius: 8px; background: var(--surface); font: 700 calc(13px * var(--k)) ui-monospace, Menlo, monospace; }
.road { position: relative; flex: 1; min-height: 230px; display: grid; place-items: center; border-radius: 20px; background: linear-gradient(var(--surface) 62%, #56656d 62% 100%); overflow: hidden; }
.gate { position: absolute; right: 14px; bottom: 38%; top: 14%; width: 14px; border-radius: 6px; background: var(--brand); }
.gate i { position: absolute; right: 14px; top: 30%; width: 120px; height: 10px; border-radius: 5px; background: repeating-linear-gradient(90deg, #e5484d 0 16px, #fff 16px 32px); transform-origin: right center; transition: transform 500ms var(--spring); }
.gate i + i { display: none; }
.gate.open i { transform: rotate(80deg); }
.gate.shut i { animation: slam 400ms var(--spring); }
@keyframes slam { 40% { transform: rotate(-6deg) scaleX(1.05); } }
.car { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; padding: 0 12px; }
.car svg { animation: idle 0.5s ease-in-out infinite; }
@keyframes idle { 50% { transform: translateY(-2px); } }
.plate { max-width: 100%; padding: 8px 12px; border-radius: 10px; border: 3px solid #24323a; background: #fff; color: #111; font: 800 calc(16px * var(--k)) ui-monospace, Menlo, monospace; overflow-wrap: anywhere; }
.car.ok .plate { border-color: var(--green); background: var(--green-soft); } .car.bad .plate { border-color: var(--red); background: var(--red-soft); animation: shake 380ms var(--ease); }
.why { background: var(--card); border-radius: 10px; padding: 4px 10px; font-size: calc(14px * var(--k)); color: var(--text); }
.drive-enter-active { transition: transform 450ms var(--ease), opacity 200ms; } .drive-leave-active { transition: transform 300ms var(--ease), opacity 200ms; }
.drive-enter-from { transform: translateX(-120%); opacity: 0; } .drive-leave-to { transform: translateX(120%); opacity: 0; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .row .btn { min-height: 60px; font-size: calc(16px * var(--k)); }
.end { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px 16px; text-align: center; }
.end p { margin: 0; color: var(--muted); } .tip { padding: 10px 12px; border-radius: 14px; background: var(--brand-soft); color: var(--brand) !important; }
.stars { display: flex; gap: 6px; color: var(--locked); } .stars .on { color: var(--gold); animation: pop 500ms var(--spring) both; } .stars .on:nth-child(2) { animation-delay: 150ms; } .stars .on:nth-child(3) { animation-delay: 300ms; }
.end .btn { text-decoration: none; }
</style>
