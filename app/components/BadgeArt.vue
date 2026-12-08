<script setup lang="ts">
// Huy hiệu vẽ riêng từng cái: khung theo bậc (đồng: huy chương răng cưa + ruy băng, bạc: khiên, vàng: lục giác,
// huyền thoại: đá quý trên tia sáng xoay) và một hình + một hiệu ứng riêng cho mỗi huy hiệu (utils/badges.ts).
// Hiệu ứng chỉ chạy khi đã đạt, chỉ dùng transform/opacity (nhẹ cho máy yếu); chưa đạt thì xám, có ổ khoá nhỏ.
import type { Tier } from '~/utils/badges'
const props = defineProps<{ id: string; tier: Tier; on: boolean; size?: number }>()
const u = useId() // id màu chuyển riêng cho từng hình (nhiều huy hiệu trên một trang)
const g = (n: string) => `url(#${u}${n})`
const PAL: Record<Tier, [string, string, string, string, string]> = { // ngoài sáng, ngoài tối, trong sáng, trong tối, viền
  bronze: ['#ffd3a8', '#b8682f', '#e9a064', '#9a5426', '#7a3d16'],
  silver: ['#f6fafc', '#9db2c1', '#c3d2dc', '#6f8798', '#566b7b'],
  gold: ['#fff2b0', '#e8a20a', '#ffcf45', '#c98606', '#94600a'],
  legend: ['#efe4ff', '#7c3aed', '#9d6bff', '#4c1d95', '#3b0f80'],
}
const p = computed(() => PAL[props.tier])
// huy chương răng cưa: n răng quanh tâm
const scallop = (cx: number, cy: number, r: number, n: number, d: number) =>
  Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? r - d : r; return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}` }).join(' ')
const hex = (cx: number, cy: number, r: number) => Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}` }).join(' ')
const star = (cx: number, cy: number, r: number) => `M${cx} ${cy - r} Q${cx + r * 0.18} ${cy - r * 0.18} ${cx + r} ${cy} Q${cx + r * 0.18} ${cy + r * 0.18} ${cx} ${cy + r} Q${cx - r * 0.18} ${cy + r * 0.18} ${cx - r} ${cy} Q${cx - r * 0.18} ${cy - r * 0.18} ${cx} ${cy - r}Z`
const lvl = computed(() => (props.id.startsWith('lv') ? Number(props.id.slice(2)) : 0))
const stars = computed(() => Math.floor(lvl.value / 10)) // mỗi mốc 10 level một sao (level lẻ như 7 dùng ở thẻ level hồ sơ)
const FLAME = 'M50 24 C57 33 63 38 63 48 C63 56 57 61 50 61 C43 61 37 56 37 48 C37 42 41 38 43 33 C45 38 47 40 50 40 C49 35 48 29 50 24 Z'
const FLAME_IN = 'M50 40 C54 45 57 48 57 52 C57 56 54 58 50 58 C46 58 43 56 43 52 C43 49 46 47 47 44 C48 46 49 47 50 47 Z'
</script>

