<script setup lang="ts">
// Cảnh 4, đêm. Máy quay tiến lại ngôi nhà đang có điện thoại reo, nhấc mái ra, thấy bà đang lo; Ớt bay vào trả lời.
const small = useMedia(MAN_DOC)
const el = ref<HTMLElement | null>(null)
const { buoc, gan } = useCuon(el, ({ tl, nho }) => {
  tl.fromTo('.nha', { scale: 0.46, y: '10vh' }, { scale: 1, y: 0, duration: 30, ease: 'power1.inOut' }, 0).to('.nha', { scale: nho ? 1.32 : 1.24, duration: 30, ease: 'power1.inOut' }, 30)
  tl.to('.vo', { y: nho ? '-14%' : '-34%', x: '5%', rotation: 5, duration: 14, ease: 'power2.in' }, 30).to('.vo', { y: nho ? '-20%' : '-125%', x: nho ? '125%' : '34%', rotation: 24, duration: 14 }, 44).to('.vo', { autoAlpha: 0, duration: 4 }, 54)
  tl.fromTo('.ot-x', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 57)
  tl.fromTo('.ot-x', { x: nho ? '55vw' : '30vw' }, { x: 0, duration: 16, ease: 'power1.out' }, 58).fromTo('.ot-y', { y: '-72vh', rotation: 16 }, { y: 0, rotation: 0, duration: 16, ease: 'power2.in' }, 58)
}, { moc: [16, 34, 50, 73, 76, 84] })
const ba = computed(() => (['phone', 'phone', 'surprised', 'worried', 'worried', 'think', 'relieved'] as const)[buoc.value]!)
const ot = computed(() => (['happy', 'happy', 'happy', 'happy', 'think', 'think', 'determined'] as const)[buoc.value]!)
</script>

<template>
  <section ref="el" class="canh dem-c" data-troi="dem" data-che>
    <div class="khung" :class="`t${buoc}`">
      <div class="loi">
        <h2>Gặp tin lạ thì hỏi Ớt</h2>
        <p>Dán tin nhắn vào hỏi Ớt, hoặc gửi link cho người thân xem giúp.</p>
      </div>
      <img class="lop xom a" src="/art/dao/family-dem.webp" alt="" width="560" height="560" loading="lazy">
      <img class="lop xom b" src="/art/dao/school-dem.webp" alt="" width="560" height="560" loading="lazy">
      <div class="lop nha">
        <img src="/art/canh/nha-trong-dem.webp" srcset="/art/canh/nha-trong-dem-nho.webp 585w, /art/canh/nha-trong-dem.webp 1300w" sizes="(max-width: 760px) 100vw, 60vw" alt="" width="1300" height="1300" loading="lazy">
        <div class="ba"><FilmActor v-if="gan" who="ba" :pose="ba" :talk="buoc === 3" /></div>
        <div class="ot-x"><div class="ot-y"><Vet v-if="gan" :mood="ot" :size="small ? 78 : 132" no-tap /></div></div>
        <img class="vo" src="/art/canh/nha-vo-dem.webp" srcset="/art/canh/nha-vo-dem-nho.webp 585w, /art/canh/nha-vo-dem.webp 1300w" sizes="(max-width: 760px) 100vw, 60vw" alt="" width="1300" height="1300" loading="lazy">
        <div class="reo"><i /><i /><img src="/art/icon/goi.webp" alt="" width="64" height="64"></div>
      </div>
      <p class="bb hoi">Có người gọi báo con tôi bị tai nạn, bắt chuyển tiền gấp. Thật không?</p>
      <p class="bb nghi" aria-hidden="true"><i /><i /><i /></p>
      <p class="bb dap"><img src="/vet/mini-determined.webp" alt="" width="46" height="46">Rất có thể là lừa đảo. Gác máy, gọi thẳng cho con hoặc nhà trường trước đã.</p>
    </div>
  </section>
</template>

