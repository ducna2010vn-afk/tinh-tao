<script setup lang="ts">
// Cảnh 3, hoàng hôn, cao trào của trang. Hai thế giới chồng khít nhau: mặt ngoài là ngân hàng tử tế, mặt trong là tàu cướp biển.
// Kính lúp là ô tròn overflow: hidden trượt bằng transform; ruột kính trượt ngược lại nên cảnh bên trong đứng yên. Không dùng clip-path để máy yếu vẫn mượt.
const night = useNight(), small = useMedia(MAN_DOC)
const dem = computed(() => night.value ? '-dem' : '')
const el = ref<HTMLElement | null>(null), khung = ref<HTMLElement | null>(null), o = ref<HTMLElement | null>(null), ruot = ref<HTMLElement | null>(null), kinh = ref<HTMLElement | null>(null)
const { buoc, gan } = useCuon(el, ({ tl, nho }) => {
  const k = { x: 1.25, y: 0.9, s: 1, m: 1.16 }
  const ve = () => {
    const W = khung.value!.clientWidth, H = khung.value!.clientHeight, R = o.value!.offsetWidth / 2, X = k.x * W, Y = k.y * H, q = k.m / k.s
    o.value!.style.transform = `translate3d(${X - R}px, ${Y - R}px, 0) scale(${k.s})`
    ruot.value!.style.transform = `translate3d(${R - X * q}px, ${R - Y * q}px, 0) scale(${q})`
    kinh.value!.style.transform = `translate3d(${X}px, ${Y}px, 0) scale(${k.s})`
  }
  ve(); tl.eventCallback('onUpdate', (f => () => { f?.(); ve() })(tl.eventCallback('onUpdate')))
  tl.from('.that .nh', { y: '24vh', duration: 14, ease: 'power2.out' }, 0).from('.that .duong-dan', { y: '30vh', duration: 14, ease: 'power2.out' }, 0)
  const u = 0.7, xa = nho ? 0.1 : 0.2, xb = nho ? 0.88 : 0.74
  tl.to(k, { x: xa, y: u, duration: 14, ease: 'power2.inOut' }, 6)
  tl.to(k, { x: xb, y: u, duration: 26, ease: 'sine.inOut' }, 22)
  tl.to(k, { x: 0.5, y: nho ? 0.48 : 0.46, duration: 14, ease: 'power2.inOut' }, 50)
  tl.to(k, { s: () => Math.hypot(innerWidth, innerHeight) / o.value!.offsetWidth * 1.35, m: 1, duration: 20, ease: 'power2.in' }, 68)
  tl.to(kinh.value!, { opacity: 0, duration: 5 }, 82)
  tl.to('.that .loi', { opacity: 0, duration: 6 }, nho && innerHeight >= 700 ? 70 : 51)
  tl.fromTo('.lo .tau', { y: '4vh', rotation: -3 }, { y: '-1vh', rotation: 2, duration: 40, ease: 'sine.inOut' }, 60)
  tl.from('.ket', { autoAlpha: 0, y: '6vh', duration: 7, ease: 'power2.out' }, 88)
  addEventListener('resize', ve)
  return () => removeEventListener('resize', ve)
}, { moc: [24, 34, 52, 88] })
const mood = computed(() => (['think', 'think', 'surprised', 'surprised', 'determined'] as const)[buoc.value]!)
</script>

<template>
  <section ref="el" class="canh soi" data-troi="chieu">
    <div ref="khung" class="khung">
      <div class="the that">
        <div class="loi">
          <h2>Lấy từ vụ lừa có thật</h2>
          <p>Mỗi tình huống dựa trên một chiêu lừa đã được công an hoặc báo chí cảnh báo. Bạn tập soi từng chi tiết nhỏ.</p>
        </div>
        <div class="lop nh"><img :src="`/art/dao/bank${dem}.webp`" alt="" width="560" height="560" loading="lazy"></div>
        <div class="lop duong-dan"><img src="/art/icon/khoa.webp" alt="" width="48" height="48"><span data-no-tr><s>https://</s>nganhang-hoantien.top<s>/nhan-tien</s></span></div>
      </div>
      <div ref="o" class="lop o" aria-hidden="true">
        <div ref="ruot" class="the lo">
          <img class="lop mu m1" src="/art/canh/may-1-dem.webp" alt="" loading="lazy"><img class="lop mu m2" src="/art/canh/may-2-dem.webp" alt="" loading="lazy">
          <div class="lop tau"><PirateShip v-if="gan" :mood="buoc >= 4 ? 3 : 2" /></div>
          <i class="song s1" /><i class="song s2" />
          <div class="lop duong-dan"><img src="/art/icon/canhbao.webp" alt="" width="48" height="48"><span data-no-tr><s>https://</s>nganhang<b>-hoantien.top</b><s>/nhan-tien</s></span></div>
          <strong class="lop nhan">Tên miền giả</strong>
        </div>
      </div>
      <div ref="kinh" class="lop kinh"><img src="/art/canh/kinh.webp" alt="" width="1100" height="1100" loading="lazy"></div>
      <p class="ket noi">Soi kỹ mới thấy kẻ lừa đứng sau.</p>
      <div class="lop ot"><Vet v-if="gan" :mood="mood" :size="small ? 112 : 186" no-tap /></div>
    </div>
    <i class="mep" :class="{ hien: buoc >= 4 }" />
  </section>
</template>