<template>
  <svg class="bart" :class="[tier, { on }]" viewBox="0 0 100 100" :width="size ?? 64" :height="size ?? 64" aria-hidden="true">
    <defs>
      <linearGradient :id="`${u}o`" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" :stop-color="p[0]" /><stop offset="1" :stop-color="p[1]" /></linearGradient>
      <linearGradient :id="`${u}i`" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" :stop-color="p[2]" /><stop offset="1" :stop-color="p[3]" /></linearGradient>
      <radialGradient :id="`${u}r`"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9" /><stop offset="1" stop-color="#fff3c4" stop-opacity="0" /></radialGradient>
    </defs>

    <!-- KHUNG -->
    <template v-if="tier !== 'legend'">
      <path d="M38 62 L29 96 L37 91 L42 98 L49 68 Z" fill="#e2583e" /><path d="M62 62 L71 96 L63 91 L58 98 L51 68 Z" fill="#2a9d8f" />
    </template>
    <g v-if="tier === 'bronze'">
      <polygon :points="scallop(50, 45, 36, 22, 2.6)" :fill="g('o')" :stroke="p[4]" stroke-width="1.5" />
      <circle cx="50" cy="45" r="27" :fill="g('i')" /><circle cx="50" cy="45" r="27" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" />
    </g>
    <g v-else-if="tier === 'silver'">
      <path d="M50 7 L85 17 V45 C85 66 70 81 50 91 C30 81 15 66 15 45 V17 Z" :fill="g('o')" :stroke="p[4]" stroke-width="1.5" />
      <path d="M50 15 L77 23 V45 C77 61 66 73 50 81 C34 73 23 61 23 45 V23 Z" :fill="g('i')" />
    </g>
    <g v-else-if="tier === 'gold'">
      <polygon :points="hex(50, 46, 39)" :fill="g('o')" :stroke="p[4]" stroke-width="1.5" stroke-linejoin="round" />
      <polygon :points="hex(50, 46, 30)" :fill="g('i')" />
    </g>
    <g v-else>
      <g class="fx-spin"><path v-for="k in 12" :key="k" d="M50 46 L47 2 L53 2 Z" :transform="`rotate(${k * 30} 50 46)`" fill="#ffd76a" opacity=".55" /></g>
      <polygon points="50,6 61,20 80,16 76,35 90,46 76,57 80,76 61,72 50,86 39,72 20,76 24,57 10,46 24,35 20,16 39,20" :fill="g('o')" :stroke="p[4]" stroke-width="1.5" stroke-linejoin="round" />
      <circle cx="50" cy="46" r="27" :fill="g('i')" stroke="#ffd76a" stroke-width="3" />
    </g>
    <!-- vệt sáng chung trên khung -->
    <path d="M28 30 C33 22 41 18 49 17" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round" />

    <!-- HÌNH RIÊNG -->
    <g v-if="id === 'first'">
      <!-- bước chân đầu tiên: dấu chân vẹt đóng xuống như con dấu -->
      <g class="fx-stamp">
        <path d="M50 60 L50 34 M50 60 L37 41 M50 60 L63 41" stroke="#fff7e8" stroke-width="6.5" stroke-linecap="round" fill="none" />
        <circle cx="50" cy="61" r="6" fill="#fff7e8" />
      </g>
      <path class="fx-twinkle" :d="star(66, 30, 6)" fill="#fff" />
    </g>
    <g v-else-if="id === 'streak3'">
      <g class="fx-flicker"><path :d="FLAME" fill="#ffb02e" /><path :d="FLAME_IN" fill="#fff1b8" /></g>
      <circle v-for="k in 3" :key="k" :cx="40 + k * 5" cy="66" r="2.4" fill="#fff1b8" />
    </g>
    <g v-else-if="id === 'ten'">
      <rect x="32" y="52" width="36" height="9" rx="2" fill="#fff7e8" /><rect x="34" y="43" width="31" height="9" rx="2" fill="#86d9cd" transform="rotate(-4 50 47)" />
      <g class="fx-lift"><rect x="31" y="33" width="33" height="9" rx="2" fill="#ffb4a2" transform="rotate(4 48 37)" /></g>
      <path d="M36 56 H62 M38 47 H58" stroke="#000" stroke-opacity=".15" stroke-width="1.5" />
      <circle cx="64" cy="60" r="8.5" fill="#e2583e" stroke="#fff" stroke-width="1.5" /><text x="64" y="63.4" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">10</text>
    </g>
    <g v-else-if="id === 'boss'">
      <!-- vương miện của trùm bị đánh nứt -->
      <g class="fx-wobble">
        <path d="M33 58 L35 35 L43 45 L50 30 L57 45 L65 35 L67 58 Z" fill="#ffd85a" stroke="#a66b00" stroke-width="1.5" stroke-linejoin="round" />
        <rect x="33" y="56" width="34" height="6" rx="2" fill="#f0b42a" />
        <circle cx="50" cy="50" r="3" fill="#e2583e" /><circle cx="40" cy="52" r="2" fill="#2a9d8f" /><circle cx="60" cy="52" r="2" fill="#2a9d8f" />
        <path class="fx-crack" d="M52 30 L48 40 L54 46 L47 54 L51 62" stroke="#3b2200" stroke-width="2" fill="none" stroke-linejoin="round" />
      </g>
    </g>
    <g v-else-if="id === 'streak7'">
      <circle v-for="k in 7" :key="k" class="fx-tick" :style="{ animationDelay: `${k * 0.22}s` }" :cx="50 + Math.cos((k / 7) * Math.PI * 2 - Math.PI / 2) * 23" :cy="46 + Math.sin((k / 7) * Math.PI * 2 - Math.PI / 2) * 23" r="2.8" fill="#fff1b8" />
      <g class="fx-flicker" transform="translate(50 46) scale(.82) translate(-50 -44)"><path :d="FLAME" fill="#ff8a2a" /><path :d="FLAME_IN" fill="#fff1b8" /></g>
    </g>
    <g v-else-if="id === 'eye'">
      <path d="M27 46 C35 33 65 33 73 46 C65 59 35 59 27 46 Z" fill="#fff" stroke="#7a4a00" stroke-width="1.5" />
      <g class="fx-look"><circle cx="50" cy="46" r="9" fill="#2a9d8f" /><circle cx="50" cy="46" r="4.5" fill="#12302c" /><circle cx="53" cy="43" r="2" fill="#fff" /></g>
      <path d="M30 40 L26 35 M38 36 L36 30 M50 34 V28 M62 36 L64 30 M70 40 L74 35" stroke="#fff7e8" stroke-width="2.2" stroke-linecap="round" />
      <rect class="fx-scan" x="27" y="45" width="46" height="2" rx="1" fill="#ffd76a" />
    </g>
    <g v-else-if="id === 'master2'">
      <!-- giả danh: thẻ ngành, mặt nạ nhấc lên lộ dấu ! -->
      <rect x="30" y="31" width="40" height="29" rx="4" fill="#fff7e8" />
      <circle cx="41" cy="45" r="7" fill="#e2583e" /><rect x="40" y="40" width="2" height="6" rx="1" fill="#fff" /><circle cx="41" cy="48.6" r="1.3" fill="#fff" />
      <path d="M52 40 H65 M52 46 H63 M52 52 H60" stroke="#c98a12" stroke-width="2.2" stroke-linecap="round" />
      <g class="fx-unmask"><path d="M31 39 C31 35 51 35 51 39 L51 46 C51 54 41 58 41 58 C41 58 31 54 31 46 Z" fill="#ffe08a" stroke="#a66b00" stroke-width="1.3" /><ellipse cx="36.5" cy="43" rx="2.6" ry="1.8" fill="#3b2200" /><ellipse cx="45.5" cy="43" rx="2.6" ry="1.8" fill="#3b2200" /><path d="M37 51 Q41 54 45 51" stroke="#3b2200" stroke-width="1.4" fill="none" /></g>
    </g>
    <g v-else-if="id === 'master3'">
      <!-- lợi nhuận ảo: biểu đồ đi lên, bong bóng lời hứa vỡ -->
      <rect x="33" y="51" width="7" height="10" rx="1.5" fill="#fff7e8" /><rect x="43" y="45" width="7" height="16" rx="1.5" fill="#fff7e8" /><rect x="53" y="38" width="7" height="23" rx="1.5" fill="#fff7e8" />
      <path d="M31 50 L44 40 L52 43 L64 31" stroke="#2f9148" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round" /><path d="M58 30 L65 30 L65 37" stroke="#2f9148" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <g class="fx-bubble"><circle cx="66" cy="25" r="7" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="1.6" /><text x="66" y="28.4" text-anchor="middle" font-size="8.5" font-weight="900" fill="#fff">$</text></g>
      <g class="fx-burst"><path v-for="k in 6" :key="k" d="M66 17 V14" :transform="`rotate(${k * 60} 66 25)`" stroke="#fff" stroke-width="1.8" stroke-linecap="round" /></g>
    </g>
    <g v-else-if="id === 'master4'">
      <path d="M50 26 L66 31 V44 C66 54 59 61 50 65 C41 61 34 54 34 44 V31 Z" fill="none" stroke="#fff7e8" stroke-width="3" stroke-linejoin="round" />
      <path class="fx-beat" d="M50 56 C42 50 39 46 39 42 C39 38.5 41.6 36 44.6 36 C47 36 48.8 37.4 50 39.4 C51.2 37.4 53 36 55.4 36 C58.4 36 61 38.5 61 42 C61 46 58 50 50 56 Z" fill="#ff6b6b" stroke="#fff" stroke-width="1.4" />
    </g>
    <g v-else-if="id === 'master5'">
      <!-- OTP: ổ khoá, 6 chấm sáng lần lượt -->
      <path d="M41 42 V36 C41 26 59 26 59 36 V42" stroke="#fff7e8" stroke-width="4.5" fill="none" stroke-linecap="round" />
      <rect x="33" y="41" width="34" height="22" rx="5" fill="#fff7e8" />
      <circle v-for="k in 6" :key="k" class="fx-dot" :style="{ animationDelay: `${k * 0.18}s` }" :cx="36.5 + k * 3.9" cy="52" r="1.6" fill="#c98606" />
    </g>
    <g v-else-if="id === 'master6'">
      <!-- link giả: mắt xích đứt, toé lửa ở chỗ đứt -->
      <g class="fx-left"><rect x="27" y="40" width="22" height="12" rx="6" fill="none" stroke="#fff7e8" stroke-width="4" transform="rotate(-35 38 46)" /></g>
      <g class="fx-right"><rect x="51" y="40" width="22" height="12" rx="6" fill="none" stroke="#fff7e8" stroke-width="4" transform="rotate(-35 62 46)" /></g>
      <path class="fx-spark" :d="star(50, 46, 6)" fill="#ffd76a" />
    </g>
    <g v-else-if="id === 'legend'">
      <path d="M36 28 H64 V36 C64 46 58 52 50 52 C42 52 36 46 36 36 Z" fill="#ffd76a" stroke="#a66b00" stroke-width="1.4" />
      <path d="M36 31 C28 31 28 42 37 43 M64 31 C72 31 72 42 63 43" stroke="#ffd76a" stroke-width="3" fill="none" />
      <rect x="46" y="52" width="8" height="6" fill="#f0b42a" /><rect x="39" y="58" width="22" height="6" rx="2" fill="#f0b42a" stroke="#a66b00" stroke-width="1.2" />
      <path :d="star(50, 38, 6)" fill="#fff" />
      <path class="fx-twinkle" :d="star(30, 24, 4)" fill="#fff" /><path class="fx-twinkle d2" :d="star(71, 60, 3.5)" fill="#fff" />
    </g>
    <g v-else-if="lvl">
      <!-- mốc level: số level, sao theo mốc (1–5 sao), level 50 đội vương miện -->
      <path v-if="lvl === 50" d="M37 24 L39 13 L45 19 L50 10 L55 19 L61 13 L63 24 Z" fill="#ffd76a" stroke="#a66b00" stroke-width="1.2" stroke-linejoin="round" />
      <text x="50" y="55" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" stroke="rgba(0,0,0,.18)" stroke-width="1">{{ lvl }}</text>
      <path v-for="k in stars" :key="k" class="fx-twinkle" :style="{ animationDelay: `${k * 0.3}s` }" :d="star(50 + (k - (stars + 1) / 2) * 8, lvl === 50 ? 31 : 29, 3.4)" fill="#fff4b8" />
    </g>

    <!-- chưa đạt: ổ khoá nhỏ góc dưới -->
    <g v-if="!on" transform="translate(70 70)">
      <circle r="11" fill="#fff" stroke="#c9d3da" stroke-width="2" /><path d="M-3.5 -1 V-4 C-3.5 -8 3.5 -8 3.5 -4 V-1" stroke="#8796a1" stroke-width="2" fill="none" /><rect x="-5.5" y="-1.5" width="11" height="8" rx="2" fill="#8796a1" />
    </g>
  </svg>
