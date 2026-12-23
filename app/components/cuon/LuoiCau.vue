<script setup lang="ts">
// Chương 4. Bảy lưỡi câu treo từ trời xuống. Lưỡi nào tới giữa màn hình thì dừng cho đọc câu lừa, rồi dây đứt, lưỡi câu đổ xuống thẻ và câu nghĩ lại hiện ra.
import { HOOKS } from '~/data/gioi-thieu'
const small = useMedia(MAN_DOC)
const el = ref<HTMLElement | null>(null)
const N = HOOKS.length, DAU = 4, CHANG = 13.4 // lúc lưỡi đầu tới giữa, quãng giữa hai lưỡi
const { buoc, gan } = useCuon(el, ({ tl }) => {
  const b = parseFloat(getComputedStyle(el.value!).getPropertyValue('--b')), giua = b > 60 ? 50 : 58 // khoảng cách giữa hai lưỡi lấy từ CSS, để cỡ màn nào cũng trượt hết bảy lưỡi
  // dừng ở mỗi lưỡi một đoạn cho kịp đọc, rồi mới sang lưỡi kế
  tl.fromTo('.day-ngang', { x: `${giua + b * 0.3}vw` }, { x: `${giua}vw`, duration: DAU, ease: 'power1.out' }, 0)
  for (let i = 1; i < N; i++) tl.to('.day-ngang', { x: `${giua - i * b}vw`, duration: CHANG * 0.52, ease: 'sine.inOut' }, DAU + CHANG * (i - 1) + CHANG * 0.48)
}, { moc: HOOKS.map((_, i) => DAU + CHANG * (i + 0.16)).concat(98) })
const mood = computed(() => (buoc.value > N ? 'cheer' : (['think', 'determined', 'happy'] as const)[buoc.value % 3]!))
</script>

<template>
  <div ref="el" class="canh cau-c">
    <div class="khung">
      <div class="loi"><h3 class="noi">Bảy lưỡi câu tâm lý</h3></div>
      <ol class="lop day-ngang">
        <li v-for="([ten, noi, nghi], i) in HOOKS" :key="ten" :class="{ dut: buoc > i }" :style="{ '--i': i }">
          <div class="treo" aria-hidden="true"><i class="day" /><img class="moc" :src="`/art/canh/cau-${i + 1}.webp`" alt="" width="440" height="600" loading="lazy"></div>
          <div class="the noi">
            <h4>{{ ten }}</h4>
            <p class="ke"><small>Kẻ lừa nói</small>{{ noi }}</p>
            <p class="nghi"><small>Bạn nghĩ lại</small>{{ nghi }}</p>
          </div>
        </li>
      </ol>
      <div class="lop ot"><Vet v-if="gan" :mood="mood" :size="small ? 96 : 176" no-tap /></div>
    </div>
  </div>
</template>

