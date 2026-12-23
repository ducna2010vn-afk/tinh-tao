<script setup lang="ts">
// Mở chương 2. Tàu cướp biển đi qua sáu bước; Ớt hạ rào trước bước năm, tàu dội lại, hai bước sau chìm mất.
import { STEPS } from '~/data/gioi-thieu'
const night = useNight(), small = useMedia(MAN_DOC)
const dem = computed(() => night.value ? '-dem' : '')
const el = ref<HTMLElement | null>(null)
const { buoc, gan } = useCuon(el, ({ tl, nho }) => {
  const b = parseFloat(getComputedStyle(el.value!).getPropertyValue('--b')), giua = nho ? 50 : 56, DI = 13 // bề ngang một chặng, chỗ tàu trên màn hình, thời gian một chặng
  const x = (i: number) => `${giua - i * b}vw`
  tl.fromTo('.duong', { x: x(-0.25) }, { x: x(0), duration: 6 }, 0).to('.duong', { x: x(3), duration: DI * 3 }, 6).to('.duong', { x: x(nho ? 3.28 : 3.6), duration: 14, ease: 'sine.inOut' }, 45)
  // rào hạ rồi thì đi tiếp qua bước 5 và 6 cho đọc đủ, hai bước ấy mới chìm; màn đứng quay lại chỗ Ớt
  if (nho) tl.to('.duong', { x: x(4), duration: 7, ease: 'sine.inOut' }, 69).to('.duong', { x: x(5), duration: 7, ease: 'sine.inOut' }, 80).to('.duong', { x: x(3.28), duration: 7, ease: 'sine.inOut' }, 92)
  else tl.to('.duong', { x: x(4.3), duration: 9, ease: 'sine.inOut' }, 69)
  tl.fromTo('.tau-x', { x: `${-b * 0.9}vw` }, { x: 0, duration: 6, ease: 'power1.out' }, 0).to('.tau-x', { x: `${3 * b}vw`, duration: DI * 3 }, 6).to('.tau-x', { x: `${(nho ? 3.06 : 3.24) * b}vw`, duration: 13, ease: 'power2.in' }, 51)
  tl.fromTo('.can', { rotation: -76 }, { rotation: 0, duration: 7, ease: 'bounce.out' }, 56)
  tl.to('.tau-x', { x: `${(nho ? 2.94 : 2.92) * b}vw`, duration: 12, ease: 'power3.out' }, 64).fromTo('.tau-l', { rotation: 0 }, { keyframes: { rotation: [0, -13, 7, -4, 0] }, duration: 14 }, 64)
  tl.to('.duong:not(.bang) .chim', { y: '46vh', rotation: (i: number) => (i ? -16 : 14), duration: nho ? 9 : 14, stagger: nho ? 11 : 4, ease: 'power2.in' }, nho ? 77 : 82)
  tl.to('.bang .chim', { autoAlpha: 0, y: '6vh', duration: nho ? 4 : 8, stagger: nho ? 11 : 4 }, nho ? 79 : 85)
  tl.fromTo('.s1', { x: 0 }, { x: '-22vw', duration: 100 }, 0).fromTo('.s2', { x: 0 }, { x: '-46vw', duration: 100 }, 0)
}, { moc: [5, 19, 32, 45, 60, 65, 80] })
const mood = computed(() => (['idle', 'idle', 'idle', 'think', 'think', 'determined', 'surprised', 'cheer'] as const)[buoc.value]!)
</script>

