<script setup lang="ts">
// Sân khấu của các màn thưởng: trời, mây xa, vật chính (slot hero, đặt theo % khung), mây tiền cảnh, rồi lời.
// Điện thoại: lời nằm trên dải mây dưới. Máy tính: lời bên trái, cảnh bên phải.
const props = defineProps<{ tone: 'rang' | 'chop' | 'hoang' | 'kho' | 'mua'; label: string; tall?: boolean }>() // tall: lời dài, cảnh nhường chỗ
const root = ref<HTMLElement | null>(null)
// rê chuột thì các lớp lệch nhau chút ít theo khoảng cách; máy chạm không có sự kiện này
function look(e: PointerEvent) {
  if (e.pointerType !== 'mouse' || !root.value) return
  root.value.style.setProperty('--px', String((e.clientX / innerWidth - 0.5) * 2))
  root.value.style.setProperty('--py', String((e.clientY / innerHeight - 0.5) * 2))
}
// [mây số, trái %, trên %, rộng vmax, lớp]
const CLOUDS = [[2, 29, 3, 11, 1], [1, 78, 7, 12, 1], [3, 44, 3, 10, 1], [3, 88, 46, 17, 2], [1, -5, 70, 18, 2], [2, 60, 66, 15, 2]]
</script>

<template>
  <div ref="root" class="rs" :class="[props.tone, { tall }]" role="dialog" aria-modal="true" :aria-label="label" @pointermove="look">
    <div class="scene" aria-hidden="true">
      <i class="halo" />
      <img class="feathers" src="/art/thuong/hao-quang.webp" alt="">
      <i v-for="([n, x, y, w, l], i) in CLOUDS" :key="i" class="cl" :class="`l${l}`" :style="{ '--m': `url(/art/may/${n}.webp)`, left: `${x}%`, top: `${y}%`, width: `${w}vmax`, '--i': i }" />
      <slot name="back" />
      <div class="hero"><slot name="hero" /></div>
      <i class="bank b1" /><i class="bank b2" />
      <slot name="front" />
    </div>
    <div class="say"><slot /></div>
    <div class="act"><slot name="act" /></div>
  </div>
</template>