<style scoped>
.cau-c { --dai: 720; --b: 42vw; --h: 40vh; --t: min(36vw, 540px); }
.cau-c .loi { top: calc(68px + 5vh); bottom: auto; width: auto; } .cau-c .loi { display: block; } .cau-c .loi h3 { display: inline-block; margin: 0; padding: 0.35em 0.75em 0.42em; border-radius: 0.6em; font-size: clamp(30px, 3.4vw, 54px); line-height: 1.15; color: var(--heading); }
.day-ngang { list-style: none; margin: 0; padding: 0; left: 0; top: 0; width: 0; height: 100%; pointer-events: auto !important; }
li { position: absolute; left: calc(var(--b) * var(--i)); top: 0; width: var(--t); height: 100%; margin-left: calc(var(--t) / -2); }
.treo { position: absolute; left: 50%; top: 0; height: calc(100% - 41vh); width: 0; transform-origin: 0 0; animation: dua 4.2s ease-in-out infinite alternate; } li:nth-child(even) .treo { animation-duration: 3.5s; animation-direction: alternate-reverse; }
@keyframes dua { from { transform: rotate(-2.2deg); } to { transform: rotate(2.2deg); } }
.day { position: absolute; left: -2px; top: 0; width: 4px; height: calc(100% - var(--h) * 0.92); background: #dfe8f5; transform-origin: 50% 0; }
.moc { position: absolute; height: var(--h); width: auto; left: calc(var(--h) * 0.7333 * -0.29); bottom: 0; }
.the { position: absolute; left: 0; right: 0; top: calc(100% - 39vh); padding: 20px 24px 22px; }
.the h4 { margin: 0 0 8px; font-size: clamp(24px, 2.1vw, 34px); font-weight: 900; line-height: 1.15; color: var(--heading); }
.the p { margin: 0; font-size: calc(clamp(18px, 1.45vw, 23px) * var(--k)); font-weight: 800; line-height: 1.38; } .the small { display: block; font-size: 18px; font-weight: 700; opacity: 0.8; }
.ke { color: var(--text); } .nghi { margin-top: 10px !important; padding: 10px 16px; border-radius: 16px; background: #def7d2; color: #1d5a12; }
.phim[data-chay] .nghi { transition: opacity 260ms 160ms, transform 460ms 160ms var(--spring); } .phim[data-chay] li:not(.dut) .nghi { opacity: 0; transform: translateY(16px) scale(0.94); }
.phim[data-chay] .moc { transform-origin: 62% 88%; transition: transform 640ms cubic-bezier(0.34, 0.2, 0.3, 1.25); } .phim[data-chay] .dut .moc { transform: translateY(3vh) rotate(64deg); }
.phim[data-chay] .day { transition: transform 420ms cubic-bezier(0.3, 0, 0.2, 1); } .phim[data-chay] .dut .day { transform: scaleY(0.24); }
.ot { left: 2.5vw; bottom: 44vh; z-index: 5; }
@media (max-width: 760px) and (min-height: 501px), (max-aspect-ratio: 1/1) {
  .cau-c { --b: 100vw; --t: min(88vw, 560px); --h: 37vh; } .cau-c .loi { top: calc(92px + env(safe-area-inset-top)); }
  .treo { height: calc(100% - 39vh); } .the { top: calc(100% - 38vh); padding: 16px 18px 18px; }
  .ot { left: 4px; bottom: auto; top: calc(62vh - 100px); }
}
@media (max-aspect-ratio: 1/1) and (max-height: 700px) { .cau-c { --h: 26vh; } .cau-c .loi { top: 82px; } .cau-c .loi h3 { font-size: 25px; } .treo { height: calc(100% - 330px); } .the { top: calc(100% - 324px); } .ot { top: calc(100% - 420px); } }
@media (max-height: 500px) and (orientation: landscape) { .cau-c { --b: 84vw; --t: 74vw; --h: 50vh; } .cau-c .loi { top: 78px; } .cau-c .loi h3 { font-size: 26px; } .treo { left: 12%; height: 84%; } .the { left: 35%; top: auto; bottom: 10px; padding: 12px 18px; } .ot { display: none; } }
@media (max-height: 340px) and (orientation: landscape) { .cau-c .loi { width: 33vw; top: 74px; z-index: 0; } .cau-c .loi h3 { font-size: 20px; } .the { bottom: 6px; padding: 8px 16px 10px; } .the h4 { margin-bottom: 2px; } .the p { line-height: 1.28; font-size: 18px; } .nghi { margin-top: 6px !important; padding: 7px 12px; } }
.phim:not([data-chay]) .khung { height: auto !important; min-height: 0; padding: 0 var(--mep) 40px; }
.phim:not([data-chay]) .loi { position: static; text-align: left;  padding: 40px 0 16px; }
.phim:not([data-chay]) .day-ngang { position: static; width: auto; height: auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: 20px; }
.phim:not([data-chay]) li { position: static; width: auto; height: auto; margin: 0; }
.phim:not([data-chay]) .treo { display: none; }
.phim:not([data-chay]) .the { position: static; height: 100%; }
.phim:not([data-chay]) .ot { display: none; }
</style>