<template>
  <div ref="el" class="canh sau">
    <div class="khung" :class="`t${buoc}`">
      <div class="loi">
        <h2><b class="stt">2</b>Sáu nhóm lừa đảo hay gặp</h2>
        <p>Kẻ lừa có hàng trăm chiêu, nhưng gần như chiêu nào cũng đi qua 6 bước. Chặn được một bước là vụ lừa có thể đổ.</p>
      </div>
      <i class="lop bien s1" />
      <div class="lop duong">
        <ul aria-hidden="true">
          <li v-for="(s, i) in STEPS" :key="s" :class="{ chim: i > 3 }" :style="{ '--i': i }"><img :src="`/art/be/${i + 1}${dem}.webp`" alt="" width="680" height="453" loading="lazy"></li>
        </ul>
        <div class="tau-x"><div class="tau-l"><div class="tau"><PirateShip v-if="gan" :mood="buoc > 5 ? 3 : buoc > 3 ? 1 : 2" /></div></div></div>
        <div class="rao"><img class="bong" :src="`/art/canh/may-2${dem || '-chieu'}.webp`" alt="" loading="lazy"><img class="can" src="/art/cong/can.webp" alt="" width="960" height="140" loading="lazy"><img class="tru" src="/art/cong/tru.webp" alt="" width="160" height="320" loading="lazy"><div class="ot"><Vet v-if="gan" :mood="mood" :size="small ? 84 : 140" no-tap /></div></div>
      </div>
      <i class="lop bien s2" />
      <div class="lop duong bang">
        <ol><li v-for="(s, i) in STEPS" :key="s" :class="{ chim: i > 3, qua: buoc > i, do: i === 3 || i === 4 }" :style="{ '--i': i }"><span class="noi"><b>{{ i + 1 }}</b>{{ s }}</span></li></ol>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sau { --dai: 560; --b: 30vw; --w1: #ef8a63; --w2: #d9684b; }
.toi .sau { --w1: #4a2752; --w2: #33193f; }
.sau .loi { top: calc(68px + 5vh); bottom: auto; width: min(64vw, 900px); }
.duong { left: 0; top: 66vh; width: 0; height: 0; z-index: 2; } .bang { top: 89vh; z-index: 5; }
ol, ul { list-style: none; margin: 0; padding: 0; }
li { position: absolute; left: calc(var(--b) * var(--i)); width: min(21vw, 34vh); top: 0; translate: -50% -34%; }
li img { width: 100%; height: auto; } li span { position: absolute; left: 50%; top: 0; translate: -50% 0; display: flex; align-items: center; gap: 10px; padding: 9px 18px 9px 9px; border-radius: 99px !important; font-size: calc(20px * var(--k)); font-weight: 900; line-height: 1.15; white-space: nowrap; color: var(--heading); }
li b { flex: none; width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; background: var(--brand); color: #fff; } li.do b { background: #d92f24; }
.phim[data-chay] li span { transition: scale 380ms var(--spring); } li.qua span { scale: 1.08; }
.tau-x { position: absolute; left: 0; top: 0; z-index: 2; } .tau-l { transform-origin: 50% 90%; } .tau { position: relative; --c: min(30vw, 50vh); width: var(--c); margin: calc(var(--c) * -0.98 + 22vh) 0 0 calc(var(--c) / -2); animation: nhap 3.2s ease-in-out infinite alternate; } .tau :deep(canvas) { width: 100%; }
@keyframes nhap { from { transform: translateY(-5px) rotate(-1.4deg); } to { transform: translateY(6px) rotate(1.4deg); } }
.rao { position: absolute; left: calc(var(--b) * 3.62); top: 19vh; z-index: 3; --p: min(6vw, 10vh); } .rao .bong { position: absolute; width: min(24vw, 40vh); height: auto; left: calc(min(24vw, 40vh) * -0.36); top: calc(var(--p) * -0.75); }
.tru { position: absolute; width: var(--p); height: auto; left: 0; bottom: 0; } .can { position: absolute; width: min(21vw, 35vh); height: auto; right: calc(var(--p) * -0.5); bottom: calc(var(--p) * 1.12); transform-origin: 92% 50%; }
.rao .ot { position: absolute; left: calc(var(--p) * 0.72); bottom: -2vh; }
.bien { left: -4vw; width: 170vw; height: 34vh; bottom: -7vh; background: var(--w1); -webkit-mask: url(/art/thuong/may-nen.webp) 0 0 / 40vh auto repeat-x, linear-gradient(#000 0 0) 0 100% / 100% calc(100% - 8vh) no-repeat; mask: url(/art/thuong/may-nen.webp) 0 0 / 40vh auto repeat-x, linear-gradient(#000 0 0) 0 100% / 100% calc(100% - 8vh) no-repeat; }
.s2 { height: 20vh; background: var(--w2); z-index: 4; }
@media (max-width: 760px) and (min-height: 501px), (max-aspect-ratio: 1/1) {
  .sau { --b: 80vw; } .sau .loi { width: auto; top: calc(92px + env(safe-area-inset-top)); }
  .duong { top: 66vh; } .bang { top: 90vh; } li { width: min(56vw, 30vh); } li span { font-size: calc(19px * var(--k)); }
  .tau { --c: min(60vw, 36vh); }
  .rao { left: calc(var(--b) * 3.52); --p: 48px; } .can { width: 46vw; } .rao .bong { width: 56vw; left: -20vw; }
  .bien { width: 260vw; }
}
@media (max-aspect-ratio: 1/1) and (max-height: 700px) { .sau .loi { top: 82px; } }
@media (max-height: 500px) and (orientation: landscape) { .sau { --b: 38vw; } .sau .loi { top: 80px; width: 92vw; } .sau .loi p { max-width: none; } .tau { --c: min(26vw, 41vh); } .duong { top: 64vh; } .bang { top: 86vh; } li span { font-size: 18px; padding: 5px 14px 5px 6px; } .rao .ot { scale: 0.55; transform-origin: 0 100%; } }
.phim:not([data-chay]) .khung { height: auto !important; min-height: 0; padding: 0 var(--mep); }
.phim:not([data-chay]) .loi { position: static; width: auto; max-width: 800px; padding: 90px 0 24px; text-align: left; }
.phim:not([data-chay]) .duong { position: static; width: auto; height: auto; }
.phim:not([data-chay]) ol { display: flex; flex-wrap: wrap; gap: 12px; }
.phim:not([data-chay]) li { position: relative; left: 0; width: auto; translate: none; }
.phim:not([data-chay]) .tau-x, .phim:not([data-chay]) .rao, .phim:not([data-chay]) .bien, .phim:not([data-chay]) .duong:not(.bang) { display: none; } .phim:not([data-chay]) li span { position: static; translate: none; }
</style>
