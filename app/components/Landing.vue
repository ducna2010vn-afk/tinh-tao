<script setup lang="ts">
// Trang giới thiệu cuộn: một ngày trên bầu trời của Ớt. Kịch bản từng cảnh: docs/redesign/LANDING.md
import '~/assets/cuon.css'
const CANH = ['sang', 'trua', 'chieu', 'dem', 'rang', 'ngay', 'ket']
const night = useNight()
const dem = computed(() => night.value ? '-dem' : '')
const ctaGone = ref(false)
const login = ref<HTMLDialogElement | null>(null)
const { state } = useStore()
const features = useFeatures()
const hideEn = ref(false)
const offerEn = computed(() => !hideEn.value && !!features.value.en && !state.value.settings.lang && !/^vi\b/i.test(navigator.language || 'vi'))
function useEn() { state.value.settings.lang = 'en'; $fetch('/api/dem', { method: 'POST', body: { k: 'doi:en' } }).catch(() => {}) }
watch(() => state.value.profile, p => p && reloadNuxtApp(), { flush: 'sync' })
const start = () => navigateTo(state.value.profile ? '/' : '/chao')
const MAIL = 'aducult1212@gmail.com'
const REPORT = 'https://docs.google.com/forms/d/e/1FAIpQLSfvwhZM_uO65RXVCXMcqWhIqNSWpttR8vQFop6e41NGfTz-nA/viewform'
const NGUOI_LAM = [
  ['Học sinh thực hiện', 'Nguyễn Anh Đức', 'Lớp 11E2, Trường THPT Chuyên Ngoại ngữ, Trường Đại học Ngoại ngữ, Đại học Quốc gia Hà Nội'],
  ['Người hướng dẫn', 'CN. Phạm Phúc Đức Anh', 'Trường THPT Chuyên Ngoại ngữ - Trường Đại học Ngoại ngữ, Đại học Quốc gia Hà Nội'],
  ['Hướng dẫn khoa học', 'TS. Đinh Tuấn Long', 'Trường Đại học Mở Hà Nội'],
]
const ngay = ref<HTMLElement | null>(null)
useCuon(ngay, ({ tl, nho }) => {
  tl.fromTo('.bay1', { y: '26vh' }, { y: '-46vh', duration: 100 }, 0).fromTo('.bay2', { y: '44vh' }, { y: '-70vh', duration: 100 }, 0)
  tl.from('.ten', { y: nho ? 40 : 90, opacity: 0, duration: 14, stagger: 7, ease: 'power2.out' }, 42)
}, { start: 'top bottom', end: 'bottom top' })
</script>

