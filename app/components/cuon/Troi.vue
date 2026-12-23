<script setup lang="ts">
// Bầu trời đứng yên sau cả trang. Mỗi cảnh (data-troi) kéo theo một lớp trời: chỉ đổi opacity, không tô lại nền.
const props = defineProps<{ canh: string[] }>()
const night = useNight()
const el = ref<HTMLElement | null>(null)
// chỗ của mặt trời và mặt trăng theo cảnh: [ngang vw, dọc vh, cỡ]. Mặt trời đi hết một ngày theo tay cuộn
const NANG: Record<string, [number, number, number]> = { sang: [80, 17, 1], trua: [52, 4, 0.9], chieu: [76, 62, 1.7], dem: [84, 130, 1.7], rang: [72, 104, 1.5], rang2: [72, 74, 1.6], ngay: [84, 14, 1], ket: [50, 46, 2.6] }
const TRANG: Record<string, [number, number, number]> = { sang: [84, 15, 1], trua: [70, 9, 1], chieu: [88, 28, 0.8], dem: [57, 17, 1.1], rang: [22, -30, 1], rang2: [22, -30, 1], ngay: [84, 14, 1], ket: [12, 24, 1.1] }
// màn đứng: chữ nằm nửa trên nên mặt trời, mặt trăng phải tránh ra
const DOC: Record<string, [number, number, number]> = { sang: [88, 46, 0.8], trua: [90, 40, 0.8], dem: [13, innerHeight < 700 ? 49 : 37, 0.62], ngay: [94, 11, 0.6], ket: [50, 44, 2.1] }
const DOC_TRANG = { ...DOC, chieu: [88, 41, 0.55] as [number, number, number], ket: [86, 47, 0.62] as [number, number, number] }
const MAY = [[1, -8, 16, 34], [2, 64, 30, 26], [3, 20, 58, 22], [1, 78, 74, 30], [2, 2, 92, 28], [3, 52, 112, 24], [1, 16, 138, 32], [2, 72, 156, 26], [3, 34, 182, 24]]
const DEM = new Set(['dem', 'rang'])
let ctx: gsap.Context | undefined, het = false
onMounted(async () => {
  nextTick(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })) // mở thẳng link /gioi-thieu#sau-nhom: Nuxt không tự cuộn ở lần tải đầu
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const got = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).catch(() => null)
  if (!got || het) return
  const { gsap } = got[0]; gsap.registerPlugin(got[1].ScrollTrigger)
  const goc = el.value!.parentElement!, q = <T extends Element>(s: string) => [...el.value!.querySelectorAll<T>(s)]
  const doc = matchMedia(MAN_DOC).matches
  await nextTick()
  ctx = gsap.context(() => {
    const lop = q('.nen:not(.man)'), canh = [...goc.querySelectorAll<HTMLElement>('[data-troi]')]
    const cho = (b: typeof NANG, k: string) => { const [x, y, scale] = (doc && !(b === NANG && k === 'dem') && (b === TRANG ? DOC_TRANG : DOC)[k]) || b[k]!; return { x: () => x * innerWidth / 100, y: () => y * innerHeight / 100, scale } }
    gsap.set('.mt', cho(NANG, props.canh[0]!)); gsap.set('.mtr', cho(TRANG, props.canh[0]!))
    canh.forEach((c, i) => {
      if (!i) return
      const k = c.dataset.troi!, truoc = canh[i - 1]!.dataset.troi!, cu = truoc === 'rang' ? 'rang2' : truoc, che = 'che' in c.dataset // data-che: cảnh trước đang che kín màn hình, đổi trời luôn lúc đó
      const tl = gsap.timeline({ defaults: { ease: 'none', duration: 1, immediateRender: false }, scrollTrigger: { trigger: c, start: che ? 'top 130%' : 'top 85%', end: che ? 'top 103%' : 'top 5%', scrub: 0.5, invalidateOnRefresh: true } })
      // ban ngày: xanh sang cam mà hòa thẳng thì ra xám, nên đi qua một lớp trời hồng (chiều) hay tím (chập tối)
      const man = !night.value && !che && lop[i]!.previousElementSibling?.matches('.man') ? lop[i]!.previousElementSibling : null
      if (man) tl.fromTo(man, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 0).fromTo(lop[i]!, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 0.5).to(man, { autoAlpha: 0, duration: 0.01 }, 1)
      else tl.fromTo(lop[i]!, { autoAlpha: 0 }, { autoAlpha: 1 }, 0)
      tl.fromTo('.mt', cho(NANG, cu), cho(NANG, k), 0).fromTo('.mtr', cho(TRANG, cu), cho(TRANG, k), 0)
      tl.fromTo('.mt .cam', { opacity: truoc === 'chieu' || DEM.has(truoc) ? 1 : 0 }, { opacity: k === 'chieu' || DEM.has(k) ? 1 : 0 }, 0)
      if (!night.value) tl.fromTo(['.mtr', '.sao'], { opacity: truoc === 'dem' ? 1 : 0 }, { opacity: k === 'dem' ? 1 : 0 }, 0).fromTo('.m-ngay', { opacity: DEM.has(truoc) ? 0 : 1 }, { opacity: DEM.has(k) ? 0 : 1 }, 0).fromTo('.m-dem', { opacity: DEM.has(truoc) ? 1 : 0 }, { opacity: DEM.has(k) ? 1 : 0 }, 0)
      // rạng đông: mặt trời nhô dần suốt cảnh
      if (k === 'rang') gsap.fromTo('.mt', cho(NANG, 'rang'), { ...cho(NANG, 'rang2'), ease: 'none', immediateRender: false, scrollTrigger: { trigger: c, start: 'top 5%', end: 'bottom 90%', scrub: 0.5, invalidateOnRefresh: true } })
    })
    gsap.to('.may', { y: (_, t: HTMLElement) => -Number(t.dataset.v) * innerHeight, ease: 'none', scrollTrigger: { trigger: goc, start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true } })
  }, el.value!)
})
onBeforeUnmount(() => { het = true; ctx?.revert() })
</script>

