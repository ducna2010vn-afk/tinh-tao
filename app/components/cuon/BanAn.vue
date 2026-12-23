<script setup lang="ts">
// Mở chương 1. Bản án rơi từ trời xuống trước tòa, chồng hồ sơ cao dần, thẻ số đứng trên đỉnh chồng và đếm theo.
const night = useNight(), small = useMedia(MAN_DOC)
const dem = computed(() => night.value ? '-dem' : '')
const el = ref<HTMLElement | null>(null)
const so = ref(9800)
const N = 30
const ngau = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return x - Math.floor(x) } // ngẫu nhiên cố định, tải lại vẫn như cũ
const { buoc, gan } = useCuon(el, ({ tl, nho }) => {
  tl.fromTo('.toa', { scale: 1.14, y: '4vh' }, { scale: 1, y: 0, duration: 26, ease: 'power1.out' }, 0)
  tl.fromTo('.hs-in', { yPercent: 101 }, { yPercent: 0, duration: 66, ease: 'sine.inOut' }, 12).fromTo('.the', { yPercent: 0, y: () => (nho ? 0.62 : 0.88) * cao(), autoAlpha: 0 }, { y: 0, duration: 66, ease: 'sine.inOut' }, 12).to('.the', { autoAlpha: 1, duration: 3 }, 13)
  const dem = { n: 0 }
  tl.to(dem, { n: 980, duration: 66, ease: 'sine.inOut', onUpdate: () => { so.value = Math.round(dem.n) * 10 } }, 12)
  const to = [...el.value!.querySelectorAll<HTMLElement>('.to')]
  to.forEach((t, i) => {
    const r = (k: number) => ngau(i, k), luc = 2 + i * (nho ? 2.55 : 1.75)
    if (nho && i > 19) return tl.set(t, { autoAlpha: 0 }, 0)
    tl.fromTo(t, { x: () => (nho ? (i % 2 ? 1 : -1) * (0.85 + r(1) * 0.4) : (r(1) - 0.36) * 0.62) * innerWidth, y: () => (nho ? -0.12 - r(6) * 0.2 : -1.05) * innerHeight, scale: 0.8 + r(2) * (nho ? 0.8 : 1.9), rotation: (r(3) - 0.5) * 260 }, { x: (r(4) - 0.5) * 50, y: 0, rotation: (r(5) - 0.5) * 50, scale: 0.5, duration: 24, ease: 'power1.in' }, luc).to(t, { autoAlpha: 0, duration: 1.4 }, luc + 23.6)
  })
  tl.fromTo('.ket', { autoAlpha: 0, y: '8vh' }, { autoAlpha: 1, y: 0, duration: 9, ease: 'power2.out' }, 82)
}, { moc: [10, 50, 80] })
const cao = () => el.value!.querySelector<HTMLElement>('.hs')!.offsetHeight
const mood = computed(() => (['lookRight', 'surprised', 'think', 'happy'] as const)[buoc.value]!)
</script>

<template>
  <div ref="el" class="canh ban">
    <div class="khung">
      <div class="loi">
        <h2><b class="stt">1</b>Kịch bản lấy từ bản án thật</h2>
        <p>Nhóm thực hiện thu thập khoảng <strong>9.800 bản án</strong> lừa đảo đã công bố của Tòa án Việt Nam, được Tòa án nhân dân tối cao cho phép sử dụng.</p>
      </div>
      <div class="lop toa"><img :src="`/art/canh/toa${dem}.webp`" :srcset="`/art/canh/toa${dem}-nho.webp 585w, /art/canh/toa${dem}.webp 1300w`" sizes="(max-width: 760px) 90vw, 48vw" alt="" width="1300" height="1160" loading="lazy"></div>
      <div class="lop dong">
        <div class="hs"><img class="hs-in" src="/art/canh/ho-so.webp" srcset="/art/canh/ho-so-nho.webp 342w, /art/canh/ho-so.webp 760w" sizes="(max-width: 760px) 40vw, 24vw" alt="" width="760" height="1134" loading="lazy"></div>
        <div class="the noi" aria-hidden="true" data-no-tr><b>{{ so.toLocaleString('vi-VN') }}</b> <span>bản án</span></div>
        <img v-for="i in N" :key="i" class="to" :src="`/art/canh/giay-${i % 3 + 1}.webp`" alt="" width="150" height="190" loading="lazy">
      </div>
      <div class="lop doi"><img :src="`/art/canh/doi${dem}.webp`" :srcset="`/art/canh/doi${dem}-nho.webp 1080w, /art/canh/doi${dem}.webp 2400w`" sizes="max(100vw, 190vh)" alt="" width="2400" height="620" loading="lazy"></div>
      <div class="lop ot"><Vet v-if="gan" :mood="mood" :size="small ? 96 : 170" no-tap /></div>
      <blockquote class="ket noi">Chuyện trong bản án đã được tòa xác minh, không phải lời đồn trên mạng.</blockquote>
    </div>
  </div>