<style scoped>
.rs { --px: 0; --py: 0; --S: min(116vw, 58dvh); --in: cubic-bezier(0.16, 1, 0.3, 1);
  position: fixed; inset: 0; z-index: 35; display: flex; flex-direction: column; justify-content: flex-end; color: #fff; text-align: center; overflow: hidden auto; overscroll-behavior: contain; background: var(--fg); animation: rs-in 260ms ease-out both; }
@keyframes rs-in { from { opacity: 0; } }
/* Mỗi tông: --a trên cao, --b giữa trời, --c chân trời, --mist mây xa, --mid và --fg hai lớp mây tiền cảnh ngược sáng */
.rang { --a: #1746b8; --b: #2f7bf0; --c: #8fd0ff; --lite: #fff0bf; --ring: #ffffff; --mist: #ffffff; --mid: #2458cf; --fg: #143a9c; }
.chop { --a: #1a0f52; --b: #3a1fa8; --c: #7a4dff; --lite: #a78bff; --ring: #b39bff; --mist: #8f74ff; --mid: #2c1a86; --fg: #1c1060; }
.hoang { --a: #2a1546; --b: #7a2458; --c: #ff8a4a; --lite: #ffd98c; --ring: #ffc46b; --mist: #ff9d6b; --mid: #4d1d4c; --fg: #301238; }
.kho { --a: #06394a; --b: #0b7f86; --c: #7be0c8; --lite: #ffe9a0; --ring: #e6fff4; --mist: #b8f5e4; --mid: #0a5a69; --fg: #063f4e; }
.mua { --a: #26334d; --b: #45587a; --c: #8ea3bf; --lite: #b9c9de; --ring: #dbe6f3; --mist: #aebfd6; --mid: #34456a; --fg: #22304d; }

.rs.tall { --S: min(92vw, 44dvh); --hy: 25dvh; --bh: 57dvh; }
.scene { position: fixed; inset: 0; overflow: hidden; background: linear-gradient(180deg, var(--a) 0, var(--b) 38%, var(--c) 74%); }
.halo { position: absolute; left: var(--hx, 50%); top: var(--hy, 36dvh); width: calc(var(--S) * 1.9); aspect-ratio: 1; border-radius: 50%; translate: -50% -50%;
  background: radial-gradient(closest-side, var(--lite) 0 33%, color-mix(in srgb, var(--ring) 34%, transparent) 33.3% 55%, color-mix(in srgb, var(--ring) 20%, transparent) 55.3% 78%, color-mix(in srgb, var(--ring) 9%, transparent) 78.3% 99.7%, transparent);
  animation: halo 1100ms var(--in) both; }
@keyframes halo { from { scale: 0.2; opacity: 0; } }
.cl { position: absolute; aspect-ratio: 640 / 289; background: var(--mist); -webkit-mask: var(--m) center / 100% 100% no-repeat; mask: var(--m) center / 100% 100% no-repeat; }
.l1 { opacity: 0.32; translate: calc(var(--px) * -6px) calc(var(--py) * -4px); animation: climb-1 1500ms var(--in) both; }
.l2 { opacity: 0.6; translate: calc(var(--px) * -16px) calc(var(--py) * -8px); animation: climb-2 1500ms var(--in) both; }
/* máy quay đi lên: lớp càng gần rơi càng nhanh */
@keyframes climb-1 { from { transform: translateY(-34vh); } }
@keyframes climb-2 { from { transform: translateY(-78vh); } }
.hero { position: absolute; left: var(--hx, 50%); top: var(--hy, 36dvh); width: var(--S); height: var(--S); margin: calc(var(--S) / -2) 0 0 calc(var(--S) / -2); translate: calc(var(--px) * -26px) calc(var(--py) * -12px); }
.feathers { position: absolute; left: var(--hx, 50%); top: var(--hy, 36dvh); width: calc(var(--S) * 1.75); translate: -50% -50%; opacity: 0.85; animation: turn 90s linear infinite; }
@keyframes turn { to { rotate: 360deg; } }
/* mặt nạ hai mảnh: mép mây ở trên, phần đặc kéo xuống đáy */
.bank { --bw: max(104%, 940px); position: absolute; left: 50%; bottom: 0; width: var(--bw); height: var(--bh, 40dvh); margin-left: calc(var(--bw) / -2); background: var(--t); animation: bank 1200ms var(--in) both;
  -webkit-mask: var(--m) 0 0 / 100% auto no-repeat, linear-gradient(#000, #000) 0 100% / 100% calc(100% - 200px) no-repeat; mask: var(--m) 0 0 / 100% auto no-repeat, linear-gradient(#000, #000) 0 100% / 100% calc(100% - 200px) no-repeat; }
.b1 { --t: var(--mid); --m: url(/art/thuong/may-1.webp); translate: calc(var(--px) * -34px) 0; }
.b2 { --t: var(--fg); --m: url(/art/thuong/may-2.webp); translate: calc(var(--px) * -48px) 0; height: calc(var(--bh, 40dvh) - 6dvh); animation-delay: 60ms; }
@keyframes bank { from { transform: translateY(-60vh); opacity: 0; } }

.say { position: relative; padding: 0 22px; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.act { position: relative; width: 100%; max-width: 460px; margin: 0 auto; padding: 22px 18px max(24px, env(safe-area-inset-bottom)); display: grid; gap: 12px; animation: rs-up 460ms var(--in) var(--act, 1500ms) both; }
.say :deep(h1) { margin: 0; color: #fff; font-size: calc(40px * var(--k)); line-height: 1.08; letter-spacing: -0.025em; text-wrap: balance; animation: rs-up 520ms var(--in) 1000ms both; }
.say :deep(p) { margin: 0; font-size: calc(19px * var(--k)); font-weight: 700; line-height: 1.4; color: rgba(255, 255, 255, 0.88); text-wrap: balance; animation: rs-up 520ms var(--in) 1100ms both; }
@keyframes rs-up { from { opacity: 0; transform: translateY(18px); } }

@media (min-width: 900px) and (min-height: 560px) {
  .rs, .rs.tall { --S: min(56vw, 84dvh); --hx: 69%; --hy: 47dvh; --bh: 28dvh; justify-content: center; text-align: left; padding: 0 0 6dvh max(5vw, calc(50vw - 660px)); }
  .scene { background: linear-gradient(100deg, var(--a) 0, var(--a) 18%, transparent 62%), linear-gradient(180deg, var(--a) 0, var(--b) 40%, var(--c) 84%); }
  .say { align-items: flex-start; width: min(40vw, 540px); padding: 0; gap: 16px; }
  .say :deep(h1) { font-size: calc(clamp(52px, 5.4vw, 84px) * (0.6 + 0.4 * var(--k))); }
  .say :deep(p) { font-size: calc(22px * var(--k)); }
  .act { max-width: 380px; margin: 0; padding: 34px 0 0; }
}
@media (prefers-reduced-motion: reduce) { .halo, .feathers, .cl, .bank, .act, .say :deep(*) { animation: none; } }
</style>