<template>
  <div ref="el" class="troi" :class="{ toi: night }" aria-hidden="true">
    <template v-for="(k, i) in canh" :key="i">
      <i v-if="k === 'chieu' || k === 'dem'" class="nen man" :class="`man-${k}`" />
      <i class="nen" :class="k" :style="{ visibility: i ? 'hidden' : 'visible', opacity: i ? 0 : 1 }" />
    </template>
    <div class="sao"><i /><i class="hai" /></div>
    <div v-show="!night" class="mt"><i class="cam" /></div>
    <svg class="mtr" viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="#fff6d2" opacity=".1" /><circle cx="100" cy="100" r="78" fill="#fff6d2" opacity=".14" /><circle cx="100" cy="100" r="58" fill="#fff3c4" /><path d="M100 42a58 58 0 1 0 41 99 64 64 0 0 1-41-99z" fill="#f1dc94" opacity=".55" /><circle cx="118" cy="82" r="9" fill="#eed78b" /><circle cx="128" cy="112" r="6" fill="#eed78b" /><circle cx="98" cy="124" r="7" fill="#e6cc79" /></svg>
    <div v-for="d in night ? ['-dem'] : ['', '-dem']" :key="d" class="tang" :class="d ? 'm-dem' : 'm-ngay'" :style="{ opacity: d && !night ? 0 : 1 }">
      <img v-for="([n, x, y, w], i) in MAY" :key="i" class="may" :data-v="(w! / 30).toFixed(2)" :src="`/art/may/${n}${d}.webp`" alt="" decoding="async" :style="{ left: x + 'vw', top: y + 'vh', width: `max(${w}vw, ${w! * 7}px)` }">
    </div>
  </div>