</template>

<style scoped>
.ban { --dai: 340; --dw: max(100vw, 190vh); --g: 66%; }
.toa { width: min(50vw, 84vh); left: var(--g); margin-left: calc(min(50vw, 84vh) / -2); bottom: 3vh; transform-origin: 50% 70%; }
.doi { width: var(--dw); left: 50%; margin-left: calc(var(--dw) / -2); bottom: calc(var(--dw) * -0.09); z-index: 3; }
.dong { --hw: min(19vw, 32vh); width: var(--hw); left: calc(var(--g) + min(9vw, 15vh)); margin-left: calc(var(--hw) / -2); bottom: calc(var(--dw) * 0.075); z-index: 2; }
.hs { overflow: hidden; } .hs-in { width: 100%; height: auto; }
.the { position: absolute; z-index: 3; left: 50%; bottom: calc(100% + 6px); margin-left: -110px; width: 220px; padding: 8px 14px; text-align: center; font-size: 20px; font-weight: 800; white-space: nowrap; font-variant-numeric: tabular-nums; } .the b { font-size: 34px; font-weight: 900; color: var(--brand-ink); }
.phim .dong > .to { position: absolute; left: 50%; top: 4%; width: 150px; height: auto; margin-left: -75px; will-change: transform; }
.ot { left: calc(var(--g) - min(26vw, 40vh)); bottom: calc(var(--dw) * 0.055); z-index: 4; }
.ket { position: absolute; z-index: 6; left: var(--mep); bottom: 7vh; width: min(37vw, 540px); margin: 0; padding: 22px 28px; font-size: calc(clamp(20px, 1.75vw, 27px) * var(--k)); font-weight: 900; line-height: 1.38; color: var(--heading); }
.ban .loi { bottom: 26vh; }
.phim:not([data-chay]) .to { display: none; }
@media (max-width: 760px) and (min-height: 501px), (max-aspect-ratio: 1/1) {
  .ban { --g: 50%; } .ban .loi { bottom: auto; }
  .toa { width: min(112vw, 50vh); margin-left: calc(min(112vw, 50vh) / -2); bottom: 14vh; }
  .dong { --hw: min(40vw, 20vh); left: 58%; bottom: 13vh; } .phim .dong > .to { width: 104px; margin-left: -52px; }
  .doi { bottom: -4vh; } .ot { left: 5vw; bottom: 16vh; }
  .ket { left: 16px; right: 16px; bottom: 18px; width: auto; padding: 16px 20px; text-align: center; }
  .the { width: 184px; margin-left: -92px; padding: 6px 10px; font-size: 18px; } .the b { font-size: 27px; }
}
@media (max-aspect-ratio: 1/1) and (max-height: 700px) { .toa { opacity: 0.9; width: 42vh; margin-left: -21vh; bottom: 12vh; } .dong { --hw: 15vh; } .ot { scale: 0.75; transform-origin: 0 100%; } }
@media (max-height: 500px) and (orientation: landscape) { .ban { --g: 73%; } .ban .loi { bottom: 0; width: 39vw; } .doi { bottom: calc(var(--dw) * -0.2); } .ket { left: auto; right: 14px; bottom: 10px; width: 40vw; padding: 12px 18px; font-size: 18px; } .ot { display: none; } .the { width: 170px; margin-left: -85px; font-size: 18px; padding: 4px 10px; } .the b { font-size: 24px; } }
@media (prefers-reduced-motion: reduce) { .khung { height: 100vh !important; } }
</style>
