<script setup lang="ts">
import { Rive, RuntimeLoader, Layout, Fit, Alignment } from '@rive-app/canvas-lite'
import wasmUrl from '@rive-app/canvas-lite/rive.wasm?url'
// Bác Cú vẽ bằng Rive (public/owl.riv, tạo bởi scripts/make-owl-riv.mjs): máy trạng thái "Owl" có số mood và kích hoạt poke.
// SVG là bản dự phòng: hiện trong lúc tải hoặc khi trình duyệt không chạy được Rive.
const props = defineProps<{ mood?: 'idle' | 'happy' | 'sad'; size?: number }>()
const { play } = useSound()
RuntimeLoader.setWasmUrl(wasmUrl)
Rive.suppressDeprecationWarnings = ['state-machine-inputs'] // máy trạng thái tự tạo dùng input, chưa dùng data binding
const MOOD = { idle: 0, happy: 1, sad: 2 }
const canvas = ref<HTMLCanvasElement | null>(null)
const ready = ref(false)
let rive: Rive | null = null
const inputs: Record<string, any> = {}
onMounted(() => {
  if (!canvas.value) return
  rive = new Rive({
    src: '/owl.riv', canvas: canvas.value, stateMachine: 'Owl', autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
    onLoad: () => {
      if (!rive) return
      rive.resizeDrawingSurfaceToCanvas()
      for (const i of rive.stateMachineInputs('Owl') ?? []) inputs[i.name] = i
      if (inputs.mood) inputs.mood.value = MOOD[props.mood ?? 'idle']
      ready.value = true
    },
  })
})
watch(() => props.mood, m => { if (inputs.mood) inputs.mood.value = MOOD[m ?? 'idle'] })
watch(() => props.size, () => nextTick(() => rive?.resizeDrawingSurfaceToCanvas()))
onBeforeUnmount(() => { rive?.cleanup(); rive = null })
// Chạm vào bác Cú ở đâu cũng có phản ứng: kêu, xoay nhảy, nháy mắt.
const poked = ref(false)
function poke() {
  if (poked.value) return
  poked.value = true
  play('hoot')
  inputs.poke?.fire()
  setTimeout(() => (poked.value = false), 800)
}
</script>

<template>
  <span class="owlbox" :style="{ width: (size ?? 96) + 'px', height: (size ?? 96) + 'px' }" @click="poke">
  <canvas ref="canvas" class="rive" :class="{ on: ready }" aria-hidden="true" />
  <svg v-show="!ready" :width="size ?? 96" :height="size ?? 96" viewBox="0 0 120 120" class="owl" :class="[mood ?? 'idle', { poked }]" aria-hidden="true">
    <ellipse cx="60" cy="113" rx="26" ry="4.5" class="shadow" />
    <g class="body">
      <!-- chân -->
      <rect x="40" y="100" width="16" height="10" rx="5" fill="#ff9600" /><rect x="64" y="100" width="16" height="10" rx="5" fill="#ff9600" />
      <!-- cánh -->
      <path class="wing l" d="M22 56c-12 4-14 26-4 36 6-2 12-10 14-20z" fill="#0a6f8c" />
      <path class="wing r" d="M98 56c12 4 14 26 4 36-6-2-12-10-14-20z" fill="#0a6f8c" />
      <!-- thân: một khối tròn mập, hai chỏm tai liền thân -->
      <path d="M20 46c0-10 2-22 6-32 8 2 14 7 18 12h32c4-5 10-10 18-12 4 10 6 22 6 32v26c0 22-16 34-40 34S20 94 20 72z" fill="#1cb0d4" />
      <!-- bóng phẳng nửa dưới -->
      <path d="M20 70v2c0 22 16 34 40 34s40-12 40-34v-2c-6 14-20 22-40 22S26 84 20 70z" fill="#1596b8" />
      <!-- bụng -->
      <path d="M38 78c0-10 10-16 22-16s22 6 22 16-10 20-22 20-22-10-22-20z" fill="#b8eaf5" />
      <path d="M50 76h7M63 76h7M56 85h8" stroke="#7fd0e3" stroke-width="3.5" stroke-linecap="round" />
      <g class="head">
        <!-- mặt nạ mắt -->
        <path d="M24 50c0-12 9-20 20-20 7 0 13 3 16 9 3-6 9-9 16-9 11 0 20 8 20 20s-9 20-20 20c-7 0-13-3-16-9-3 6-9 9-16 9-11 0-20-8-20-20z" fill="#0d85a6" />
        <path class="brow l" d="M32 30q10-5 20 1" stroke="#0a5870" stroke-width="5" fill="none" stroke-linecap="round" />
        <path class="brow r" d="M68 31q10-6 20-1" stroke="#0a5870" stroke-width="5" fill="none" stroke-linecap="round" />
        <g class="eyes">
          <circle cx="44" cy="50" r="15" fill="#fff" />
          <circle cx="76" cy="50" r="15" fill="#fff" />
          <g class="pupils">
            <circle cx="46" cy="52" r="8" fill="#24323a" />
            <circle cx="74" cy="52" r="8" fill="#24323a" />
            <circle cx="49" cy="48.500" r="3" fill="#fff" />
            <circle cx="77" cy="48.500" r="3" fill="#fff" />
          </g>
        </g>
        <path d="M52 60h16c0 7-4 12-8 12s-8-5-8-12z" fill="#ffc800" />
        <path d="M52 60h16c0 3-1 5-2 7H54c-1-2-2-4-2-7z" fill="#ff9600" />
      </g>
    </g>
  </svg>
  </span>
