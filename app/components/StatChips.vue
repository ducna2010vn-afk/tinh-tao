<script lang="ts">
const HINT_GAP = 5 * 60_000
const hintAt = { t: 0 }
</script>

<script setup lang="ts">
import { freezeNeed, levelInfo, tierOf, today, type ItemKind } from '~/utils/reward'
const { state, streakNow, boostLeft, boostX, boostLabel: left, now } = useStore()
const { use } = useRun()
const open = ref<'' | 'fire' | 'xp'>('')
const err = ref('')
const busy = ref(false)
const info = computed(() => levelInfo(state.value.xp))
const need = computed(() => freezeNeed(state.value, now.value))
const lost = computed(() => (state.value.broke?.day === today(now.value) ? state.value.broke.prev : state.value.streak))
const pos = ref({ top: 0, left: 0, ax: 0 })
const fireBtn = ref<HTMLElement | null>(null), xpBtn = ref<HTMLElement | null>(null)
function place(el: HTMLElement, w: number) {
  const r = el.getBoundingClientRect(), left = Math.min(Math.max(8, r.left - 8), innerWidth - w - 8)
  pos.value = { top: r.bottom + 10, left, ax: r.left + r.width / 2 - left - 8 }
}
function toggle(k: 'fire' | 'xp') {
  err.value = ''; hint.value = ''
  open.value = open.value === k ? '' : k
  place((k === 'fire' ? fireBtn : xpBtn).value!, Math.min(300, innerWidth - 32))
}

const hint = ref<'' | 'fire' | 'xp'>('')
const hintText = computed(() => {
  if (hint.value === 'fire') return `Chuỗi ${lost.value} ngày đang chờ cứu. Bấm để dùng đóng băng.`
  const { x2, x3 } = state.value.inv
  return `Bạn có ${[x2 && `${x2} gói ×2`, x3 && `${x3} gói ×3`].filter(Boolean).join(' và ')} KN. Bấm để dùng.`
})
function tryHint() {
  if (open.value || hint.value || Date.now() - hintAt.t < HINT_GAP) return
  const inv = state.value.inv
  const k = need.value && inv.freeze >= need.value ? 'fire' : boostLeft.value <= 0 && inv.x2 + inv.x3 > 0 ? 'xp' : ''
  const el = k === 'fire' ? fireBtn.value : xpBtn.value
  if (!k || !el?.getBoundingClientRect().width) return
  hintAt.t = Date.now()
  place(el, Math.min(240, innerWidth - 32))
  hint.value = k
  setTimeout(() => { if (hint.value === k) hint.value = '' }, 6000)
}
let hintTimer: ReturnType<typeof setInterval> | undefined
async function act(what: ItemKind) {
  busy.value = true; err.value = ''
  try { await use(what); if (what === 'freeze') open.value = '' } catch (e: any) { err.value = e.message } finally { busy.value = false }
}
const root = ref<HTMLElement | null>(null)
const away = (e: Event) => { const t = e.target as Element; if (open.value && !root.value?.contains(t) && !t.closest?.('.bubble')) open.value = '' }
const close = () => { open.value = ''; hint.value = '' }
onMounted(() => { document.addEventListener('pointerdown', away); addEventListener('scroll', close, true); addEventListener('resize', close); setTimeout(tryHint, 2500); hintTimer = setInterval(tryHint, 30_000) })
onBeforeUnmount(() => { document.removeEventListener('pointerdown', away); removeEventListener('scroll', close, true); removeEventListener('resize', close); clearInterval(hintTimer) })
</script>