<style scoped>
.dem-c { --dai: 380; --s: min(58vw, 98vh); --v: 132px; }
.dem-c .loi { width: min(30vw, 440px); }
.nha { width: var(--s); aspect-ratio: 1; left: 69.5%; top: 50%; margin: calc(var(--s) * -0.48) 0 0 calc(var(--s) / -2); transform-origin: 50% 47%; z-index: 2; }
.nha > img { position: absolute; inset: 0; }
.vo { z-index: 4; will-change: transform; transform-origin: 60% 30%; }
.ba { position: absolute; left: 53.5%; top: 58.5%; width: 14.5%; translate: -50% -100%; z-index: 2; } .ba :deep(.actor) { width: 100%; }
.ot-x { position: absolute; left: calc(37.5% - var(--v) / 2); top: calc(60% - var(--v)); z-index: 3; }
.xom { opacity: 0.55; } .xom.a { width: 13vw; left: 5vw; top: 13vh; } .xom.b { width: 12vw; left: 20vw; bottom: 3vh; }
.reo { position: absolute; left: 47%; top: 34%; width: 15%; aspect-ratio: 1; display: grid; place-items: center; z-index: 5; transition: opacity 300ms, transform 400ms var(--ease); }
.reo img { width: 62% !important; animation: lac 1.1s ease-in-out infinite; } .reo i { position: absolute; inset: 0; border-radius: 50%; border: 5px solid #ffd35a; animation: song 1.5s ease-out infinite; } .reo i + i { animation-delay: 0.75s; }
@keyframes lac { 0%, 50%, 100% { rotate: 0deg; } 8%, 24%, 40% { rotate: -13deg; } 16%, 32% { rotate: 13deg; } }
@keyframes song { from { transform: scale(0.5); opacity: 1; } to { transform: scale(1.6); opacity: 0; } }
:is(.t2, .t3, .t4, .t5, .t6) .reo { opacity: 0; transform: scale(0.7); }
.bb { position: absolute; z-index: 6; margin: 0; padding: 18px 22px; border-radius: 26px; font-size: calc(clamp(18px, 1.5vw, 23px) * var(--k)); font-weight: 700; line-height: 1.42; box-shadow: 0 20px 40px -18px rgba(3, 8, 36, 0.7); transition: opacity 260ms var(--ease), transform 460ms var(--spring); }
.hoi { right: 4vw; top: 11vh; width: min(30vw, 420px); background: #fff; color: #12263a; border-bottom-left-radius: 6px; transform-origin: 0 100%; }
.dap { left: 47vw; bottom: 7vh; width: min(37vw, 520px); display: flex; gap: 14px; align-items: center; background: #ffd35a; color: #2f1d00; border-top-left-radius: 6px; transform-origin: 0 0; font-weight: 800; } .dap img { flex: none; border-radius: 50%; background: #fff; }
.nghi { left: 47vw; bottom: 7vh; display: flex; gap: 8px; background: #ffd35a; padding: 20px 24px; } .nghi i { width: 12px; height: 12px; border-radius: 50%; background: #7a5200; animation: nhun 900ms infinite; } .nghi i:nth-child(2) { animation-delay: 130ms; } .nghi i:nth-child(3) { animation-delay: 260ms; }
@keyframes nhun { 50% { transform: translateY(-6px); opacity: 0.5; } }
.phim[data-chay] :is(.t0, .t1, .t2) .hoi, .phim[data-chay] :is(.t0, .t1, .t2, .t3, .t4, .t5) .dap, .phim[data-chay] .khung:not(.t5) .nghi { opacity: 0; transform: translateY(24px) scale(0.86); }
.phim:not([data-chay]) .nghi, .phim:not([data-chay]) .vo, .phim:not([data-chay]) .reo { display: none; }
@media (max-width: 760px) and (min-height: 501px), (max-aspect-ratio: 1/1) {
  .dem-c { --s: min(118vw, 66vh); --v: 78px; } .dem-c .loi { width: auto; }
  .nha { left: 50%; top: 60%; } .xom.a { display: none; } .xom.b { width: 24vw; left: -6vw; bottom: 3vh; }
  .bb { padding: 13px 16px; border-radius: 20px; line-height: 1.35; } .hoi { right: 16px; left: 22vw; width: auto; top: 29vh; } .dap { left: 14px; right: 14px; width: auto; bottom: max(3vh, 90px); } .nghi { left: 14px; bottom: max(3vh, 90px); }
}
@media (max-aspect-ratio: 1/1) and (max-height: 700px) { .nha { top: 66%; --s: min(112vw, 58vh); } :is(.t3, .t4, .t5, .t6) .loi p { opacity: 0; } .loi p { transition: opacity 240ms; } .hoi { top: 146px; left: 12vw; } .dap, .nghi { bottom: 14px; } }
@media (max-height: 500px) and (orientation: landscape) {
  .dem-c { --s: 78vh; } .nha { left: 53%; top: 60%; } .ot-y { scale: 0.52; transform-origin: 50% 100%; }
  .hoi, .dap, .nghi { right: 14px; left: auto; } .hoi, .dap { width: 37vw; padding: 10px 14px; line-height: 1.34; } .hoi { top: 82px; } .dap, .nghi { bottom: 10px; } .dap img { display: none; }
}
@media (max-height: 340px) and (orientation: landscape) { .phim[data-chay] .t6 .hoi { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .khung { height: 100vh !important; } }
</style>