</template>

<style scoped>
.owlbox { position: relative; display: inline-block; flex: none; cursor: pointer; vertical-align: middle; }
/* artboard 140×140 chứa hình 120×120 lệch (10, 18): canvas tràn ra ngoài khung để còn chỗ nhảy */
.rive { position: absolute; left: calc(-10% / 1.2); top: calc(-18% / 1.2); width: calc(100% * 140 / 120); height: calc(100% * 140 / 120); pointer-events: none; opacity: 0; }
.rive.on { opacity: 1; }
.owl { overflow: visible; cursor: pointer; }
.poked .body { animation: poke 0.8s var(--spring) !important; }
.poked .eyes { animation: wink 0.8s ease-in-out !important; }
@keyframes poke { 30% { transform: translateY(-18px) rotate(-12deg) scale(1.05); } 60% { transform: translateY(-6px) rotate(10deg); } 85% { transform: scale(1.06, 0.94); } }
@keyframes wink { 20%, 40% { transform: scaleY(0.1); } }
.shadow { fill: rgba(11, 59, 64, 0.12); transform-origin: 60px 113px; }
.body, .head, .wing, .brow, .pupils { transform-box: view-box; }
.body { transform-origin: 60px 108px; }
.head { transform-origin: 60px 60px; }
.wing.l { transform-origin: 30px 60px; } .wing.r { transform-origin: 90px 60px; }
.eyes { transform-origin: 60px 52px; animation: blink 4.8s infinite; }
.idle .body { animation: breathe 3.4s ease-in-out infinite; }
.idle .head { animation: tilt 6s ease-in-out infinite; }
.idle .wing.l { animation: flapL 3.4s ease-in-out infinite; } .idle .wing.r { animation: flapR 3.4s ease-in-out infinite; }
.happy .body { animation: hop 0.7s var(--spring) 3; }
.happy .shadow { animation: squash 0.7s var(--spring) 3; }
.happy .wing.l { animation: flapL 0.23s ease-in-out 9; } .happy .wing.r { animation: flapR 0.23s ease-in-out 9; }
.happy .brow { transform: translateY(-3px); }
.sad .body { animation: droop 0.6s var(--ease) forwards; }
.sad .brow.l { transform: rotate(14deg) translateY(2px); transform-origin: 41px 38px; }
.sad .brow.r { transform: rotate(-14deg) translateY(2px); transform-origin: 79px 38px; }
.sad .pupils { transform: translateY(3px); }
.brow, .pupils { transition: transform 300ms var(--ease); }
@keyframes breathe { 50% { transform: scale(1.025, 0.985); } }
@keyframes tilt { 0%, 70%, 100% { transform: rotate(0); } 78% { transform: rotate(-7deg); } 88% { transform: rotate(5deg); } }
@keyframes flapL { 50% { transform: rotate(-14deg); } }
@keyframes flapR { 50% { transform: rotate(14deg); } }
@keyframes hop { 40% { transform: translateY(-16px) scale(0.97, 1.04); } 80% { transform: translateY(0) scale(1.04, 0.96); } }
@keyframes squash { 40% { transform: scale(0.7); opacity: 0.6; } }
@keyframes droop { to { transform: translateY(3px) scale(1.02, 0.95); } }
@keyframes blink { 0%, 93%, 100% { transform: scaleY(1); } 95% { transform: scaleY(0.08); } }
</style>
