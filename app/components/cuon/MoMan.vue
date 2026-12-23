<script setup lang="ts">
// Cảnh 1, buổi sáng. Cuộn thì máy quay lao vào làng rồi xuyên mây; mép mây kéo lên như màn sân khấu, để lộ cảnh trưa đã ghim sẵn bên dưới.
const emit = defineEmits<{ batDau: []; dangNhap: []; nut: [thay: boolean] }>()
const night = useNight(), small = useMedia(MAN_DOC)
const dem = computed(() => night.value ? '-dem' : '')
const el = ref<HTMLElement | null>(null), nut = ref<HTMLElement | null>(null)
const { chay, buoc } = useCuon(el, ({ tl, nho }) => {
  tl.to('.loi-mo', { y: () => -0.42 * innerHeight, duration: 50 }, 0).to('.loi-mo', { autoAlpha: 0, duration: 18, ease: 'power1.in' }, 18)
  tl.to('.lang', { scale: nho ? 2.5 : 2.9, x: () => (nho ? 0 : -0.17 * innerWidth), y: () => (nho ? -0.3 : -0.12) * innerHeight, duration: 96, ease: 'power1.in' }, 0)
  tl.to('.x1', { x: '-46vw', y: '-14vh', scale: 1.9, duration: 80, ease: 'power1.in' }, 0).to('.x2', { x: '-40vw', y: '26vh', scale: 2.2, duration: 80, ease: 'power1.in' }, 0).to('.x3', { x: '44vw', y: '-24vh', scale: 1.8, duration: 80, ease: 'power1.in' }, 0)
  tl.to('.g1', { x: '26vw', y: '-34vh', scale: 3.4, duration: 90, ease: 'power2.in' }, 8).to('.g2', { x: '-30vw', y: '-40vh', scale: 3.6, duration: 90, ease: 'power2.in' }, 8).to('.g3', { y: nho ? '-28vh' : '-56vh', scale: 3.2, duration: 84, ease: 'power2.in' }, 14)
  tl.fromTo('.phu', { autoAlpha: 0 }, { autoAlpha: 1, duration: 15 }, 84)
  tl.set(['.lang', '.xa', '.g'], { autoAlpha: 0 }, 99.4) // mây che kín rồi thì cất cảnh, kẻo đáy đảo thò xuống cảnh sau
}, { moc: [12] })
onMounted(() => {
  const io = new IntersectionObserver(([e]) => emit('nut', e!.isIntersecting))
  io.observe(nut.value!); onBeforeUnmount(() => io.disconnect())
})
watch(buoc, b => chay.value && emit('nut', b === 0))
</script>

<template>
  <section ref="el" class="canh mo" data-troi="sang">
    <div class="khung">
      <div class="lop xa x1"><img class="troi-noi" :src="`/art/dao/school${dem}.webp`" alt="" width="560" height="560"></div>
      <div class="lop xa x2"><img class="troi-noi" :src="`/art/dao/mailbox${dem}.webp`" alt="" width="560" height="560" loading="lazy"></div>
      <div class="lop xa x3"><img class="troi-noi" :src="`/art/dao/scooter${dem}.webp`" alt="" width="560" height="560" loading="lazy"></div>
      <div class="lop lang">
        <div class="vao">
          <img :src="`/art/canh/lang${dem}.webp`" :srcset="`/art/canh/lang${dem}-nho.webp 990w, /art/canh/lang${dem}.webp 2200w`" sizes="(max-width: 760px) 80vw, 82vw" alt="" width="2200" height="1660" fetchpriority="high">
          <div class="ot"><div class="roi"><Vet mood="wave" :size="small ? 128 : 236" no-tap /></div></div>
        </div>
      </div>
      <div class="loi loi-mo">
        <h1>Tập nhận ra lừa đảo trước khi gặp thật</h1>
        <div ref="nut" class="ctas">
          <button class="btn" @click="$emit('batDau')">Bắt đầu ngay</button>
          <button class="btn ghost" @click="$emit('dangNhap')">Tôi đã có tài khoản</button>
        </div>
      </div>
      <img class="lop g g1" :src="`/art/canh/may-1${dem}.webp`" :srcset="`/art/canh/may-1${dem}${dem ? '' : '-nho'}.webp 585w, /art/canh/may-1${dem}.webp 1300w`" sizes="60vw" alt="">
      <img class="lop g g2" :src="`/art/canh/may-2${dem}.webp`" alt="">
      <img class="lop g g3" :src="`/art/canh/may-1${dem}.webp`" alt="">
      <div class="lop phu"><img v-for="i in 8" :key="i" :class="['pm', 'pm' + i, { 'troi-noi': i % 2 }]" :src="`/art/canh/may-${2 - i % 2}${dem}.webp`" alt="" loading="lazy"></div>
      <div class="lop mep-may" />
    </div>
  </section>
</template>