</template>

<style scoped>
.bart { display: block; overflow: visible; }
.bart:not(.on) > :not(:last-child) { filter: grayscale(1); opacity: 0.45; }
/* hiệu ứng riêng: chỉ khi đã đạt, chỉ transform/opacity */
[class*='fx-'] { transform-box: fill-box; transform-origin: center; } /* chỉ phần có hiệu ứng: đặt cho mọi phần tử sẽ làm lệch các transform="rotate(...)" */
.on .fx-spin { transform-box: view-box; transform-origin: 50px 46px; animation: spin 18s linear infinite; }
.on .fx-stamp { transform-origin: 50% 100%; animation: stamp 3.2s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; }
.on .fx-twinkle { animation: twinkle 2.4s ease-in-out infinite; }
.on .fx-twinkle.d2 { animation-delay: 1.2s; }
.on .fx-flicker { transform-origin: 50% 100%; animation: flicker 1.1s ease-in-out infinite alternate; }
.on .fx-lift { animation: lift 3s ease-in-out infinite; }
.on .fx-wobble { transform-origin: 50% 100%; animation: wobble 3.4s ease-in-out infinite; }
.on .fx-crack { animation: crack 3.4s ease-in-out infinite; }
.on .fx-tick { animation: tick 2.2s ease-in-out infinite; }
.on .fx-look { animation: look 4s ease-in-out infinite; }
.on .fx-scan { animation: scan 2.6s ease-in-out infinite; }
.on .fx-unmask { transform-origin: 0% 0%; animation: unmask 3.6s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.on .fx-bubble { animation: bubble 3s ease-in infinite; }
.on .fx-burst { opacity: 0; animation: burst 3s ease-out infinite; }
.on .fx-beat { animation: beat 1.4s ease-in-out infinite; }
.on .fx-dot { animation: dot 2.4s steps(1) infinite; }
.on .fx-left { animation: pullL 2.8s ease-in-out infinite; }
.on .fx-right { animation: pullR 2.8s ease-in-out infinite; }
.on .fx-spark { animation: spark 2.8s ease-out infinite; }
.fx-burst, .bart:not(.on) .fx-spark { opacity: 0; }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes stamp { 0%, 60%, 100% { transform: none; } 70% { transform: translateY(-5px) scale(1.12); } 80% { transform: scale(0.92, 1.06); } 88% { transform: none; } }
@keyframes twinkle { 0%, 100% { transform: scale(0.6) rotate(0); opacity: 0.4; } 50% { transform: scale(1.15) rotate(45deg); opacity: 1; } }
@keyframes flicker { from { transform: scale(1, 0.94) skewX(-2deg); } to { transform: scale(0.96, 1.06) skewX(2deg); } }
@keyframes lift { 0%, 55%, 100% { transform: none; } 70% { transform: translateY(-4px) rotate(-5deg); } }
@keyframes wobble { 0%, 60%, 100% { transform: none; } 66% { transform: rotate(-7deg); } 74% { transform: rotate(5deg); } 82% { transform: rotate(-2deg); } }
@keyframes crack { 0%, 60%, 100% { opacity: 0.55; } 66%, 74% { opacity: 1; } }
@keyframes tick { 0%, 100% { opacity: 0.35; transform: scale(0.8); } 30% { opacity: 1; transform: scale(1.3); } }
@keyframes look { 0%, 20%, 100% { transform: none; } 30%, 45% { transform: translateX(-5px); } 60%, 75% { transform: translateX(5px); } }
@keyframes scan { 0% { transform: translateY(-9px); opacity: 0; } 15%, 85% { opacity: 0.9; } 100% { transform: translateY(9px); opacity: 0; } }
@keyframes unmask { 0%, 45%, 100% { transform: none; } 60%, 80% { transform: translate(-2px, -9px) rotate(-14deg); } }
@keyframes bubble { 0% { transform: translateY(6px) scale(0.6); opacity: 0; } 20% { opacity: 1; } 70% { transform: translateY(-3px) scale(1.15); opacity: 1; } 74%, 100% { transform: scale(1.5); opacity: 0; } }
@keyframes burst { 0%, 70% { opacity: 0; transform: scale(0.6); } 76% { opacity: 1; } 100% { opacity: 0; transform: scale(1.4); } }
@keyframes beat { 0%, 100% { transform: scale(1); } 15% { transform: scale(1.18); } 30% { transform: scale(0.96); } 45% { transform: scale(1.1); } }
@keyframes dot { 0% { opacity: 0.25; } 30%, 100% { opacity: 1; } }
@keyframes pullL { 0%, 100% { transform: none; } 50% { transform: translate(-3px, 2px); } }
@keyframes pullR { 0%, 100% { transform: none; } 50% { transform: translate(3px, -2px); } }
@keyframes spark { 0%, 40% { opacity: 0; transform: scale(0.4); } 50% { opacity: 1; transform: scale(1.2); } 70%, 100% { opacity: 0; transform: scale(0.6) rotate(45deg); } }
@media (prefers-reduced-motion: reduce) { .bart * { animation: none !important; } }
</style>
