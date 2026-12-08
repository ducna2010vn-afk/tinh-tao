<script lang="ts">
const HINT_GAP = 5 * 60_000
const hintAt = { t: 0 } // lần nhắc gần nhất, chung mọi chỗ đặt StatChips
</script>

<script setup lang="ts">
// Lửa chuỗi ngày và KN ở thanh trên. Bấm vào thì hiện bong bóng ngay dưới:
// lửa → số đóng băng, nút khôi phục chuỗi khi lỡ ngày; KN → level, số ×2 / ×3 kèm nút dùng.
import { freezeNeed, levelInfo, today, type ItemKind } from '~/utils/reward'
const { state, streakNow, boostLeft, boostX, now } = useStore()
const { use } = useRun()
const open = ref<'' | 'fire' | 'xp'>('')
const err = ref('')
const busy = ref(false)
const info = computed(() => levelInfo(state.value.xp))
const need = computed(() => freezeNeed(state.value, now.value))
// chuỗi đang chờ cứu: vừa đứt hôm nay (broke) hoặc chưa chơi từ hôm lỡ ngày
const lost = computed(() => (state.value.broke?.day === today(now.value) ? state.value.broke.prev : state.value.streak))
const left = computed(() => { const s = Math.ceil(boostLeft.value / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` })
// Bong bóng đặt ngay dưới nút vừa bấm, giữ trong màn hình; mũi nhọn chỉ đúng vào nút.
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

// Lời nhắc: có vật phẩm dùng được (đóng băng khi chuỗi đang chờ cứu; ×2/×3 khi chưa tăng KN) thì thỉnh thoảng
// hiện hộp nhỏ dưới biểu tượng vài giây. Chung cho cả trang (thanh trên và cột phải không nhắc cùng lúc), cách nhau 5 phút.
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
  if (!k || !el?.getBoundingClientRect().width) return // không có gì để nhắc, hoặc thanh này đang ẩn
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
// bong bóng nằm ở body (thoát khỏi thanh có làm mờ nền), nên chạm trong bong bóng cũng không đóng
const away = (e: Event) => { const t = e.target as Element; if (open.value && !root.value?.contains(t) && !t.closest?.('.bubble')) open.value = '' }
const close = () => { open.value = ''; hint.value = '' }
onMounted(() => { document.addEventListener('pointerdown', away); addEventListener('scroll', close, true); addEventListener('resize', close); setTimeout(tryHint, 2500); hintTimer = setInterval(tryHint, 30_000) })
onBeforeUnmount(() => { document.removeEventListener('pointerdown', away); removeEventListener('scroll', close, true); removeEventListener('resize', close); clearInterval(hintTimer) })
</script>

<template>
  <span ref="root" class="chips" @click.stop>
    <span class="wrap">
      <button type="button" ref="fireBtn" class="stat fire" :class="{ off: !streakNow, on: open === 'fire', nudge: hint === 'fire' }" :aria-expanded="open === 'fire'" :aria-label="`${streakNow} ngày liên tiếp`" @pointerdown="bump" @click="toggle('fire')"><span class="ico"><Icon name="flame" :size="17" /></span><b>{{ streakNow }}</b></button>
      <Teleport to="body"><Transition name="bub">
        <div v-if="open === 'fire'" class="bubble" :style="{ top: pos.top + 'px', left: pos.left + 'px', '--ax': pos.ax + 'px' }" role="dialog" aria-label="Chuỗi ngày">
          <p class="head"><Icon name="flame" :size="20" class="f" /><b>{{ streakNow }} ngày liên tiếp</b></p>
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
      <button type="button" ref="xpBtn" class="stat xp" :class="{ on: open === 'xp', nudge: hint === 'xp' }" :aria-expanded="open === 'xp'" :aria-label="`${state.xp} kinh nghiệm`" @pointerdown="bump" @click="toggle('xp')"><span class="ico"><Icon name="bolt" :size="17" /></span><b>{{ state.xp }}</b></button>
      <Teleport to="body"><Transition name="bub">
        <div v-if="open === 'xp'" class="bubble" :style="{ top: pos.top + 'px', left: pos.left + 'px', '--ax': pos.ax + 'px' }" role="dialog" aria-label="Kinh nghiệm và tăng KN">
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
/* Viên số: đĩa biểu tượng màu chuyển (sáng trên trái) + số đậm, viền và gờ dưới như nút; bấm thì lún xuống */
.stat { --c1: #ffb057; --c2: #f0590e; --ink: #c2410c; --tint: #fff1e6;
  display: inline-flex; align-items: center; gap: 7px; height: 38px; padding: 0 12px 0 4px; font: inherit; cursor: pointer;
  border: 2px solid color-mix(in srgb, var(--c2) 22%, var(--border)); border-radius: 999px;
  background: linear-gradient(180deg, var(--card), color-mix(in srgb, var(--tint) 70%, var(--card)));
  box-shadow: 0 3px 0 color-mix(in srgb, var(--c2) 22%, var(--border));
  transition: transform 120ms var(--ease), box-shadow 120ms var(--ease), border-color 160ms; }
.stat:hover, .stat.on { border-color: color-mix(in srgb, var(--c2) 45%, var(--border)); }
.stat:active { transform: translateY(2px); box-shadow: 0 1px 0 color-mix(in srgb, var(--c2) 22%, var(--border)); }
.stat b { font-weight: 900; font-size: calc(17px * var(--k)); color: var(--ink); font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
.ico { width: 28px; height: 28px; flex: none; display: grid; place-items: center; border-radius: 50%; color: #fff;
  background: radial-gradient(circle at 32% 28%, var(--c1), var(--c2) 72%);
  box-shadow: inset 0 -2px 0 rgba(0, 0, 0, 0.14), inset 0 2px 0 rgba(255, 255, 255, 0.35); }
.ico .icon { filter: drop-shadow(0 1px 0 rgba(0, 0, 0, 0.2)); }
.xp { --c1: #ffe27a; --c2: #e99a00; --ink: var(--gold-ink); --tint: #fff6d6; }
.fire.off { --c1: #d7e0e6; --c2: #a9b7c1; --ink: var(--faint); --tint: var(--surface); }
.fire:not(.off) .ico .icon { animation: flicker 1.6s ease-in-out infinite; transform-origin: 50% 90%; }
@keyframes flicker { 50% { transform: scaleY(1.1) rotate(-3deg); } }
@media (prefers-color-scheme: dark) { :root:not([data-mode='light']) .stat { --tint: var(--surface); } :root:not([data-mode='light']) .fire:not(.off) { --ink: #ffa14a; } }
:root[data-mode='dark'] .stat { --tint: var(--surface); }
:root[data-mode='dark'] .fire:not(.off) { --ink: #ffa14a; }
/* bong bóng như tin nhắn: mũi nhọn chỉ lên đúng biểu tượng vừa bấm */
.bubble { position: fixed; z-index: 30; width: min(300px, calc(100vw - 32px)); padding: 14px; border-radius: 18px; background: var(--card); border: 2px solid var(--border); box-shadow: 0 4px 0 var(--border), 0 16px 32px -14px rgba(0, 0, 0, 0.35); color: var(--ink); font-size: calc(15px * var(--k)); text-align: left; }
.bubble::before { content: ''; position: absolute; top: -9px; left: var(--ax); width: 14px; height: 14px; background: var(--card); border-left: 2px solid var(--border); border-top: 2px solid var(--border); rotate: 45deg; }
.head { display: flex; align-items: baseline; gap: 8px; margin: 0 0 10px; }
.head b { font-size: calc(18px * var(--k)); }
.head span { color: var(--muted); font-weight: 700; }
.head .f { color: #f97316; align-self: center; }
.track { display: block; height: 10px; border-radius: 99px; background: var(--border); overflow: hidden; }
.fill { display: block; height: 100%; background: var(--gold); border-radius: 99px; transition: width 400ms var(--ease); }
.sub { display: block; margin: 6px 0 10px; color: var(--muted); font-weight: 700; }
.row { display: grid; grid-template-columns: 40px 1fr auto; align-items: center; gap: 10px; padding: 8px 0; border-top: 2px solid var(--border); }
.row:has(.btn) { grid-template-columns: 40px 1fr auto auto; }
.txt { display: flex; flex-direction: column; min-width: 0; }
.txt small { color: var(--muted); font-weight: 600; }
.n { min-width: 28px; padding: 2px 8px; border-radius: 99px; text-align: center; font-weight: 900; color: var(--faint); background: var(--surface); font-variant-numeric: tabular-nums; }
.n.has { color: var(--gold-ink); background: color-mix(in srgb, var(--gold) 18%, var(--card)); }
.btn.small { padding: 6px 10px; font-size: calc(13px * var(--k)); min-height: 0; }
.use { width: 100%; margin-top: 4px; }
.err { margin: 8px 0 0; color: var(--red-ink); font-weight: 700; }
/* hộp nhắc: nhỏ, cùng kiểu bong bóng, bấm vào thì mở bong bóng đầy đủ */
.remind { position: fixed; z-index: 30; width: min(240px, calc(100vw - 32px)); display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 16px; border: 2px solid var(--gold); background: var(--card); box-shadow: 0 4px 0 var(--gold), 0 12px 24px -12px rgba(0, 0, 0, 0.35); color: var(--ink); font: inherit; font-weight: 800; font-size: calc(14px * var(--k)); text-align: left; cursor: pointer; }
.remind::before { content: ''; position: absolute; top: -9px; left: var(--ax); width: 14px; height: 14px; background: var(--card); border-left: 2px solid var(--gold); border-top: 2px solid var(--gold); rotate: 45deg; }
.stat.nudge { animation: nudge 900ms ease-in-out 3; border-color: var(--gold); background: var(--card); }
@keyframes nudge { 20% { transform: rotate(-10deg) scale(1.08); } 40% { transform: rotate(8deg) scale(1.08); } 60% { transform: rotate(-4deg); } }
.bub-enter-active { transition: opacity 180ms, transform 260ms cubic-bezier(0.34, 1.4, 0.64, 1); }
.bub-leave-active { transition: opacity 140ms, transform 140ms; }
.bub-enter-from, .bub-leave-to { opacity: 0; transform: translateY(-6px) scale(0.96); transform-origin: top left; }
</style>