<template>
  <div class="phim land" :class="{ toi: night }">
    <CuonTroi :canh="CANH" />
    <header class="top" :class="{ cta: ctaGone }">
      <NuxtLink to="/" class="logo"><img src="/vet.svg" alt="" width="40" height="40">CyberSafe</NuxtLink>
      <nav class="menu">
        <NuxtLink to="/gioi-thieu" class="about">Giới thiệu</NuxtLink>
        <a href="#ve-chung-toi" class="about">Về chúng tôi</a>
        <LangSwitch />
        <button class="enter" @click="login?.showModal()"><Icon name="user" :size="20" /><span>Đăng nhập / Đăng ký</span></button>
        <button class="btn gold small" :tabindex="ctaGone ? 0 : -1" :aria-hidden="!ctaGone" @click="start">Bắt đầu ngay</button>
      </nav>
    </header>

    <div v-if="offerEn" class="en-offer" data-no-tr>
      <span>This site is also available in English.</span>
      <button type="button" class="btn en-go" @click="useEn">Switch to English</button>
      <button type="button" class="x" aria-label="Close" @click="hideEn = true"><Icon name="close" :size="18" /></button>
    </div>

    <CuonMoMan @bat-dau="start" @dang-nhap="login?.showModal()" @nut="ctaGone = !$event" />
    <CuonTinNhan />
    <CuonSoiKinh />
    <CuonDem />
    <CuonMoiNgay />

    <div ref="ngay" class="ngay" data-troi="ngay">
      <img class="lop bay1" :src="`/art/dao/school${dem}.webp`" alt="" width="560" height="560" loading="lazy">
      <img class="lop bay2" :src="`/art/dao/family${dem}.webp`" alt="" width="560" height="560" loading="lazy">
      <SiteStats />
      <section id="ve-chung-toi" class="us">
        <h2>Về chúng tôi</h2>
        <p>CyberSafe là đề tài nghiên cứu khoa học của học sinh. Đề tài xây dựng một trò chơi để mọi người tập nhận ra các chiêu lừa đảo trực tuyến và biết cách phòng tránh trước khi gặp chúng ngoài đời.</p>
        <dl>
          <div v-for="[vai, ten, noi] in NGUOI_LAM" :key="vai" class="ten"><dt>{{ vai }}</dt><dd><b>{{ ten }}</b><span>{{ noi }}</span></dd></div>
        </dl>
        <p class="meta ten">Cuộc thi Học sinh nghiên cứu khoa học, kỹ thuật cấp trường, năm học 2026-2027</p>
      </section>
    </div>

    <CuonKet><button class="btn gold to" @click="start">Bắt đầu ngay</button></CuonKet>

    <footer class="foot">
      <div class="cols">
        <div class="brand">
          <span class="logo"><img src="/vet.svg" alt="" width="40" height="40">CyberSafe</span>
          <p>Trò chơi luyện mắt nhìn ra lừa đảo trực tuyến. Đề tài nghiên cứu khoa học của học sinh Trường THPT chuyên Ngoại ngữ.</p>
        </div>
        <nav aria-label="Liên kết">
          <h3>Khám phá</h3>
          <NuxtLink to="/gioi-thieu">Giới thiệu</NuxtLink>
          <a href="#ve-chung-toi">Về chúng tôi</a>
          <button type="button" @click="login?.showModal()">Đăng nhập</button>
          <button type="button" @click="login?.showModal()">Đăng ký</button>
        </nav>
        <div>
          <h3>Liên hệ</h3>
          <a :href="`mailto:${MAIL}`" class="mail"><Icon name="mail" :size="20" />{{ MAIL }}</a>
          <a :href="REPORT" target="_blank" rel="noopener" class="report"><Icon name="warn" :size="20" />Báo cáo lỗi</a>
          <small>Mô tả lỗi và gửi kèm ảnh chụp hoặc video màn hình.</small>
        </div>
      </div>
      <p class="legal">© 2026 CyberSafe. Cuộc thi Học sinh nghiên cứu khoa học, kỹ thuật cấp trường.</p>
    </footer>

    <dialog ref="login" class="login" @click.self="login?.close()">
      <button class="x" aria-label="Đóng" @click="login?.close()"><Icon name="close" :size="22" /></button>
      <AccountCard />
    </dialog>
  </div>
</template>

