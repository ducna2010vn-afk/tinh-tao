<script setup lang="ts">
// Cảnh 5, từ đêm sang rạng đông. Máy quay chạy ngang theo Ớt nhảy qua bảy đảo; đảo nào Ớt đặt chân thì từ đêm hóa ngày và đèn lồng sáng.
const DAO = [['house', 0], ['mailbox', -9], ['shop', 4], ['scooter', -11], ['school', 2], ['bank', -8], ['', 3]] as const
const N = DAO.length, DAU = 12, NHAY = 11.4 // mốc nhảy đầu tiên, độ dài một cú nhảy
const small = useMedia(MAN_DOC)
const el = ref<HTMLElement | null>(null)
const { buoc, gan } = useCuon(el, ({ tl, nho }) => {
  const cao = nho && innerHeight < 700 ? 9 : 17 // màn thấp thì nhảy thấp, kẻo Ớt che số ngày
  const b = nho ? 74 : 31, dau = nho ? 50 : 40, cuoi = nho ? 50 : 60
  tl.fromTo('.duong', { x: `${dau + (nho ? 0 : 22)}vw` }, { x: `${dau}vw`, duration: DAU, ease: 'power1.out' }, 0).to('.duong', { x: `${cuoi - (N - 1) * b}vw`, duration: NHAY * (N - 1), ease: 'none' }, DAU)
  for (let i = 1; i < N; i++) {
    const t = DAU + (i - 1) * NHAY, y0 = DAO[i - 1]![1], y1 = DAO[i]![1]
    tl.to('.ot-x', { x: `${i * b}vw`, duration: NHAY * 0.8, ease: 'sine.inOut' }, t + NHAY * 0.1)
    tl.to('.ot-y', { y: `${Math.min(y0, y1) - cao}vh`, rotation: i % 2 ? 9 : -9, duration: NHAY * 0.4, ease: 'power2.out' }, t + NHAY * 0.1).to('.ot-y', { y: `${y1}vh`, rotation: 0, duration: NHAY * 0.4, ease: 'power2.in' }, t + NHAY * 0.5)
  }
  tl.from('.xu', { x: 0, y: 0, scale: 0.4, autoAlpha: 0, duration: 9, ease: 'power3.out' }, 84).to('.xu', { y: '+=10vh', autoAlpha: 0, duration: 7, ease: 'power1.in' }, 93)
}, { moc: DAO.map((_, i) => (i ? DAU + i * NHAY - 1.4 : 3)) })
// chấm nối hai đảo, theo cung
const CHAM = DAO.slice(1).flatMap(([, y1], i) => [0.3, 0.42, 0.54, 0.66].map(t => ({ i, x: i + t, y: DAO[i]![1] + (y1 - DAO[i]![1]) * t - Math.sin(Math.PI * t) * 5 })))
const ngay = computed(() => Math.max(1, buoc.value))
</script>

<template>
  <section ref="el" class="canh ngay-c" data-troi="rang">
    <div class="khung">
      <div class="loi">
        <h2>Mỗi ngày một bài</h2>
        <p>Giữ chuỗi ngày, tích KN, cuối chương đấu ải trùm.</p>
        <div class="chuoi" aria-hidden="true"><img src="/art/thuong/lua.webp" alt="" width="420" height="560" loading="lazy"><img :key="ngay" class="so" :src="`/art/so/${ngay}.webp`" alt="" width="208" height="260"><b>ngày liền</b></div>
      </div>
      <div class="lop duong">
        <i v-for="(c, i) in CHAM" :key="i" class="cham" :class="{ sang: buoc > c.i + 1 }" :style="{ left: `calc(var(--b) * ${c.x})`, top: c.y + 'vh' }" />
        <div v-for="([ten, y], i) in DAO" :key="i" class="tram" :class="{ sang: buoc > i, cuoi: !ten }" :style="{ left: `calc(var(--b) * ${i})`, top: y + 'vh' }">
          <template v-if="ten"><img class="d" :src="`/art/dao/${ten}-dem.webp`" alt="" width="560" height="560" loading="lazy"><img class="n" :src="`/art/dao/${ten}.webp`" alt="" width="560" height="560" loading="lazy"></template>
          <template v-else><img class="d" src="/art/be/5-dem.webp" alt="" width="680" height="453" loading="lazy"><img class="n" src="/art/be/5.webp" alt="" width="680" height="453" loading="lazy"><img class="ruong dong" src="/art/thuong/ruong-dong.webp" alt="" width="900" height="800" loading="lazy"><img class="ruong mo-r" src="/art/thuong/ruong-mo.webp" alt="" width="900" height="800" loading="lazy"><img class="vm" src="/art/nut/trum.webp" alt="" width="320" height="320" loading="lazy"></template>
          <span class="den"><img class="d" src="/art/thuong/den-tat.webp" alt="" width="200" height="280" loading="lazy"><img class="n" src="/art/thuong/den-sang.webp" alt="" width="200" height="280" loading="lazy"></span>
        </div>
        <img v-for="i in 12" :key="i" class="lop xu" src="/art/icon/coin.webp" alt="" width="54" height="54" loading="lazy" :style="{ left: `calc(var(--b) * ${N - 1} + ${Math.cos(i * 2.4) * 13}vw)`, top: `${-16 + Math.sin(i * 2.4) * 15}vh` }">
        <div class="ot-x"><div class="ot-y"><Vet v-if="gan" :mood="buoc >= N ? 'cheer' : 'happy'" :size="small ? 104 : 150" no-tap /></div></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ngay-c { --dai: 480; --b: 31vw; --d: min(25vw, 42vh); --v: 150px; }
