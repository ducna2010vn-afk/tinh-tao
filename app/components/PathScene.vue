<script setup lang="ts">
// Cảnh minh họa động trang trí lộ trình; màu nhấn lấy từ màu chương (--c).
const props = defineProps<{ name: string; size?: number }>()
const { play } = useSound()
// Chạm vào cảnh: nảy kiểu thạch, bung tia sáng, chuyển động nhanh lên, kèm âm riêng.
const SOUND: Record<string, 'ring' | 'coin' | 'pop' | 'hoot'> = { phone: 'ring', piggy: 'coin', coins: 'coin' }
const boom = ref(false)
function poke() {
  if (boom.value) return
  boom.value = true
  play(SOUND[props.name] ?? 'pop')
  setTimeout(() => (boom.value = false), 900)
}
</script>

<template>
  <svg :width="size ?? 110" :height="size ?? 110" viewBox="0 0 120 120" class="scene" :class="[name, { boom }]" role="button" aria-label="Cảnh trang trí" tabindex="-1" @click.stop="poke">
    <g v-if="boom" class="burst"><circle v-for="k in 8" :key="k" cx="60" cy="60" r="4" :style="{ '--a': `${k * 45}deg` }" /></g>
    <ellipse cx="60" cy="110" rx="34" ry="5" class="shadow" />

    <!-- Ngôi nhà: khói bay, cửa sổ sáng -->
    <g v-if="name === 'house'">
      <circle class="smoke s1" cx="84" cy="26" r="6" /><circle class="smoke s2" cx="84" cy="26" r="5" /><circle class="smoke s3" cx="84" cy="26" r="4" />
      <rect x="78" y="30" width="12" height="22" rx="2" fill="#8d5a3b" />
      <path d="M18 60 60 24l42 36z" fill="var(--c)" />
      <path d="M18 60 60 24l42 36z" fill="#000" opacity="0.12" transform="translate(0 4)" />
      <rect x="28" y="58" width="64" height="48" rx="6" fill="#fff6e6" />
      <rect x="52" y="76" width="16" height="30" rx="4" fill="#8d5a3b" />
      <rect class="win" x="34" y="66" width="14" height="14" rx="3" fill="#ffd35b" />
      <rect class="win w2" x="72" y="66" width="14" height="14" rx="3" fill="#ffd35b" />
    </g>

    <!-- Điện thoại đổ chuông -->
    <g v-else-if="name === 'phone'">
      <path class="wave w1" d="M86 30a26 26 0 0 1 0 36" /><path class="wave w2" d="M94 22a38 38 0 0 1 0 52" />
      <path class="wave w1" d="M34 30a26 26 0 0 0 0 36" /><path class="wave w2" d="M26 22a38 38 0 0 0 0 52" />
      <g class="shake">
        <rect x="40" y="14" width="40" height="78" rx="9" fill="#1f2a30" />
        <rect x="44" y="22" width="32" height="58" rx="4" fill="var(--c)" />
        <circle cx="60" cy="86" r="3" fill="#56656d" />
        <path d="M52 44c0 9 7 16 16 16l3-4-5-3-2 2c-3-1-6-4-7-7l2-2-3-5z" fill="#fff" />
      </g>
      <g class="badge"><circle cx="78" cy="18" r="9" fill="#e5484d" /><text x="78" y="22" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">!</text></g>
    </g>

    <!-- Heo đất: đồng xu rơi vào -->
    <g v-else-if="name === 'piggy'">
      <g class="coin drop"><ellipse cx="62" cy="20" rx="9" ry="9" fill="#ffc83d" /><ellipse cx="62" cy="20" rx="5" ry="5" fill="#f5a201" /></g>
      <g class="bob">
        <ellipse cx="60" cy="70" rx="38" ry="30" fill="#f6a5b9" />
        <ellipse cx="96" cy="70" rx="9" ry="10" fill="#f28aa3" /><circle cx="94" cy="67" r="2" fill="#a0405a" /><circle cx="99" cy="67" r="2" fill="#a0405a" />
        <path d="M40 44l6-14 10 12z" fill="#f28aa3" />
        <circle cx="80" cy="60" r="3.5" fill="#3d2a30" />
        <rect x="52" y="40" width="20" height="5" rx="2.5" fill="#a0405a" />
        <rect x="34" y="92" width="10" height="12" rx="4" fill="#f28aa3" /><rect x="74" y="92" width="10" height="12" rx="4" fill="#f28aa3" />
      </g>
    </g>

    <!-- Bưu kiện nảy -->
    <g v-else-if="name === 'parcel'">
      <path class="tw t1" d="M22 30l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffd35b" /><path class="tw t2" d="M98 22l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z" fill="#ffd35b" />
      <g class="squash">
        <rect x="26" y="50" width="68" height="56" rx="6" fill="#d69a5c" />
        <rect x="22" y="40" width="76" height="18" rx="5" fill="#e8b073" />
        <rect x="54" y="40" width="12" height="66" fill="var(--c)" />
        <path d="M60 40c-10-14-26-10-20-2 4 5 14 3 20 2zm0 0c10-14 26-10 20-2-4 5-14 3-20 2z" fill="var(--c)" />
      </g>
    </g>

    <!-- Khung chat đang gõ -->
    <g v-else-if="name === 'chat'">
      <g class="pop1"><rect x="10" y="22" width="66" height="40" rx="16" fill="var(--c)" /><path d="M22 58l-6 12 16-8z" fill="var(--c)" />
        <circle class="dot d1" cx="30" cy="42" r="5" fill="#fff" /><circle class="dot d2" cx="43" cy="42" r="5" fill="#fff" /><circle class="dot d3" cx="56" cy="42" r="5" fill="#fff" /></g>
      <g class="pop2"><rect x="44" y="62" width="66" height="36" rx="16" fill="#fff" stroke="#d7e3e8" stroke-width="3" /><path d="M98 94l8 10-16-6z" fill="#fff" />
        <rect x="56" y="74" width="42" height="5" rx="2.5" fill="#c8d6dc" /><rect x="56" y="84" width="28" height="5" rx="2.5" fill="#c8d6dc" /></g>
    </g>

    <!-- Khiên khóa phát sáng -->
    <g v-else-if="name === 'shield'">
      <circle class="glow" cx="60" cy="58" r="40" fill="var(--c)" opacity="0.15" />
      <path class="tw t1" d="M20 24l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffd35b" /><path class="tw t2" d="M100 70l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffd35b" />
      <g class="float">
        <path d="M60 14 92 26v24c0 26-15 42-32 50C43 92 28 76 28 50V26z" fill="var(--c)" />
        <path d="M60 14v86C43 92 28 76 28 50V26z" fill="#fff" opacity="0.18" />
        <rect x="46" y="52" width="28" height="24" rx="5" fill="#fff" /><path d="M51 52v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#fff" stroke-width="5" />
        <circle cx="60" cy="63" r="3.5" fill="var(--c)" />
      </g>
    </g>

    <!-- Chồng xu, đồng trên cùng lật -->
    <g v-else-if="name === 'coins'">
      <ellipse cx="60" cy="98" rx="30" ry="8" fill="#f5a201" /><rect x="30" y="86" width="60" height="12" fill="#f5a201" /><ellipse cx="60" cy="86" rx="30" ry="8" fill="#ffc83d" />
      <rect x="30" y="74" width="60" height="12" fill="#f5a201" /><ellipse cx="60" cy="74" rx="30" ry="8" fill="#ffd35b" />
      <g class="flip"><circle cx="60" cy="38" r="20" fill="#ffc83d" /><circle cx="60" cy="38" r="14" fill="#f5a201" /><text x="60" y="44" text-anchor="middle" font-size="18" font-weight="900" fill="#fff6d6">đ</text></g>
      <path class="tw t1" d="M92 22l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff" />
    </g>

    <!-- Hai trái tim bay -->
    <g v-else-if="name === 'hearts'">
      <path class="rise r1" d="M60 96S30 78 30 58a15 15 0 0 1 30-6 15 15 0 0 1 30 6c0 20-30 38-30 38z" fill="var(--c)" />
      <path class="rise r2" d="M92 50s-12-7-12-15a6 6 0 0 1 12-2.5 6 6 0 0 1 12 2.5c0 8-12 15-12 15z" fill="#f28aa3" />
      <path class="rise r3" d="M26 40s-9-5-9-11a4.5 4.5 0 0 1 9-2 4.5 4.5 0 0 1 9 2c0 6-9 11-9 11z" fill="#ffd35b" />
    </g>

    <!-- Lưỡi câu lừa đảo kéo phong bì giả -->
    <g v-else-if="name === 'hook'">
      <g class="swing">
        <line x1="60" y1="0" x2="60" y2="46" stroke="#56656d" stroke-width="2.5" />
        <path d="M60 46v14a10 10 0 0 1-20 0v-4l6 4" fill="none" stroke="#56656d" stroke-width="4" stroke-linecap="round" />
        <g transform="translate(26 66)">
          <rect width="56" height="38" rx="6" fill="#fff" stroke="#d7e3e8" stroke-width="3" />
          <path d="M3 4l25 18L53 4" fill="none" stroke="var(--c)" stroke-width="4" />
          <circle cx="50" cy="6" r="8" fill="#e5484d" /><text x="50" y="10" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">!</text>
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.scene { overflow: visible; cursor: pointer; }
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
