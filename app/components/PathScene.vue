<script setup lang="ts">
// Cảnh minh họa động trang trí lộ trình; màu nhấn lấy từ màu chương (--c).
const props = defineProps<{ name: string; size?: number }>()
const { play } = useSound()
// Chạm vào cảnh: nảy kiểu thạch, bung tia sáng, chuyển động nhanh lên, kèm âm riêng.
const SOUND: Record<string, 'ring' | 'coin' | 'pop' | 'chirp'> = { phone: 'ring', piggy: 'coin', coins: 'coin' }
const boom = ref(false)
function poke() {
  if (boom.value) return
  boom.value = true
  play(SOUND[props.name] ?? 'pop')
  setTimeout(() => (boom.value = false), 900)
}
</script>

<template>
  <svg :width="size ?? 110" :height="size ?? 110" viewBox="0 0 120 120" class="scene" :class="[name, { boom }]" aria-hidden="true" focusable="false" @click.stop="poke">
    <g v-if="boom" class="burst"><circle v-for="k in 8" :key="k" cx="60" cy="60" r="4" :style="{ '--a': `${k * 45}deg` }" /></g>
    <ellipse cx="60" cy="110" rx="34" ry="5" class="shadow" />
    <!-- Hình vẽ sinh từ scripts/scenes.mjs (2D phẳng, hai tông, cùng bảng màu với vẹt Ớt) -->
    <g v-if="name === 'house'">
      <circle class="smoke s1" cx="86" cy="22" r="6" fill="#dfe9ee"/><circle class="smoke s2" cx="86" cy="22" r="5" fill="#dfe9ee"/><circle class="smoke s3" cx="86" cy="22" r="4" fill="#dfe9ee"/>
      <rect x="80" y="26" width="12" height="22" rx="3" fill="#b5523b"/><rect x="78" y="24" width="16" height="6" rx="3" fill="#8f3f2e"/>
      <circle cx="18" cy="96" r="12" fill="#58c27d"/><circle cx="28" cy="100" r="9" fill="#46a96a"/><circle cx="104" cy="98" r="10" fill="#58c27d"/>
      <rect x="24" y="56" width="72" height="50" rx="6" fill="#fff3df"/><rect x="74" y="56" width="22" height="50" rx="6" fill="#f6e2c2"/>
      <path d="M14 60 L60 22 L106 60 C108 62 106 66 102 66 L18 66 C14 66 12 62 14 60 Z" fill="#ef5b3f"/><path d="M60 22 L106 60 C108 62 106 66 102 66 L80 66 Z" fill="#d1452d"/>
      <path d="M30 56 L60 31" stroke="#ff8a6e" stroke-width="4" stroke-linecap="round"/>
      <rect x="50" y="78" width="20" height="28" rx="10" fill="#0e7490"/><rect x="50" y="92" width="20" height="14" fill="#0b5f77"/><circle cx="65" cy="92" r="2" fill="#ffd35b"/>
      <rect class="win" x="31" y="72" width="14" height="14" rx="4" fill="#ffd35b"/><rect class="win w2" x="76" y="72" width="14" height="14" rx="4" fill="#ffd35b"/>
      <path d="M38 72 v14 M31 79 h14 M83 72 v14 M76 79 h14" stroke="#f0b429" stroke-width="2"/>
    </g>
    <g v-else-if="name === 'phone'">
      <path class="wave w1" d="M88 34a24 24 0 0 1 0 34" stroke="#2bb3a3" stroke-width="5" fill="none" stroke-linecap="round"/><path class="wave w2" d="M97 26a36 36 0 0 1 0 50" stroke="#2bb3a3" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.6"/>
      <path class="wave w1" d="M32 34a24 24 0 0 0 0 34" stroke="#2bb3a3" stroke-width="5" fill="none" stroke-linecap="round"/><path class="wave w2" d="M23 26a36 36 0 0 0 0 50" stroke="#2bb3a3" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.6"/>
      <g class="shake">
      <rect x="38" y="14" width="44" height="80" rx="11" fill="#1f2a44"/><rect x="38" y="14" width="22" height="80" rx="11" fill="#2a3858"/>
      <rect x="43" y="23" width="34" height="58" rx="6" fill="#bfe9ff"/><path d="M43 60 L77 40 L77 75 C77 78 75 81 72 81 L48 81 C45 81 43 78 43 75 Z" fill="#9fd9f6"/>
      <circle cx="60" cy="48" r="10" fill="#2bb3a3"/><path d="M55 44 c2 6 5 9 10 10 l2 -3 -3 -2 -2 2 c-2 -1 -4 -3 -5 -5 l2 -2 -2 -3 z" fill="#fff"/>
      <rect x="52" y="86" width="16" height="3" rx="1.5" fill="#566585"/>
      </g>
      <g class="badge"><circle cx="80" cy="16" r="10" fill="#ef4444"/><rect x="78.5" y="9" width="3" height="9" rx="1.5" fill="#fff"/><circle cx="80" cy="22" r="1.8" fill="#fff"/></g>
    </g>
    <g v-else-if="name === 'piggy'">
      <g class="coin drop"><circle cx="62" cy="18" r="10" fill="#ffc83d"/><circle cx="62" cy="18" r="6" fill="#f5a201"/><rect x="60.5" y="13" width="3" height="10" rx="1.5" fill="#ffe08a"/></g>
      <g class="bob">
      <rect x="34" y="88" width="12" height="16" rx="5" fill="#e9738e"/><rect x="74" y="88" width="12" height="16" rx="5" fill="#e9738e"/>
      <ellipse cx="60" cy="70" rx="38" ry="30" fill="#ff9fb4"/><path d="M22 72 C24 90 40 100 60 100 C80 100 96 90 98 72 C92 84 78 90 60 90 C42 90 28 84 22 72 Z" fill="#f2849d"/>
      <path d="M40 46 L36 30 L52 40 Z" fill="#f2849d"/><path d="M72 42 L84 30 L82 48 Z" fill="#f2849d"/>
      <ellipse cx="94" cy="70" rx="10" ry="9" fill="#ffb8c8"/><circle cx="91" cy="69" r="2" fill="#c45a72"/><circle cx="97" cy="69" r="2" fill="#c45a72"/>
      <circle cx="78" cy="60" r="3.5" fill="#3a2b31"/><circle cx="79" cy="58.8" r="1.2" fill="#fff"/>
      <rect x="50" y="44" width="20" height="5" rx="2.5" fill="#c45a72"/>
      <path d="M30 56 q8 -10 20 -10" stroke="#ffc6d3" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M22 70 q-10 -2 -8 -10" stroke="#f2849d" stroke-width="4" fill="none" stroke-linecap="round"/>
      </g>
    </g>
    <g v-else-if="name === 'parcel'">
      <path class="tw t1" transform="translate(20 30) scale(1)" d="M0 -8 C1 -2 2 -1 8 0 C2 1 1 2 0 8 C-1 2 -2 1 -8 0 C-2 -1 -1 -2 0 -8 Z" fill="#ffd35b"/><path class="tw t2" transform="translate(100 24) scale(0.7)" d="M0 -8 C1 -2 2 -1 8 0 C2 1 1 2 0 8 C-1 2 -2 1 -8 0 C-2 -1 -1 -2 0 -8 Z" fill="#ffd35b"/>
      <g class="squash">
      <path d="M22 48 L60 34 L98 48 L60 62 Z" fill="#f2c487"/>
      <path d="M22 48 L60 62 L60 104 L22 90 Z" fill="#e9a95c"/><path d="M60 62 L98 48 L98 90 L60 104 Z" fill="#d58f43"/>
      <path d="M41 41 L79 55 L79 70 L72 67 L72 58 L34 44 Z" fill="#fff3df" opacity="0.9"/>
      <rect x="30" y="72" width="20" height="13" rx="3" fill="#fff" transform="skewY(20) translate(0 -14)"/>
      </g>
    </g>
    <g v-else-if="name === 'chat'">
      <g class="pop1"><rect x="8" y="20" width="70" height="44" rx="18" fill="#3b82c4"/><rect x="8" y="20" width="70" height="22" rx="18" fill="#4a93d6"/><path d="M22 60 L16 74 L34 62 Z" fill="#3b82c4"/>
      <circle class="dot d1" cx="29" cy="42" r="5" fill="#fff"/><circle class="dot d2" cx="43" cy="42" r="5" fill="#fff"/><circle class="dot d3" cx="57" cy="42" r="5" fill="#fff"/></g>
      <g class="pop2"><path d="M98 94 L110 106 L86 96 Z" fill="#cfdee6"/><rect x="44" y="60" width="68" height="38" rx="16" fill="#cfdee6"/><rect x="44" y="60" width="68" height="34" rx="16" fill="#e8f1f5"/>
      <rect x="56" y="72" width="34" height="5" rx="2.5" fill="#9fb6c3"/><rect x="56" y="82" width="22" height="5" rx="2.5" fill="#9fb6c3"/></g>
    </g>
    <g v-else-if="name === 'shield'">
      <circle class="glow" cx="60" cy="58" r="42" fill="#2bb3a3" opacity="0.15"/>
      <path class="tw t1" transform="translate(20 28) scale(1)" d="M0 -8 C1 -2 2 -1 8 0 C2 1 1 2 0 8 C-1 2 -2 1 -8 0 C-2 -1 -1 -2 0 -8 Z" fill="#ffd35b"/><path class="tw t2" transform="translate(100 76) scale(0.8)" d="M0 -8 C1 -2 2 -1 8 0 C2 1 1 2 0 8 C-1 2 -2 1 -8 0 C-2 -1 -1 -2 0 -8 Z" fill="#ffd35b"/>
      <g class="float">
      <path d="M60 14 L94 26 L94 54 C94 78 78 94 60 102 C42 94 26 78 26 54 L26 26 Z" fill="#2bb3a3"/>
      <path d="M60 14 L94 26 L94 54 C94 78 78 94 60 102 Z" fill="#21867a"/>
      <path d="M34 32 L58 23" stroke="#7fe0d3" stroke-width="5" stroke-linecap="round"/>
      <rect x="45" y="52" width="30" height="24" rx="6" fill="#fff"/><path d="M50 52 v-6 a10 10 0 0 1 20 0 v6" stroke="#fff" stroke-width="5" fill="none"/>
      <circle cx="60" cy="62" r="3.5" fill="#21867a"/><rect x="58.5" y="63" width="3" height="7" rx="1.5" fill="#21867a"/>
      </g>
    </g>
    <g v-else-if="name === 'coins'">
      <ellipse cx="44" cy="96" rx="24" ry="8" fill="#e0a100"/><rect x="20" y="78" width="48" height="18" fill="#f5b400"/><ellipse cx="44" cy="78" rx="24" ry="8" fill="#ffd35b"/>
      <ellipse cx="44" cy="80" rx="24" ry="8" fill="#e0a100"/><rect x="20" y="66" width="48" height="14" fill="#f5b400"/><ellipse cx="44" cy="66" rx="24" ry="8" fill="#ffd35b"/>
      <ellipse cx="82" cy="98" rx="20" ry="7" fill="#e0a100"/><rect x="62" y="86" width="40" height="12" fill="#f5b400"/><ellipse cx="82" cy="86" rx="20" ry="7" fill="#ffd35b"/>
      <g class="flip"><circle cx="62" cy="34" r="20" fill="#ffc83d"/><circle cx="62" cy="34" r="14" fill="#f5a201"/><text x="62" y="41" text-anchor="middle" font-size="19" font-weight="900" fill="#fff6d6" font-family="Nunito, Arial">đ</text><path d="M50 24 q6 -6 14 -6" stroke="#ffe7a0" stroke-width="3" fill="none" stroke-linecap="round"/></g>
      <path class="tw t1" transform="translate(96 26) scale(0.8)" d="M0 -8 C1 -2 2 -1 8 0 C2 1 1 2 0 8 C-1 2 -2 1 -8 0 C-2 -1 -1 -2 0 -8 Z" fill="#fff"/>
    </g>
    <g v-else-if="name === 'hearts'">
      <g class="rise r1"><path d="M60 98 C34 82 24 68 24 54 C24 42 33 34 43 34 C51 34 57 39 60 45 C63 39 69 34 77 34 C87 34 96 42 96 54 C96 68 86 82 60 98 Z" fill="#ef4444"/>
      <path d="M60 98 C86 82 96 68 96 54 C96 42 87 34 77 34 C72 34 68 36 64 40 C80 44 84 62 60 98 Z" fill="#d12f3a"/>
      <path d="M34 50 q2 -8 10 -8" stroke="#ff9f9f" stroke-width="5" fill="none" stroke-linecap="round"/></g>
      <path class="rise r2" d="M94 50 C86 45 82 41 82 36 C82 32 85 30 88 30 C91 30 93 32 94 34 C95 32 97 30 100 30 C103 30 106 32 106 36 C106 41 102 45 94 50 Z" fill="#ff9fb4"/>
      <path class="rise r3" d="M24 38 C18 34 15 31 15 27 C15 24 17 22 20 22 C22 22 23 23 24 25 C25 23 26 22 28 22 C31 22 33 24 33 27 C33 31 30 34 24 38 Z" fill="#ffd35b"/>
    </g>
    <g v-else-if="name === 'hook'">
      <g class="swing">
      <path d="M60 0 V34" stroke="#6b7c8a" stroke-width="3"/>
      <g transform="translate(24 66)">
      <rect width="72" height="46" rx="8" fill="#dce8ee"/><rect width="72" height="42" rx="8" fill="#f4f8fa"/>
      <path d="M4 6 L36 28 L68 6" stroke="#a9bfcc" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="62" cy="34" r="11" fill="#ef4444"/><rect x="60.5" y="28" width="3" height="8" rx="1.5" fill="#fff"/><circle cx="62" cy="39.5" r="1.8" fill="#fff"/>
      </g>
      <path d="M60 34 V70 C60 80 46 80 46 70 V64" stroke="#8a99a6" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M46 60 L41 68 L51 67 Z" fill="#8a99a6"/>
      </g>
    </g>
  </svg>
