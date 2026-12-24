<script setup lang="ts">
// Bầu trời sau màn Học và màn chơi: màu theo phần học, mây 3D trôi, ban đêm có trăng sao
const sky = useState('sky', () => 1)
const night = useNight()
watchEffect(() => { const d = document.documentElement.dataset; d.sky = String(sky.value); if (night.value) d.night = ''; else delete d.night })
onBeforeUnmount(() => { delete document.documentElement.dataset.sky })
// [mây số, trái %, trên vh, rộng px, giây trôi]
const FAR = [[2, 62, 8, 190, 64], [1, 18, 34, 150, 52], [3, 78, 58, 210, 70], [2, 8, 82, 170, 58], [1, 55, 108, 190, 66], [3, 26, 132, 160, 60]]
const NEAR = [[1, -4, 22, 320, 46], [3, 82, 44, 360, 54], [2, 6, 92, 380, 50], [1, 74, 128, 340, 48], [3, -6, 168, 360, 56], [2, 80, 206, 320, 52]]
</script>

<template>
  <div class="sky" :class="{ night, play: $route.path === '/choi', nep: !NAV.some(n => n.to === $route.path) }" aria-hidden="true">
    <i class="sun" />
    <template v-if="night"><i class="stars" /><i class="stars two" /></template>
    <div v-if="night" class="field moon-f"><img class="moon" src="/art/icon/trang.webp" alt=""></div>
    <div v-for="(list, l) in [FAR, NEAR]" :key="l" class="field" :class="l ? 'near' : 'far'">
      <img v-for="([n, x, y, w, t], i) in list" :key="i" :src="`/art/may/${n}${night ? '-dem' : ''}.webp`" alt="" decoding="async" :style="{ left: x + '%', top: y + 'vh', width: `clamp(${w! * 0.55}px, ${w! / 14}vw, ${w}px)`, animationDuration: t + 's' }">
    </div>
  </div>
</template>

<style scoped>
.sky { position: fixed; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; background: linear-gradient(180deg, var(--sa) 0, var(--sa) 190px, var(--sb) 92%); }
.sun { position: absolute; left: -12vmax; top: -22vmax; width: 70vmax; height: 70vmax; border-radius: 50%; background: radial-gradient(closest-side, rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0)); }
.night .sun { opacity: 0.1; }
.field { position: absolute; inset: 0 0 auto; height: 100vh; }
/* vào bài: máy quay lướt xuyên mây tới trước; về lộ trình thì lùi lại */
.field { transition: scale 1100ms var(--ease); }
.play .far { scale: 1.12; } .play .near { scale: 1.4; }
.field img { position: absolute; height: auto; animation: drift 60s ease-in-out infinite alternate; }
.far { opacity: 0.75; }
.night .field { opacity: 0.55; } /* mây đêm chìm xuống để chữ sáng đè lên vẫn rõ */
.night .moon-f { opacity: 0.9; }
@keyframes drift { from { transform: translateX(-34px); } to { transform: translateX(34px); } }
@supports (animation-timeline: scroll()) {
  .field { animation: up linear both; animation-timeline: scroll(root block); }
  .far, .moon-f { --up: -70vh; } .near { --up: -150vh; }
}
@keyframes up { to { transform: translateY(var(--up)); } }
.field .moon { right: 25%; top: 42vh; width: clamp(64px, 9vw, 132px); animation: none; filter: drop-shadow(0 0 36px rgba(255, 226, 150, 0.45)); }
/* ngoài các tab: trăng nép góc trên, không nằm sau chữ */
.nep .moon { right: 2%; top: 11vh; width: 5.4vw; }
@media (max-width: 899px) { .nep .moon { display: none; } }
.stars { position: absolute; inset: 0; background-image: radial-gradient(1.6px 1.6px at 24px 38px, #fff, transparent), radial-gradient(1.2px 1.2px at 130px 92px, #cfe0ff, transparent), radial-gradient(2px 2px at 212px 168px, #fff, transparent), radial-gradient(1.2px 1.2px at 74px 214px, #ffe9b8, transparent), radial-gradient(1.4px 1.4px at 268px 24px, #dfe8ff, transparent); background-size: 300px 260px; opacity: 0.7; }
.stars.two { background-size: 410px 340px; background-position: 90px 60px; animation: twinkle 4s ease-in-out infinite alternate; }
@keyframes twinkle { from { opacity: 0.15; } to { opacity: 0.9; } }
</style>