.ngay-c .loi { top: calc(68px + 5vh); bottom: auto; right: var(--mep); width: auto; }
.chuoi { position: absolute; right: 0; top: 0; display: flex; align-items: center; gap: 4px; height: clamp(64px, 11vh, 104px); font-size: clamp(22px, 2vw, 30px); } .chuoi img { height: 100%; width: auto; } .chuoi b { margin-left: 8px; font-weight: 900; }
.so { animation: nay 420ms var(--spring); } @keyframes nay { from { transform: scale(0.6) rotate(-12deg); } }
.duong { left: 0; top: 62vh; width: 0; height: 0; z-index: 2; }
.tram { position: absolute; width: var(--d); aspect-ratio: 1; translate: -50% -46%; }
.tram > img { position: absolute; inset: 0; width: 100%; height: auto; }
.tram .n { opacity: 0; } .tram.sang .n { opacity: 1; } .phim[data-chay] .tram .n { transition: opacity 380ms; }
.tram.sang > .n { animation: am 520ms var(--spring); } @keyframes am { 35% { transform: translateY(7px) scale(0.985); } }
.den { position: absolute; right: -9%; top: -4%; width: 21%; transform-origin: 50% 0; animation: dua 3.4s ease-in-out infinite alternate; } .den img { width: 100%; height: auto; } .den .n { position: absolute; inset: 0; }
@keyframes dua { from { rotate: -6deg; } to { rotate: 6deg; } }
.cham { position: absolute; width: 16px; height: 11px; margin: 7.5vh 0 0 -8px; border-radius: 50%; background: rgba(255, 255, 255, 0.35); } .cham.sang { background: #ffd23d; } .phim[data-chay] .cham { transition: background-color 300ms; }
.cuoi { translate: -50% -22%; width: calc(var(--d) * 1.25); aspect-ratio: 680 / 453; } .cuoi .den { display: none; }
.tram .ruong { inset: auto; left: 26%; bottom: 44%; width: 58%; } .mo-r { opacity: 0; } .sang .mo-r { opacity: 1; animation: nay 460ms var(--spring); } .sang .dong { opacity: 0; } .tram .vm { inset: auto; left: 45%; bottom: 118%; width: 20%; }
.ot-x { position: absolute; left: calc(var(--d) * -0.27 - var(--v) / 2); top: calc(var(--d) * 0.3 - var(--v)); z-index: 5; }
.xu { width: 54px; }
.phim:not([data-chay]) .xu { display: none; }
@media (max-width: 760px) and (min-height: 501px), (max-aspect-ratio: 1/1) {
  .ngay-c { --b: 74vw; --d: min(68vw, 38vh); --v: 104px; } .ngay-c .loi { width: auto; top: calc(92px + env(safe-area-inset-top)); } .chuoi { position: static; margin-top: 2vh; justify-content: center; height: 10vh; }
  .duong { top: 66vh; } .cham { width: 13px; height: 9px; }
}
@media (max-aspect-ratio: 1/1) and (max-height: 700px) { .ngay-c .loi { top: 82px; } .chuoi { height: 52px; margin-top: 4px; } .duong { top: 70vh; } .ngay-c { --d: min(60vw, 34vh); --v: 84px; } .ot-y { scale: 0.8; transform-origin: 50% 100%; } }
@media (max-height: 500px) and (orientation: landscape) { .duong { top: 70vh; } .chuoi { height: 40px; margin: 0; } .ngay-c .loi { top: 80px; } .ot-x { scale: 0.62; } }
@media (max-height: 340px) and (orientation: landscape) { .ngay-c { --d: 36vh; } .ngay-c .loi { top: 74px; } .ngay-c .loi p { max-width: 56vw; } .duong { top: 79vh; } .ot-x { scale: 0.5; } }
@media (prefers-reduced-motion: reduce) { .khung { height: 100vh !important; } .duong { transform: translateX(40vw); } }
</style>