<style scoped>
.mo { --dai: 230; --trang: #fff; --sau: #a9d3fb; z-index: 3; }
.phim[data-chay] .mo { margin-bottom: -100vh; }
.toi .mo { --trang: #40558a; --sau: #1d2c5c; }
.phim[data-chay] .khung { overflow: visible; }
.phim .loi-mo { width: min(43vw, 660px); bottom: 7vh; }
h1 { font-size: clamp(40px, 5.3vw, 86px); line-height: 1.06; letter-spacing: -0.03em !important; animation: len 700ms var(--ease) both; }
.ctas { display: flex; flex-direction: column; gap: 12px; width: min(100%, 350px); margin-top: clamp(24px, 4vh, 40px); animation: len 700ms 120ms var(--ease) both; }
.ctas .btn { min-height: 64px; font-size: calc(21px * var(--k)); }
@keyframes len { from { opacity: 0; transform: translateY(26px); } }
.lang { width: min(82vw, 148vh); right: max(-14vw, -19vh); bottom: -7vh; transform-origin: 50% 58%; }
.vao { position: relative; animation: vao 1300ms var(--ease) both; }
@keyframes vao { from { transform: translateY(16vh) scale(0.94); } }
.vao > img { width: 100%; height: auto; }
.ot { position: absolute; left: 50%; top: 66.4%; translate: -50% -100%; }
.roi { animation: roi 900ms 420ms cubic-bezier(0.3, 1.35, 0.5, 1) both; }
@keyframes roi { from { opacity: 0; transform: translateY(-46vh) rotate(-14deg); } 30% { opacity: 1; } }
.xa { opacity: 0.86; }
.x1 { width: 13vw; left: 42vw; top: 11vh; } .x2 { width: 15vw; left: 3vw; bottom: 3vh; } .x3 { width: 9vw; right: 3vw; top: 34vh; opacity: 0.7; }
.troi-noi { animation: noi 7s ease-in-out infinite alternate; } .x2 .troi-noi { animation-duration: 9s; animation-delay: -4s; } .x3 .troi-noi { animation-delay: -2s; }
@keyframes noi { from { transform: translateY(-9px); } to { transform: translateY(9px); } }
.g { z-index: 6; }
.g1 { width: 46vw; left: -14vw; bottom: -9vh; } .g2 { width: 50vw; right: -16vw; bottom: -13vh; } .g3 { width: 52vw; left: 22vw; bottom: -26vh; }
.phu { z-index: 7; inset: 0; overflow: hidden; background: linear-gradient(var(--sau) 45%, var(--trang) 90%); opacity: 0; visibility: hidden; }
.phim .phu > .pm { position: absolute; width: max(78vw, 84vh); height: auto; }
.phim .phu > .pm1 { left: -24vw; top: -14vh; } .phim .phu > .pm2 { right: -26vw; top: -4vh; } .phim .phu > .pm3 { left: -6vw; top: 14vh; } .phim .phu > .pm4 { right: -34vw; top: 30vh; } .phim .phu > .pm5 { left: -34vw; top: 36vh; } .phim .phu > .pm6 { right: -14vw; top: 52vh; } .phim .phu > .pm7 { left: -22vw; top: 66vh; } .phim .phu > .pm8 { right: -30vw; top: 76vh; }
.phu::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 34vh; background: linear-gradient(transparent, var(--trang) 85%); }
.mep-may { display: none; z-index: 7; left: 0; right: 0; top: calc(100% - 2px); height: 22vh; background: var(--trang); -webkit-mask: url(/art/thuong/may-nen.webp) 50% 0 / auto 100% repeat-x; mask: url(/art/thuong/may-nen.webp) 50% 0 / auto 100% repeat-x; transform: scaleY(-1); }
.phim[data-chay] .mep-may { display: block; }
@media (max-width: 760px) and (min-height: 501px), (max-aspect-ratio: 1/1) {
  .phim .loi-mo { width: auto; bottom: auto; }
  h1 { font-size: clamp(35px, 9.6vw, 74px); }
  .ctas { margin: 18px auto 0; gap: 8px; } .ctas .btn { min-height: 58px; }
  .lang { width: max(112vw, 74vh); left: 50%; right: auto; margin-left: calc(max(112vw, 74vh) / -2); bottom: -3vh; }
  .x1 { width: 27vw; left: -8vw; top: 45vh; } .x2, .x3 { display: none; }
  .g1 { width: 84vw; left: -36vw; } .g2 { width: 88vw; right: -40vw; } .g3 { width: 100vw; left: 0; bottom: -13vh; }
}
@media (max-height: 500px) and (orientation: landscape) {
  h1 { font-size: 34px; } .ctas { margin-top: 12px; gap: 6px; } .ctas .btn { min-height: 50px; font-size: 18px; }
  .lang { width: 58vw; right: -4vw; bottom: -14vh; } .ot { scale: 0.62; transform-origin: 50% 100%; }
}
@media (max-height: 340px) and (orientation: landscape) { h1 { font-size: 26px; } }
@media (prefers-reduced-motion: reduce) { .khung { height: 100vh !important; } }
</style>
