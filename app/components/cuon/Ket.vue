<script setup lang="ts">
// Cảnh cuối: mặt trời lên, cả nhà đứng trên đồi cùng Ớt, làng ở xa. Nút chính nằm giữa.
defineProps<{ tieuDe?: string }>()
const night = useNight(), small = useMedia(MAN_DOC)
const dem = computed(() => night.value ? '-dem' : '')
const el = ref<HTMLElement | null>(null)
const { buoc, gan } = useCuon(el, ({ tl }) => {
  tl.from('.xa-l', { y: '34vh', scale: 1.25, duration: 60, ease: 'power2.out' }, 0)
  tl.from('.doi', { y: '46%', duration: 50, ease: 'power2.out' }, 0)
  tl.from('.ng', { y: '70vh', duration: 34, ease: 'back.out(1.25)', stagger: 6 }, 14)
  tl.from('.kl', { y: '9vh', autoAlpha: 0, duration: 26, ease: 'power2.out' }, 20)
}, { moc: [40, 64], start: 'top 60%' })
const NG = [['teen', 'idle', 'point', 13], ['ba', 'idle', 'relieved', 30], ['', '', '', 50], ['be', 'idle', 'relieved', 68], ['nguoi-lon', 'idle', 'relieved', 86]] as const
</script>

<template>
  <section ref="el" class="canh ket-c" data-troi="ket">
    <div class="khung">
      <div class="lop xa-l dao-p"><img :src="`/art/dao/bank${dem}.webp`" alt="" width="560" height="560" loading="lazy"></div>
      <div class="lop xa-l"><img :src="`/art/canh/lang${dem}-nho.webp`" alt="" width="990" height="747" loading="lazy"></div>
      <div class="loi kl">
        <h2>{{ tieuDe ?? 'Sẵn sàng trước chiêu lừa tiếp theo' }}</h2>
        <slot />
      </div>
      <div class="lop doi"><img :src="`/art/canh/doi${dem}.webp`" :srcset="`/art/canh/doi${dem}-nho.webp 1080w, /art/canh/doi${dem}.webp 2400w`" sizes="max(100vw, 190vh)" alt="" width="2400" height="620" loading="lazy"></div>
      <div v-for="[who, a, b, x] in NG" :key="x" class="lop ng" :class="{ vet: !who, phu: who === 'teen' || who === 'nguoi-lon' }" :style="{ left: x + '%' }">
        <template v-if="gan"><FilmActor v-if="who" :who="who" :pose="buoc > 1 ? b : a" /><Vet v-else :mood="buoc > 0 ? 'cheer' : 'wave'" :size="small ? 150 : 250" no-tap /></template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ket-c { --dai: 170; --dw: max(100vw, 190vh); }
.phim .kl { left: 50%; width: min(86vw, 900px); margin-left: calc(min(86vw, 900px) / -2); top: calc(68px + 5vh); bottom: auto; text-align: center; align-items: center; z-index: 6; }
.xa-l { width: min(48vw, 74vh); left: 24%; margin-left: calc(min(48vw, 74vh) / -2); bottom: 13vh; opacity: 0.85; } .dao-p { width: min(26vw, 40vh); left: 78%; margin-left: calc(min(26vw, 40vh) / -2); bottom: 27vh; }
.doi { width: var(--dw); left: 50%; margin-left: calc(var(--dw) / -2); bottom: -8vh; z-index: 2; }
.ng { bottom: calc(var(--dw) * 0.258 * 0.36 - 8vh); z-index: 3; width: min(17vw, 27vh); margin-left: calc(min(17vw, 27vh) / -2); } .ng :deep(.actor) { width: 100%; }
.ng.vet { width: 250px; margin-left: -125px; z-index: 4; bottom: calc(var(--dw) * 0.258 * 0.3 - 8vh); }
@media (max-width: 760px) and (min-height: 501px), (max-aspect-ratio: 1/1) {
  .phim .kl { left: 20px; right: 20px; width: auto; margin: 0 auto; top: calc(96px + env(safe-area-inset-top)); }
  .ng { width: min(34vw, 23vh); margin-left: calc(min(34vw, 23vh) / -2); } .ng.vet { width: 150px; margin-left: -75px; } .xa-l { width: 92vw; left: 50%; margin-left: -46vw; bottom: 24vh; } .dao-p { display: none; }
  .ng:nth-of-type(n + 1).phu { bottom: calc(var(--dw) * 0.258 * 0.56 - 8vh); z-index: 2; }
}
@media (max-height: 500px) and (orientation: landscape) { .xa-l { display: none; } .ng.vet { scale: 0.55; transform-origin: 50% 100%; } .phim .kl { top: 82px; } }
@media (max-aspect-ratio: 1/1) and (max-height: 700px) { .phim .kl { top: 88px; } }
@media (prefers-reduced-motion: reduce) { .khung { height: 100vh !important; } }
</style>