</template>

<style scoped>
.troi { position: fixed !important; inset: 0; height: 100vh; z-index: 0 !important; overflow: hidden; pointer-events: none; background: #c9e9ff; }
.nen { position: absolute; inset: 0; }
.sang { background: linear-gradient(#69baff, #c4e7ff 58%, #effaff); }
.trua { background: linear-gradient(#45a6ff, #aedcff 66%, #e2f4ff); }
.chieu { background: linear-gradient(#ffb884, #ff9d6e 52%, #ffd59a); }
.dem { background: linear-gradient(#0a1340, #1b2d72 58%, #3a55a6); }
.rang { background: linear-gradient(#1c2a68, #6d4590 50%, #ea7f6c 78%, #ffc983); }
.ngay { background: linear-gradient(#86cbff, #e2f4ff 60%, #fbfeff); }
.ket { background: linear-gradient(#62b8ff, #c9eaff 55%, #fff1c9); }

.man { visibility: hidden; opacity: 0; } .man-chieu { background: linear-gradient(#a9cdf5, #ffd3d6 45%, #ffe6c4); } .man-dem { background: linear-gradient(#5b4a9c, #b9659a 55%, #f59a7e); }
.troi.toi { background: #0d1838; }
.toi .sang { background: linear-gradient(#0d1838, #1c3164 60%, #2b4b8c); }
.toi .trua { background: linear-gradient(#101f49, #223c78 60%, #33569a); }
.toi .chieu { background: linear-gradient(#1d1440, #53294f 60%, #8a4348); }
.toi .dem { background: linear-gradient(#060b26, #121d50 60%, #22357a); }
.toi .rang { background: linear-gradient(#111a45, #3c2c63 55%, #7d454f); }
.toi .ngay { background: linear-gradient(#0f1930, #1a2a55); }
.toi .ket { background: linear-gradient(#0d1838, #23386f 60%, #4a4a86); }
/* mặt trời phẳng: ba vòng cắt nét, không nhòe */
.mt, .mtr { position: absolute; left: 0; top: 0; width: clamp(150px, 24vmin, 260px); aspect-ratio: 1; margin: calc(clamp(150px, 24vmin, 260px) / -2); will-change: transform; }
.mt { transform: translate(80vw, 17vh); border-radius: 50%; background: radial-gradient(closest-side, #ffd23d 0 54%, rgba(255, 226, 120, 0.5) 54.5% 74%, rgba(255, 236, 170, 0.32) 74.5% 100%); }
.cam { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(closest-side, #ff6a3d 0 54%, rgba(255, 140, 90, 0.42) 54.5% 74%, rgba(255, 176, 120, 0.3) 74.5% 100%); opacity: 0; }
.mtr { transform: translate(84vw, 15vh); opacity: 0; }
.toi .mtr { opacity: 1; }
.sao { position: absolute; inset: 0; opacity: 0; }
.toi .sao { opacity: 0.8; }
.sao i { position: absolute; inset: 0; background-image: radial-gradient(1.8px 1.8px at 24px 38px, #fff 96%, transparent), radial-gradient(1.3px 1.3px at 130px 92px, #cfe0ff 96%, transparent), radial-gradient(2.4px 2.4px at 212px 168px, #fff 96%, transparent), radial-gradient(1.3px 1.3px at 74px 214px, #ffe9b8 96%, transparent), radial-gradient(1.6px 1.6px at 268px 24px, #dfe8ff 96%, transparent); background-size: 300px 260px; }
.sao .hai { background-size: 430px 360px; background-position: 90px 60px; animation: nhay 3.6s ease-in-out infinite alternate; }
@keyframes nhay { from { opacity: 0.2; } to { opacity: 1; } }
.tang { position: absolute; inset: 0; }
.may { position: absolute; will-change: transform; opacity: 0.72; }
.toi .may { opacity: 0.5; }
</style>
