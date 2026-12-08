<script setup lang="ts">
// Màn lên level. Nhịp: khiên rơi vào, vành vàng tự vẽ, số level lật từ cũ sang mới (kiểu đồng hồ cơ),
// khiên "đóng dấu" (sóng quét + tia lửa + tiếng), ruy băng danh hiệu bung ra, vệt loé chạy qua mặt khiên.
// Qua mốc 10/20/… thì kèm quà. Màu men khiên theo màu chính của bộ màu đang chọn.
import { ITEM_NAME, MILESTONES, titleOf, type Result } from '~/utils/reward'
const props = defineProps<{ result: Result }>()
const emit = defineEmits<{ done: [] }>()
const { play } = useSound()
const mile = computed(() => MILESTONES.filter(m => props.result.from < m && props.result.to >= m).at(-1))
const newTitle = computed(() => titleOf(props.result.to) !== titleOf(props.result.from))
const STAMP = 900 // ms: lúc số mới vào chỗ
const SPARKS = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 + (i % 2) * 0.2, d = 130 + (i % 3) * 34 // bung từ sau khiên ra ngoài mép
  return { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 5 + (i % 4) * 2, gold: i % 3 !== 0 }
})
onMounted(() => setTimeout(() => play('combo'), STAMP))
</script>

<template>
  <div class="lvup" role="dialog" :aria-label="`Lên level ${result.to}, ${titleOf(result.to)}`">
    <div class="center">
      <div class="hero">
      <CelebrateSky />
      <i v-for="(p, i) in SPARKS" :key="i" class="spark" :class="{ gold: p.gold }" :style="{ '--x': `${p.x}px`, '--y': `${p.y}px`, '--s': `${p.s}px`, '--i': i }" aria-hidden="true" />
      <div class="crest">
        <svg viewBox="0 0 200 232" width="176" height="204" aria-hidden="true">
          <defs>
            <linearGradient id="lv-rim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#fff1b8" /><stop offset="0.45" stop-color="#ffc83d" /><stop offset="1" stop-color="#e08a00" />
            </linearGradient>
            <linearGradient id="lv-enamel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style="stop-color: color-mix(in srgb, var(--brand) 84%, #fff)" />
              <stop offset="1" style="stop-color: color-mix(in srgb, var(--brand) 75%, #000)" />
            </linearGradient>
            <linearGradient id="lv-glint" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#fff" stop-opacity="0" /><stop offset="0.5" stop-color="#fff" stop-opacity="0.55" /><stop offset="1" stop-color="#fff" stop-opacity="0" />
            </linearGradient>
            <clipPath id="lv-face"><path d="M100 24 170 47v58c0 46-29 83-70 101-41-18-70-55-70-101V47z" /></clipPath>
          </defs>
          <!-- gờ dưới (giống gờ nút trong app), vành, mặt men -->
          <path d="M100 14 184 42v64c0 56-36 100-84 120-48-20-84-64-84-120V42z" fill="#a35f00" />
          <path class="rim" d="M100 6 184 34v64c0 56-36 100-84 120-48-20-84-64-84-120V34z" fill="url(#lv-rim)" />
          <path class="draw" d="M100 6 184 34v64c0 56-36 100-84 120-48-20-84-64-84-120V34z" pathLength="1" />
          <path d="M100 24 170 47v58c0 46-29 83-70 101-41-18-70-55-70-101V47z" fill="url(#lv-enamel)" />
          <path d="M100 24 170 47v58c0 46-29 83-70 101-41-18-70-55-70-101V47z" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="2" />
          <path d="M42 56 100 37l58 19" fill="none" stroke="#fff" stroke-opacity="0.22" stroke-width="3" stroke-linecap="round" />
          <g clip-path="url(#lv-face)"><rect class="glint" x="-60" y="0" width="60" height="232" fill="url(#lv-glint)" /></g>
        </svg>
        <span class="num" aria-hidden="true">
          <b class="old">{{ result.from }}</b>
          <b class="new">{{ result.to }}</b>
        </span>
      </div>
      </div>
      <div class="ribbon"><span><em v-if="newTitle">Mới</em>{{ titleOf(result.to) }}</span></div>
      <h1>Lên level!</h1>
      <template v-if="mile">
        <p class="mile"><Icon name="crown" :size="18" /> Quà mốc level {{ mile }}</p>
        <ul class="gifts">
          <li v-for="(it, i) in result.items" :key="i" :style="{ '--i': i }"><BoostIcon :kind="it" :size="30" />{{ ITEM_NAME[it] }}</li>
        </ul>
      </template>
    </div>
    <button class="btn gold" @click="emit('done')">Tiếp tục</button>
  </div>
</template>

<style scoped>
.lvup { --e: cubic-bezier(0.22, 1, 0.36, 1); --spr: cubic-bezier(0.34, 1.5, 0.64, 1);
  position: fixed; inset: 0; z-index: 35; display: flex; flex-direction: column; align-items: center; justify-content: space-between;
  padding: max(40px, env(safe-area-inset-top)) 18px max(24px, env(safe-area-inset-bottom)); overflow: hidden auto; overscroll-behavior: contain; color: #fff; /* màn thấp: cuộn được tới nút Tiếp tục */ text-align: center;
  /* biển đêm: luôn tối để chữ trắng đạt ≥ 7:1 với mọi bộ màu */
  background: radial-gradient(110% 70% at 50% 30%, color-mix(in srgb, var(--brand) 62%, #0d2b3d), color-mix(in srgb, var(--brand) 30%, #04111a) 72%);
  animation: fade 320ms var(--e) both; }
@keyframes fade { from { opacity: 0; } }
.center { position: relative; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; width: 100%; max-width: 460px; }

/* hero: khung định vị cho sóng quét (z-index -1 nằm sau khiên) */
.hero { position: relative; isolation: isolate; }
/* Khiên: rơi vào rồi nảy; lúc đóng dấu thì nhún một nhịp */
.crest { position: relative; width: 176px; height: 204px; animation: drop 640ms var(--spr) 100ms both, stamp 360ms var(--e) calc(var(--stamp, 900ms)) both; filter: drop-shadow(0 18px 28px rgba(0, 0, 0, 0.35)); }
@keyframes drop { from { opacity: 0; transform: translateY(-36px) scale(0.95); } }
@keyframes stamp { 40% { scale: 1.07; } }
.crest svg { display: block; overflow: visible; }
.draw { fill: none; stroke: #fff8d6; stroke-width: 3; stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 700ms var(--e) 250ms both; }
@keyframes draw { 70% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0; } }
.glint { transform: translateX(0); animation: glint 4.5s var(--e) 1.3s infinite; }
@keyframes glint { 0% { transform: translateX(0) skewX(-18deg); } 22%, 100% { transform: translateX(320px) skewX(-18deg); } }

/* Số level lật kiểu đồng hồ cơ: số cũ trượt lên, số mới từ dưới lên */
.num { position: absolute; left: 0; right: 0; top: 52px; height: 84px; overflow: hidden; display: grid; place-items: center; }
.num b { grid-area: 1 / 1; font-size: 66px; line-height: 84px; font-weight: 900; font-variant-numeric: tabular-nums; letter-spacing: -0.03em; color: #fff; text-shadow: 0 3px 0 rgba(0, 0, 0, 0.28); }
.old { animation: out 380ms var(--e) 560ms both; }
.new { animation: in 520ms var(--spr) 640ms both; }
@keyframes out { to { transform: translateY(-100%); opacity: 0; } }
@keyframes in { from { transform: translateY(100%); opacity: 0; } }

/* Tia lửa bung ra lúc đóng dấu, nằm sau khiên (đứng trước .crest trong DOM) */
.spark { position: absolute; left: 50%; top: 46%; width: var(--s); height: var(--s); margin: calc(var(--s) / -2); border-radius: 2px; rotate: 45deg; background: #fff; opacity: 0; animation: burst 820ms var(--e) calc(900ms + var(--i) * 10ms) forwards; }
.spark.gold { background: #ffd35b; }
@keyframes burst { 0% { opacity: 1; translate: 0 0; } 100% { opacity: 0; translate: var(--x) var(--y); scale: 0.4; } }

/* Ruy băng danh hiệu: bung ngang từ giữa, chữ hiện sau */
.ribbon { margin-top: -30px; position: relative; filter: drop-shadow(0 4px 0 #a35f00); animation: unfurl 480ms var(--spr) 1000ms both; }
.ribbon span { display: inline-flex; align-items: center; gap: 8px; min-width: 190px; justify-content: center; padding: 9px 30px 10px; background: linear-gradient(#ffd866, #f5b100);
  clip-path: polygon(0 0, 100% 0, calc(100% - 16px) 50%, 100% 100%, 0 100%, 16px 50%); color: #3b2200; font-weight: 900; font-size: calc(18px * var(--k)); letter-spacing: 0.01em; }
.ribbon em { font-style: normal; font-size: calc(12px * var(--k)); padding: 2px 8px; border-radius: 999px; background: #3b2200; color: #ffd866; }
@keyframes unfurl { from { opacity: 0; transform: scaleX(0.3); } }

h1 { margin: 14px 0 0; color: #fff; font-size: calc(32px * var(--k)); letter-spacing: -0.02em; text-shadow: 0 2px 0 rgba(0, 0, 0, 0.25); animation: rise 460ms var(--e) 1180ms both; }
@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
.mile { display: inline-flex; align-items: center; gap: 6px; margin: 8px 0 0; font-weight: 800; font-size: calc(16px * var(--k)); color: #ffd866; animation: rise 420ms var(--e) 1320ms both; }
.gifts { list-style: none; margin: 4px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.gifts li { display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px 8px 10px; border-radius: 14px; font-weight: 800; font-size: calc(15px * var(--k));
  background: rgba(255, 255, 255, 0.1); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18), 0 3px 0 rgba(0, 0, 0, 0.2); animation: pop 460ms var(--spr) calc(1420ms + var(--i) * 120ms) both; }
@keyframes pop { from { opacity: 0; transform: translateY(10px) scale(0.95); } }
.btn { position: relative; width: 100%; max-width: 380px; animation: rise 420ms var(--e) 1500ms both; }
@media (prefers-reduced-motion: reduce) { .glint { animation: none; } .old { display: none; } }
</style>