<style scoped>
.soi { --dai: 420; z-index: 2; --kd: min(23vw, 38vh); }
.the { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.that .loi { left: 50%; margin-left: -390px; width: 780px; top: calc(68px + 5vh); bottom: auto; text-align: center; }
.nh, .tau { width: min(30vw, 40vh); left: 50%; margin-left: calc(min(30vw, 40vh) / -2); top: 31.5vh; }
.tau { width: min(40vw, 58vh); margin-left: calc(min(40vw, 58vh) / -2); top: 23vh; }
.duong-dan { left: 50%; top: 70vh; width: min(80vw, 1120px); margin-left: calc(min(80vw, 1120px) / -2); margin-top: calc(min(3.4vw, 48px) * -1.05); height: calc(min(3.4vw, 48px) * 2.1); display: flex; align-items: center; justify-content: center; gap: 0.5em; border-radius: 999px; font-size: min(3.4vw, 48px); font-weight: 800; white-space: nowrap; background: #fff; color: #12263a; }
.phim .duong-dan > img { width: 1.1em; }
.o { left: 0; top: 0; width: var(--kd); height: var(--kd); border-radius: 50%; overflow: hidden; z-index: 6; transform: translate(-200vw, 0); }
.lo { width: 100vw; height: 100vh; transform-origin: 0 0; background: linear-gradient(#1a0f36, #5a1d3f 55%, #b1373b); }
.song { position: absolute; left: -6vw; right: -6vw; bottom: 0; height: 40vh; background: #4a1c4e; -webkit-mask: url(/art/thuong/may-nen.webp) 0 0 / 46vh auto repeat-x, linear-gradient(#000 0 0) 0 100% / 100% calc(100% - 9vh) no-repeat; mask: url(/art/thuong/may-nen.webp) 0 0 / 46vh auto repeat-x, linear-gradient(#000 0 0) 0 100% / 100% calc(100% - 9vh) no-repeat; animation: dap 3.6s ease-in-out infinite alternate; }
.s2 { height: 33vh; background: #2b1138; animation-duration: 2.7s; animation-direction: alternate-reverse; }
@keyframes dap { from { transform: translate(-3vw, 0); } to { transform: translate(3vw, 1.2vh); } }
.mu { width: 46vw; } .m1 { left: -8vw; top: 6vh; } .m2 { right: -10vw; top: 14vh; }
.lo .duong-dan { background: #2a1030; color: #cbb7d8; } .duong-dan s { text-decoration: none; } .lo s { opacity: 0.6; } .lo .duong-dan b { color: #ffd23d; text-decoration: underline wavy #ff6a5a; text-decoration-thickness: 4px; text-underline-offset: 10px; }
.nhan { left: 56%; top: calc(70vh - min(3.4vw, 48px) * 2.5); padding: 0.3em 0.8em; border-radius: 14px; background: #e93f3f; color: #fff; font-size: clamp(20px, 1.9vw, 28px); font-weight: 900; white-space: nowrap; }
.kinh { left: 0; top: 0; width: calc(var(--kd) / 2 / 0.2064); margin: calc(var(--kd) / 2 / 0.2064 * -0.2957) 0 0 calc(var(--kd) / 2 / 0.2064 * -0.317); transform-origin: 31.7% 29.57%; z-index: 7; }
.ket { position: absolute; z-index: 8; left: 50%; translate: -50% 0; top: 12vh; margin: 0; padding: 0.55em 1.1em; font-size: clamp(22px, 2.5vw, 36px); font-weight: 900; color: var(--heading); width: max-content; max-width: 90vw; text-align: center; text-wrap: balance; }
.ot { left: 3vw; bottom: 1.5vh; z-index: 8; }
.mep { position: absolute; left: 0; right: 0; top: calc(100% - 2px); height: 24vh; background: #2b1138; -webkit-mask: url(/art/thuong/may-nen.webp) 50% 0 / auto 100% repeat-x; mask: url(/art/thuong/may-nen.webp) 50% 0 / auto 100% repeat-x; transform: scaleY(-1); visibility: hidden; pointer-events: none; } .mep.hien { visibility: visible; }
.phim:not([data-chay]) .o, .phim:not([data-chay]) .kinh, .phim:not([data-chay]) .mep { display: none; }
@media (max-width: 760px) and (min-height: 501px), (max-aspect-ratio: 1/1) {
  .soi { --kd: min(54vw, 30vh); }
  .that .loi { left: 20px; right: 20px; width: auto; margin-inline: auto; }
  .nh { width: min(62vw, 31vh); margin-left: calc(min(62vw, 31vh) / -2); top: 36vh; } .tau { width: min(84vw, 44vh); margin-left: calc(min(84vw, 44vh) / -2); top: 32vh; }
  .duong-dan { width: 92vw; margin-left: -46vw; font-size: 6.4vw; height: 15vw; margin-top: -7.5vw; } .duong-dan s { display: none; }
  .nhan { left: 46%; top: calc(70vh - 7.5vw - 46px); } .mu { width: 90vw; } .m1 { left: -30vw; } .m2 { right: -36vw; top: 30vh; }
  .ot { left: 2vw; bottom: 4vh; } .ket { top: 17vh; }
}
@media (max-aspect-ratio: 1/1) and (max-height: 700px) { .nh { width: 21vh; margin-left: -10.5vh; top: 47vh; } .ket { top: 96px; } }
@media (max-height: 500px) and (orientation: landscape) { .that .loi { width: 90vw; margin-left: -45vw; top: 76px; } .that .nh { display: none; } .ot { scale: 0.5; transform-origin: 0 100%; } .ket { top: 80px; } .tau { top: 30vh; } }
.phim:not([data-chay]) .ket { top: auto; bottom: 11vh; } @media (max-width: 760px) and (min-height: 501px), (max-aspect-ratio: 1/1) { .phim:not([data-chay]) .ket { bottom: 15vh; } .phim:not([data-chay]) .duong-dan { top: 65vh; } }
@media (prefers-reduced-motion: reduce) { .khung { height: 100vh !important; } }
</style>