</template>

<style scoped>
/* Đứng yên, chỉ chạy khi rê chuột hoặc chạm: trên lộ trình chỉ nút bài đang học được phép chuyển động liên tục. */
.scene:not(:hover):not(.boom) * { animation-play-state: paused; }
.scene { overflow: visible; cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
.boom > g:not(.burst) { animation: jelly 700ms var(--spring); transform-origin: 50% 90%; }
.boom * { animation-duration: 0.45s !important; }
@keyframes jelly { 25% { transform: scale(1.18, 0.86); } 50% { transform: scale(0.9, 1.12) translateY(-8px); } 75% { transform: scale(1.04, 0.97); } }
.burst circle { fill: var(--gold); transform-box: view-box; transform-origin: 60px 60px; animation: burst 650ms var(--ease) forwards !important; }
@keyframes burst { from { transform: rotate(var(--a)) translateY(0) scale(1); opacity: 1; } to { transform: rotate(var(--a)) translateY(-58px) scale(0.3); opacity: 0; } }
.scene * { transform-box: fill-box; transform-origin: center; }
.shadow { fill: rgba(0, 0, 0, 0.08); }
.smoke { fill: #c9d3d8; animation: smoke 3s ease-out infinite; opacity: 0; }
.s2 { animation-delay: 1s; } .s3 { animation-delay: 2s; }
@keyframes smoke { 0% { transform: translate(0, 0) scale(0.6); opacity: 0.9; } 100% { transform: translate(10px, -26px) scale(1.6); opacity: 0; } }
.win { animation: lamp 3.2s ease-in-out infinite; } .w2 { animation-delay: 1.6s; }
@keyframes lamp { 50% { fill: #fff2c2; } }
.wave { fill: none; stroke: var(--c); stroke-width: 4; stroke-linecap: round; animation: wave 1.4s ease-out infinite; }
.wave.w2 { animation-delay: 0.25s; }
@keyframes wave { 0% { opacity: 0; } 30% { opacity: 1; } 100% { opacity: 0; } }
.shake { animation: shake 1.4s ease-in-out infinite; transform-origin: 50% 90%; }
@keyframes shake { 0%, 50%, 100% { transform: rotate(0); } 10%, 30% { transform: rotate(-8deg); } 20%, 40% { transform: rotate(8deg); } }
.badge { animation: badge 1.4s var(--spring) infinite; }
@keyframes badge { 0%, 60%, 100% { transform: scale(1); } 20% { transform: scale(1.3); } }
.drop { animation: drop 2.4s ease-in infinite; }
@keyframes drop { 0% { transform: translateY(-14px); opacity: 0; } 15% { opacity: 1; } 55% { transform: translateY(20px); opacity: 1; } 60%, 100% { transform: translateY(22px); opacity: 0; } }
.bob { animation: bob 2.4s ease-in-out infinite; }
@keyframes bob { 0%, 55% { transform: translateY(0); } 62% { transform: translateY(3px) scale(1.03, 0.97); } 75% { transform: translateY(0); } }
.squash { animation: squash 1.6s var(--ease) infinite; transform-origin: 50% 100%; }
@keyframes squash { 0%, 100% { transform: translateY(0) scale(1); } 30% { transform: translateY(-12px) scale(0.96, 1.04); } 55% { transform: translateY(0) scale(1.06, 0.94); } 70% { transform: scale(1); } }
.tw { animation: tw 1.8s ease-in-out infinite; } .t2 { animation-delay: 0.9s; }
@keyframes tw { 0%, 100% { transform: scale(0.4) rotate(0); opacity: 0.3; } 50% { transform: scale(1.1) rotate(45deg); opacity: 1; } }
.pop1 { animation: pop1 4s var(--spring) infinite; } .pop2 { animation: pop2 4s var(--spring) infinite; }
@keyframes pop1 { 0% { transform: scale(0.6); opacity: 0; } 10%, 85% { transform: scale(1); opacity: 1; } 100% { opacity: 0; } }
@keyframes pop2 { 0%, 40% { transform: scale(0.6); opacity: 0; } 50%, 85% { transform: scale(1); opacity: 1; } 100% { opacity: 0; } }
.dot { animation: dot 1s ease-in-out infinite; } .d2 { animation-delay: 0.15s; } .d3 { animation-delay: 0.3s; }
@keyframes dot { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-6px); } }
.glow { animation: glow 2.2s ease-in-out infinite; }
@keyframes glow { 50% { transform: scale(1.15); opacity: 0.3; } }
.float { animation: float 3s ease-in-out infinite; }
@keyframes float { 50% { transform: translateY(-6px); } }
.flip { animation: flip 2s ease-in-out infinite; }
@keyframes flip { 0% { transform: translateY(0) scaleX(1); } 25% { transform: translateY(-10px) scaleX(0.1); } 50% { transform: translateY(-14px) scaleX(-1); } 75% { transform: translateY(-10px) scaleX(0.1); } 100% { transform: translateY(0) scaleX(1); } }
.rise { animation: rise 3.4s ease-in-out infinite; } .r2 { animation-delay: 0.8s; } .r3 { animation-delay: 1.6s; }
@keyframes rise { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-10px) scale(1.06); } }
.swing { animation: swing 3s ease-in-out infinite; transform-box: view-box; transform-origin: 60px 0; }
@keyframes swing { 0%, 100% { transform: rotate(-9deg); } 50% { transform: rotate(9deg); } }
</style>