<template>
  <span ref="root" class="chips" @click.stop>
    <span class="wrap">
      <button type="button" ref="fireBtn" class="stat fire" :class="{ off: !streakNow, on: open === 'fire', nudge: hint === 'fire' }" :aria-expanded="open === 'fire'" :aria-label="`${streakNow} ngày liên tiếp`" @pointerdown="bump" @click="toggle('fire')"><Art :name="streakNow ? 'flame' : 'flameoff'" :size="34" /><b>{{ streakNow }}</b></button>
      <Teleport to="body"><Transition name="bub">
        <div v-if="open === 'fire'" class="bubble" :style="{ top: pos.top + 'px', left: pos.left + 'px', '--ax': pos.ax + 'px' }" role="dialog" aria-label="Chuỗi ngày">
          <div class="hd hot" aria-hidden="true"><img src="/art/thuong/lua.webp" alt=""><span class="digits"><img v-for="(d, i) in String(streakNow)" :key="i" :src="`/art/so/${d}.webp`" alt=""></span></div>
          <p class="head"><b>{{ streakNow }} ngày liên tiếp</b></p>
          <div class="row">
            <BoostIcon kind="freeze" :size="40" />
            <span class="txt"><b>Đóng băng chuỗi</b><small v-if="need">Lỡ {{ need }} ngày, chuỗi {{ lost }} ngày đang chờ cứu. Cần {{ need }}.</small><small v-else>Giữ chuỗi khi lỡ một ngày.</small></span>
            <span class="n" :class="{ has: state.inv.freeze }">{{ state.inv.freeze }}</span>
          </div>
          <button class="btn small use" :disabled="busy || !need || state.inv.freeze < need" @click="act('freeze')">Sử dụng</button>
          <p v-if="err" class="err">{{ err }}</p>
        </div>
      </Transition></Teleport>
    </span>
    <span class="wrap">
      <button type="button" ref="xpBtn" class="stat xp" :class="{ on: open === 'xp', nudge: hint === 'xp' }" :aria-expanded="open === 'xp'" :aria-label="`${state.xp} kinh nghiệm`" @pointerdown="bump" @click="toggle('xp')"><Art name="bolt" :size="34" /><b>{{ state.xp }}</b></button>
      <Teleport to="body"><Transition name="bub">
        <div v-if="open === 'xp'" class="bubble" :style="{ top: pos.top + 'px', left: pos.left + 'px', '--ax': pos.ax + 'px' }" role="dialog" aria-label="Kinh nghiệm và tăng KN">
          <div class="hd lvl" aria-hidden="true"><img :src="`/art/thuong/huy-${tierOf(info.level)}.webp`" alt=""><span class="digits"><img v-for="(d, i) in String(info.level)" :key="i" :src="`/art/so/${d}.webp`" alt=""></span></div>
          <p class="head"><b>Level {{ info.level }}</b><span>{{ info.title }}</span></p>
          <span class="track"><span class="fill" :style="{ width: (info.max ? 100 : (info.cur / info.need) * 100) + '%' }" /></span>
          <small class="sub">{{ info.max ? 'Level tối đa' : `Còn ${info.toNext} KN lên level ${info.level + 1}` }}</small>
          <div v-for="k in (['x2', 'x3'] as const)" :key="k" class="row">
            <BoostIcon :kind="k" :size="40" />
            <span class="txt"><b>{{ k === 'x2' ? 'Nhân đôi' : 'Nhân ba' }}</b><small>{{ boostLeft > 0 && boostX === (k === 'x2' ? 2 : 3) ? `Đang chạy, còn ${left}` : 'KN, 10 phút' }}</small></span>
            <span class="n" :class="{ has: state.inv[k] }">{{ state.inv[k] }}</span>
            <button class="btn small" :disabled="busy || state.inv[k] < 1 || boostLeft > 0" @click="act(k)">Sử dụng</button>
          </div>
          <p v-if="err" class="err">{{ err }}</p>
        </div>
      </Transition></Teleport>
    </span>
    <LangSwitch />
    <BoostChip />
    <Teleport to="body"><Transition name="bub">
      <button v-if="hint" type="button" class="remind" :style="{ top: pos.top + 'px', left: pos.left + 'px', '--ax': pos.ax + 'px' }" @click="toggle(hint)">
        <BoostIcon :kind="hint === 'fire' ? 'freeze' : state.inv.x3 && !state.inv.x2 ? 'x3' : 'x2'" :size="30" />{{ hintText }}
      </button>
    </Transition></Teleport>
  </span>
</template>

<style scoped>
.chips { display: inline-flex; align-items: center; gap: 10px; }
.stat { --ink: var(--text);
  display: inline-flex; align-items: center; gap: 4px; min-height: 50px; padding: 0 15px 0 8px; font: inherit; cursor: pointer;
  border: 0; border-radius: 18px; background: var(--card); box-shadow: inset 0 1.5px 0 var(--lit), 0 5px 0 var(--edge), 0 12px 16px -10px var(--sh); margin-bottom: 5px;
  transition: transform 90ms var(--ease), box-shadow 90ms var(--ease), background-color 140ms; }
