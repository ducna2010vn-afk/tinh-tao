<script setup lang="ts">
// Bác Cú: chớp mắt, thở, nghiêng đầu; vui thì nhảy và vỗ cánh, buồn thì cụp mày.
defineProps<{ mood?: 'idle' | 'happy' | 'sad'; size?: number }>()
const uid = useId()
const { play } = useSound()
// Chạm vào bác Cú ở đâu cũng có phản ứng: kêu, xoay nhảy, nháy mắt.
const poked = ref(false)
function poke() {
  if (poked.value) return
  poked.value = true
  play('hoot')
  setTimeout(() => (poked.value = false), 800)
}
</script>

<template>
  <svg :width="size ?? 96" :height="size ?? 96" viewBox="0 0 120 120" class="owl" :class="[mood ?? 'idle', { poked }]" aria-hidden="true" @click="poke">
    <defs>
      <linearGradient :id="`b${uid}`" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1596b5" /><stop offset="1" stop-color="#0b5f75" /></linearGradient>
      <linearGradient :id="`w${uid}`" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e7490" /><stop offset="1" stop-color="#094c5e" /></linearGradient>
      <radialGradient :id="`t${uid}`" cx="0.5" cy="0.35" r="0.7"><stop offset="0" stop-color="#d9f4f6" /><stop offset="1" stop-color="#8fd3db" /></radialGradient>
    </defs>
    <ellipse cx="60" cy="113" rx="26" ry="4.5" class="shadow" />
    <g class="body">
      <!-- chân -->
      <path d="M46 102c-3 4 0 6 3 4l3-3 3 3c3 2 6 0 3-4zM66 102c-3 4 0 6 3 4l3-3 3 3c3 2 6 0 3-4z" fill="#ffb020" />
      <!-- thân -->
      <path d="M22 40 26 14l16 15q18-6 36 0l16-15 4 26q8 16 4 36-6 30-38 30T18 76q-4-20 4-36z" :fill="`url(#b${uid})`" />
      <!-- cánh -->
      <path class="wing l" d="M24 58c-9 6-11 22-4 32 3-9 8-15 13-18z" :fill="`url(#w${uid})`" />
      <path class="wing r" d="M96 58c9 6 11 22 4 32-3-9-8-15-13-18z" :fill="`url(#w${uid})`" />
      <!-- bụng -->
      <ellipse cx="60" cy="82" rx="24" ry="19" :fill="`url(#t${uid})`" />
      <path d="M50 76q3 3 6 0M60 80q3 3 6 0M54 87q3 3 6 0M64 72q3 3 6 0" stroke="#5fb7c2" stroke-width="2" fill="none" stroke-linecap="round" />
      <g class="head">
        <!-- mày -->
        <path class="brow l" d="M30 38q10-6 22 0" stroke="#08404e" stroke-width="4" fill="none" stroke-linecap="round" />
        <path class="brow r" d="M68 38q12-6 22 0" stroke="#08404e" stroke-width="4" fill="none" stroke-linecap="round" />
        <g class="eyes">
          <circle cx="42" cy="52" r="15" fill="#fff" />
          <circle cx="78" cy="52" r="15" fill="#fff" />
          <g class="pupils">
            <circle cx="44" cy="54" r="7.5" fill="#0b3b40" />
            <circle cx="76" cy="54" r="7.5" fill="#0b3b40" />
            <circle cx="47" cy="50.5" r="2.6" fill="#fff" />
            <circle cx="79" cy="50.5" r="2.6" fill="#fff" />
          </g>
        </g>
        <path d="M54 64h12l-6 9z" fill="#ffb020" />
        <path d="M56 64h8l-4 5z" fill="#ffd27a" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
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