<style scoped>
.top { position: sticky; top: calc(10px + env(safe-area-inset-top)); z-index: 20; display: flex; align-items: center; justify-content: space-between; height: 64px; margin: 10px auto -74px; width: min(100% - 24px, 1240px); padding: 0 10px 0 18px; border-radius: 22px; background: var(--card); color: var(--heading); box-shadow: var(--float); }
.logo { display: flex; align-items: center; gap: 8px; min-height: 44px; font-size: 26px; font-weight: 900; letter-spacing: -0.02em; color: inherit; text-decoration: none; }
.menu { display: flex; align-items: center; gap: 8px; }
.about, .enter { display: inline-flex; align-items: center; gap: 8px; min-height: 46px; padding: 0 14px; border-radius: 14px; border: 0; background: none; color: var(--heading); font: inherit; font-size: 18px; font-weight: 800; text-decoration: none; cursor: pointer; transition: background-color 120ms; }
.about:hover, .enter:hover { background: var(--surface); }
.enter { color: var(--brand-ink); }
.btn.small { --h: 4px; width: 0; min-height: 44px; padding: 6px 0; margin: 0 0 4px; overflow: hidden; border-radius: 14px; font-size: 18px; white-space: nowrap; opacity: 0; visibility: hidden; }
.cta .btn.small { width: auto; padding: 6px 18px; opacity: 1; visibility: visible; animation: hien 260ms var(--ease); }
@keyframes hien { from { opacity: 0; transform: translateY(-8px); } }
.en-offer { position: sticky; top: 84px; z-index: 19; display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; width: min(100% - 24px, 720px); margin: 84px auto -160px; padding: 10px 56px 10px 20px; border-radius: 20px; background: var(--card); color: var(--heading); font-weight: 800; box-shadow: var(--float); }
.en-offer .en-go { --h: 4px; width: auto; min-height: 44px; font-size: 18px; padding: 0 18px; border-radius: 14px; }
.en-offer .x { right: 6px; top: 50%; translate: 0 -50%; }
.ngay { padding: 14vh var(--mep) 16vh; }
.ngay > :not(.lop) { position: relative; z-index: 2; max-width: 1080px; margin-inline: auto; }
.bay1 { width: min(24vw, 340px); left: -3vw; top: 34%; } .bay2 { width: min(20vw, 290px); right: -2vw; top: 62%; }
.us { text-align: center; padding-top: 16vh; scroll-margin-top: 40px; }
.us > p { max-width: 34em; margin: 0 auto; font-size: calc(clamp(19px, 1.6vw, 24px) * var(--k)); font-weight: 700; line-height: 1.55; color: var(--chu-phu); }
/* bảng tên cuối phim */
.us dl { margin: 9vh auto 0; display: grid; gap: 7vh; }
.us dt { font-size: calc(20px * var(--k)); font-weight: 700; color: var(--chu-phu); }
.us dd span { display: block; max-width: 30em; margin: 0 auto; }
.us dd { margin: 0; font-size: calc(19px * var(--k)); line-height: 1.45; color: var(--chu-phu); }
.us dd b { display: block; font-size: clamp(34px, 5vw, 68px); font-weight: 900; line-height: 1.2; letter-spacing: -0.02em; color: var(--chu); margin-bottom: 4px; }
.us .meta { margin-top: 9vh; font-weight: 800; color: var(--chu); }
.btn.to { width: min(100%, 360px); min-height: 70px; font-size: calc(24px * var(--k)); margin-top: 6px; }
.foot { background: #17452c; color: #dcefe0; padding: 64px var(--mep) calc(28px + env(safe-area-inset-bottom)); z-index: 3 !important; box-shadow: 0 -1px 0 6px #17452c; }
.cols { max-width: 1160px; margin: 0 auto; display: grid; grid-template-columns: 1.5fr 0.9fr 1.3fr; gap: 48px; }
.foot .logo { color: #fff; margin-bottom: 12px; font-size: 28px; }
.foot p, .foot small { margin: 0; font-size: 18px; line-height: 1.55; max-width: 24em; }
.phim .foot h3 { margin: 0 0 10px; font-size: 20px; color: #fff; }
.foot nav, .cols > div:last-child { display: flex; flex-direction: column; align-items: flex-start; }
.foot a, .foot nav button { display: inline-flex; align-items: center; gap: 10px; min-height: 46px; color: inherit; font: inherit; font-size: 18px; font-weight: 700; text-decoration: none; background: none; border: 0; padding: 0; cursor: pointer; overflow-wrap: anywhere; }
.foot a:hover, .foot nav button:hover { color: #fff; text-decoration: underline; text-underline-offset: 5px; }
.foot .report { margin: 8px 0 14px; padding: 8px 18px; border-radius: 16px; background: var(--gold); color: #3d2a00; font-weight: 900; box-shadow: 0 5px 0 var(--gold-lip); } .foot .report:hover { color: #3d2a00; text-decoration: none; }
.foot .legal { max-width: 1160px; margin: 44px auto 0; padding-top: 22px; border-top: 2px solid rgba(255, 255, 255, 0.16); }
.login { position: fixed !important; width: min(100% - 32px, 440px); padding: 0; border: 0; background: none; overflow: visible; z-index: 40 !important; }
.login::backdrop { background: rgba(8, 20, 50, 0.6); }
.x { position: absolute; z-index: 1; right: 8px; top: 8px; width: 44px; height: 44px; display: grid; place-items: center; border: 0; border-radius: 50%; background: none; color: var(--muted); cursor: pointer; }
@media (max-width: 1000px) { .about, .bay1, .bay2 { display: none; } }
@media (max-width: 760px), (max-aspect-ratio: 1/1) {
  .top { padding: 0 8px 0 12px; } .logo { font-size: 22px; gap: 6px; }
  .cta .enter { display: none; }
  .cols { grid-template-columns: 1fr; gap: 32px; }
  .bay1, .bay2 { display: none; }
  .us dl { gap: 48px; }
}
@media (max-width: 480px) { .enter span { display: none; } .enter { min-width: 46px; padding: 0 12px; } }
@media (max-width: 359px) { .logo { font-size: 0; } .logo img { width: 40px; } }
</style>