.stat:hover, .stat.on { background: var(--surface); }
.stat:active { transform: translateY(5px); box-shadow: 0 0 0 var(--edge); }
.stat .art { margin: -4px 0; transition: transform 320ms var(--spring); }
.stat:hover .art { transform: scale(1.14) rotate(-6deg); }
.fire:not(.off) .art { transform-origin: 50% 90%; animation: flick 1.5s ease-in-out infinite; }
@keyframes flick { 0%, 100% { transform: scale(1) rotate(-1.5deg); } 40% { transform: scale(0.97, 1.06) rotate(1.5deg); } 70% { transform: scale(1.03, 0.97); } }
.stat b { font-weight: 900; font-size: calc(20px * var(--k)); color: var(--ink); font-variant-numeric: tabular-nums; }
.xp { --ink: var(--gold-ink); }
.fire { --ink: var(--flame-ink); }
.fire.off { --ink: var(--muted); }
.bubble { position: fixed; z-index: 30; width: min(300px, calc(100vw - 32px)); padding: 14px; border-radius: 24px; background: var(--card); box-shadow: var(--float), 0 20px 44px -12px var(--sh); color: var(--text); font-size: calc(17px * var(--k)); text-align: left; }
.bubble::before { content: ''; position: absolute; top: -6px; left: var(--ax); width: 14px; height: 14px; background: var(--card); border-top-left-radius: 4px; rotate: 45deg; }
.head { display: flex; align-items: baseline; gap: 8px; margin: 0 0 10px; }
.head b { font-size: calc(18px * var(--k)); }
.head span { color: var(--muted); font-weight: 700; }
/* đầu bong bóng: dải trời cùng họ với màn thưởng, vật chính nhô lên khỏi mép */
.hd { position: relative; height: 92px; margin: -6px -6px 14px; border-radius: 18px; background: radial-gradient(circle at 27% 46%, var(--l1) 0 44px, var(--l2) 44.6px 74px, var(--l3) 74.6px 112px, transparent 112.6px), var(--sk); }
.hot { --sk: #7a2458; --l1: #ffd98c; --l2: #c9593f; --l3: #953350; } .lvl { --sk: #1c55c9; --l1: #fff0bf; --l2: #4f8df2; --l3: #326fe0; }
.hd > img { position: absolute; left: 27%; bottom: 2px; height: 102px; translate: -50% 0; transform-origin: 50% 96%; animation: hd-in 460ms var(--spring) both; }
.lvl > img { height: 112px; bottom: -14px; }
.digits { position: absolute; right: 8%; top: 50%; width: 50%; height: 88px; translate: 0 -50%; display: flex; justify-content: center; }
.digits img { height: 100%; margin: 0 -11px; animation: hd-in 460ms var(--spring) 80ms both; }
@keyframes hd-in { from { transform: scale(0.6); opacity: 0; } }
.track { display: block; height: 10px; border-radius: 99px; background: var(--border); overflow: hidden; }
.fill { display: block; height: 100%; background: var(--gold); border-radius: 99px; transition: width 400ms var(--ease); }
.sub { display: block; margin: 6px 0 10px; color: var(--muted); font-weight: 700; }
.row { display: grid; grid-template-columns: 40px 1fr auto; align-items: center; gap: 10px; padding: 8px 0; border-top: 2px solid var(--border); }
.row:has(.btn) { grid-template-columns: 40px 1fr auto auto; }
.txt { display: flex; flex-direction: column; min-width: 0; }
.txt small { color: var(--muted); font-weight: 600; }
.n { min-width: 28px; padding: 2px 8px; border-radius: 99px; text-align: center; font-weight: 900; color: var(--faint); background: var(--surface); font-variant-numeric: tabular-nums; }
.n.has { color: var(--gold-ink); background: color-mix(in srgb, var(--gold) 18%, var(--card)); }
.btn.small { padding: 6px 10px; font-size: calc(15px * var(--k)); min-height: 0; }
.use { width: 100%; margin-top: 4px; }
.err { margin: 8px 0 0; color: var(--red-ink); font-weight: 700; }
.remind { position: fixed; z-index: 30; width: min(240px, calc(100vw - 32px)); display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 16px; border: 2px solid var(--gold); background: var(--card); color: var(--text); font: inherit; font-weight: 700; font-size: calc(17px * var(--k)); text-align: left; cursor: pointer; }
.remind::before { content: ''; position: absolute; top: -9px; left: var(--ax); width: 14px; height: 14px; background: var(--card); border-left: 2px solid var(--gold); border-top: 2px solid var(--gold); rotate: 45deg; }
@media (max-width: 339px) { .chips { gap: 6px; } .stat { padding-inline: 8px; } }
.stat.nudge { animation: nudge 900ms ease-in-out 3; background: var(--gold-soft); }
@keyframes nudge { 20% { transform: rotate(-10deg) scale(1.08); } 40% { transform: rotate(8deg) scale(1.08); } 60% { transform: rotate(-4deg); } }
.bub-enter-active { transition: opacity 180ms, transform 260ms cubic-bezier(0.34, 1.4, 0.64, 1); }
.bub-leave-active { transition: opacity 140ms, transform 140ms; }
.bub-enter-from, .bub-leave-to { opacity: 0; transform: translateY(-6px) scale(0.96); transform-origin: top left; }
@media (prefers-reduced-motion: reduce) { .hd img { animation: none !important; } }
</style>
