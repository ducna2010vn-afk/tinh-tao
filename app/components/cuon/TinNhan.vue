<script setup lang="ts">
// Cảnh 2, giữa trưa. Năm miếng mồi bay quanh rồi chui vào điện thoại thành một cuộc trò chuyện; người cuộn thấy câu trả lời đúng được chọn.
const night = useNight(), small = useMedia(MAN_DOC)
const dem = computed(() => night.value ? '-dem' : '')
const el = ref<HTMLElement | null>(null)
const { buoc, gan } = useCuon(el, ({ tl, nho }) => {
  tl.fromTo('.khung', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0) // giấu tới khi màn mây che kín, nếu không sẽ thấy cảnh trượt lên sau lưng cảnh mở màn
  tl.from('.may-dt', { y: '34vh', rotation: nho ? 0 : 9, scale: 0.9, duration: 26, ease: 'power2.out' }, 4)
  tl.from('.loi', { y: '16vh', duration: 30, ease: 'power2.out' }, 4)
  tl.from('.dat', { y: '40vh', duration: 28, ease: 'power2.out' }, 2).to('.dat', { y: '-3vh', duration: 70 }, 30)
  // mồi: vào từ ngoài khung, mỗi miếng một độ sâu, rồi rơi vào màn hình điện thoại
  const BAY = [[-52, -34, 1.5, -12], [46, -40, 1.35, 10], [44, 22, 1.6, -8], [-40, 38, 1.2, 9], [6, -58, 1.4, -5]]
  gsapEach(['.b0', '.b1', '.b2', '.b3', '.b4'], (s, i) => {
    const [x, y, k, r] = BAY[i]!
    tl.fromTo(s, { x: `${x! * (nho ? 1.3 : 1)}vw`, y: `${y}vh`, scale: k, rotation: r! * 2 }, { x: 0, y: 0, scale: 1, rotation: r, duration: 24, ease: 'power2.out' }, 4 + i * 2)
    tl.to(s, { x: (_: number, t: HTMLElement) => dich(t).x, y: (_: number, t: HTMLElement) => dich(t).y, scale: 0.18, rotation: 0, duration: 13, ease: 'power2.in' }, 33 + i * 1.6).to(s, { autoAlpha: 0, duration: 2 }, 44.5 + i * 1.6)
  })
  tl.fromTo('.may-dt', { y: 0 }, { keyframes: { y: [0, 7, 0, 5, 0] }, duration: 8, immediateRender: false }, 45)
  // giấy màu bung ra khi chọn đúng
  tl.fromTo('.giay', { x: 0, y: 0, scale: 0.3, autoAlpha: 0 }, { x: (i: number) => Math.cos(i * 2.4) * (nho ? 42 : 24) * innerWidth / 100, y: (i: number) => (Math.sin(i * 2.4) * (nho ? 17 : 26) - (nho ? 3 : 16)) * innerHeight / 100, rotation: (i: number) => i * 97, scale: 1, autoAlpha: 1, duration: 12, ease: 'power3.out' }, 84).to('.giay', { y: '+=16vh', rotation: '+=80', duration: 8, ease: 'power1.in' }, 94)
}, { moc: [50, 58, 66, 75, 82] })
const gsapEach = <T,>(a: T[], f: (x: T, i: number) => void) => a.forEach(f)
/** Quãng từ miếng mồi tới giữa màn hình điện thoại, tính theo chỗ nằm gốc (chưa biến hình). */
function dich(t: HTMLElement) {
  const m = t.offsetParent!.querySelector<HTMLElement>('.may-dt')!
  return { x: m.offsetLeft + m.offsetWidth / 2 - t.offsetLeft - t.offsetWidth / 2, y: m.offsetTop + m.offsetHeight * 0.42 - t.offsetTop - t.offsetHeight / 2 }
}
const mood = computed(() => (['lookLeft', 'surprised', 'think', 'think', 'determined', 'cheer'] as const)[buoc.value]!)
const GIAY = ['long-do', 'sao', 'long-vang', 'xoan-do', 'long-xanh', 'ot', 'xoan-vang', 'long-do', 'xoan-luc', 'sao', 'long-vang', 'long-xanh']
</script>

<template>
  <section ref="el" class="canh tin" data-troi="trua">
    <div class="khung">
      <div class="loi">
        <h2>Tin nhắn y như ngoài đời</h2>
        <p>Mỗi bài vài phút, với tin nhắn, cuộc gọi, email như bạn vẫn nhận hằng ngày. Chọn sai thì Ớt giải thích ngay.</p>
      </div>
      <div class="lop dat"><img :src="`/art/san/1${dem}.webp`" alt="" width="1100" height="640" loading="lazy"></div>
      <div class="lop moi b0"><small>Tin nhắn</small><b>Bạn trúng iPhone 17!</b><u>nhanqua-vip.top</u></div>
      <div class="lop moi b1"><img src="/art/icon/goi.webp" alt="" width="44" height="44"><span><small>Cuộc gọi đến</small><b>Số lạ</b></span></div>
      <div class="lop moi b2"><img src="/art/icon/khoa.webp" alt="" width="40" height="40"><b>nganhang-hoantien.top</b></div>
      <div class="lop moi b3"><small>Đọc giúp mã OTP</small><b class="so">482 913</b></div>
      <div class="lop moi b4"><img src="/art/icon/coin.webp" alt="" width="40" height="40"><b>+5.000.000đ</b></div>
      <img v-for="(g, i) in GIAY" :key="i" class="lop giay" :src="`/art/giay/${g}.webp`" alt="" width="46" height="46" loading="lazy">
      <div class="lop may-dt" :class="`t${buoc}`">
        <div class="dt">
          <div class="dau"><img src="/art/icon/user.webp" alt="" width="42" height="42"><b>Ngân hàng CSKH</b></div>
          <div class="luong">
            <p class="tn n1">Tài khoản của bạn đang bị khóa tạm thời.</p>
            <p class="tn n2">Bấm vào đây để mở lại ngay: <u>mo-khoa-tk.top</u></p>
          </div>
          <div class="chon"><span class="da d1">Bấm link mở khóa</span><span class="da d2">Gọi số in trên thẻ</span></div>
          <div class="dung"><img src="/art/icon/dung.webp" alt="" width="40" height="40">Chính xác! +10 KN</div>
        </div>
      </div>
      <div class="lop ot"><Vet v-if="gan" :mood="mood" :size="small ? 104 : 190" no-tap /></div>
    </div>
  </section>
</template>

<style scoped>
.tin { --dai: 330; z-index: 2; }
.tin .loi { width: min(33vw, 500px); }
.may-dt { --w: min(27vw, 41vh, 400px); width: var(--w); left: calc(68% - var(--w) / 2); bottom: 15vh; z-index: 3; }
.dt { position: relative; aspect-ratio: 40 / 61; border-radius: 42px; border: 9px solid #17242f; background: #eaf1f7; color: #12263a; box-shadow: 0 0 0 3px #8b99a8, 0 26px 0 -12px rgba(18, 60, 40, 0.28); overflow: hidden; display: flex; flex-direction: column; }
.dau { display: flex; align-items: center; gap: 10px; padding: 16px 14px 12px; background: #0b62e0; color: #fff; font-size: 19px; line-height: 1.2; }
.dau img { border-radius: 50%; background: #fff; padding: 3px; }
.luong { flex: 1; padding: 16px 12px; display: flex; flex-direction: column; gap: 10px; }
.tn { align-self: flex-start; margin: 0; max-width: 92%; padding: 11px 14px; border-radius: 6px 20px 20px 20px; background: #fff; font-size: clamp(18px, 1.4vw, 21px); font-weight: 700; line-height: 1.35; }
.tn u { color: #0b57d0; white-space: nowrap; }
.chon { display: flex; flex-direction: column; gap: 10px; padding: 0 12px 16px; }
.da { padding: 13px 8px; border-radius: 16px; background: #fff; border: 2px solid #cfdbe8; box-shadow: 0 5px 0 #cfdbe8; font-size: 18px; font-weight: 800; text-align: center; line-height: 1.2; }
.dung { position: absolute; inset: auto 0 0; display: flex; align-items: center; gap: 10px; padding: 18px 14px; background: #def7d2; color: #1f6b12; font-size: 20px; font-weight: 900; }
.phim[data-chay] .tn, .phim[data-chay] .da, .phim[data-chay] .dung { transition: opacity 240ms var(--ease), transform 420ms var(--spring), background-color 200ms, border-color 200ms, box-shadow 200ms; }
.phim[data-chay] :is(.t0, .t1, .t2) .da, .phim[data-chay] .t0 .tn, .phim[data-chay] .t1 .n2 { opacity: 0; transform: translateY(18px) scale(0.94); }
.phim[data-chay] .d2 { transition-delay: 70ms; }
.t4 .d2 { transform: translateY(5px); box-shadow: 0 0 0 #cfdbe8; border-color: #0b62e0; background: #e4efff; }
.t5 .d2 { border-color: #2f9f22; background: #def7d2; color: #1f6b12; box-shadow: 0 5px 0 #2f9f22; } .t5 .d1 { opacity: 0.45; }
.may-dt:not(.t5) .dung { transform: translateY(105%); }
.dat { width: min(56vw, 96vh); left: 68%; margin-left: calc(min(56vw, 96vh) / -2); bottom: -11vh; }
.ot { left: calc(68% + min(17vw, 26vh)); bottom: 10vh; z-index: 4; }
.moi { z-index: 4; display: flex; align-items: center; gap: 10px; padding: 14px 18px; border-radius: 20px; background: #fff; color: #12263a; font-size: clamp(18px, 1.5vw, 22px); line-height: 1.2; box-shadow: 0 14px 30px -14px rgba(18, 50, 90, 0.5); white-space: nowrap; }
.moi small { display: block; font-size: 18px; font-weight: 700; color: #44607c; } .moi b { font-weight: 900; }
.moi > img { width: 44px !important; }
.b0, .b3 { flex-direction: column; align-items: flex-start; gap: 2px; } .b0 { background: #e2efff; } .b0 u { color: #0b57d0; font-weight: 700; }
.b1 { background: #17242f; color: #fff; } .b1 small { color: #b8c6d4; } .b4 { background: #fff3cc; color: #6e4600; }
.so { font-size: 30px; letter-spacing: 3px; color: #0b57d0; }
.b0 { left: 43%; top: 15%; } .b1 { right: 4%; top: 19%; } .b2 { right: 3%; top: 47%; } .b3 { left: 42%; top: 60%; } .b4 { left: 47%; top: 38%; }
.giay { left: calc(68% - 23px); top: 46%; width: 46px; z-index: 5; }
.phim:not([data-chay]) .moi, .phim:not([data-chay]) .giay { display: none; }
@media (max-width: 760px) and (min-height: 501px), (max-aspect-ratio: 1/1) {
  .tin .loi { width: auto; }
  .may-dt { --w: min(68vw, 35vh); left: calc(50% - var(--w) / 2); bottom: 13vh; }
  .dt { border-width: 7px; border-radius: 34px; aspect-ratio: 40 / 62; } .dau { padding: 12px 12px 9px; } .luong { padding: 10px; gap: 7px; } .tn { padding: 9px 11px; } .chon { padding: 0 10px 11px; gap: 8px; } .da { padding: 9px 6px; } .dung { padding: 14px 10px; font-size: 19px; white-space: nowrap; }
  .dat { width: 150vw; left: 50%; margin-left: -75vw; bottom: -6vh; }
  .ot { left: auto; right: 6px; bottom: 1vh; }
  .moi { padding: 10px 13px; gap: 8px; } .moi > img { width: 36px !important; } .so { font-size: 25px; }
  .b0 { left: 4%; top: 41%; } .b1 { right: 3%; top: 49%; } .b2 { left: 9%; right: auto; top: 66%; } .b3 { left: auto; right: 4%; top: 73%; } .b4 { left: 3%; top: 57%; }
  .giay { left: calc(50% - 20px); top: 60%; width: 40px; }
}
@media (max-aspect-ratio: 1/1) and (max-height: 700px) {
  .may-dt { --w: 236px; bottom: 62px; } .dt { aspect-ratio: auto; height: min(268px, 45vh); } .dau { padding: 8px 10px; font-size: 18px; } .dau img { width: 32px; height: 32px; } :is(.t2, .t3, .t4, .t5) .n1 { display: none; } :is(.t0, .t1) .n2 { display: none; } .ot { scale: 0.74; transform-origin: 100% 100%; } .dung { padding: 10px 8px; gap: 7px; font-size: 18px; } .dung img { width: 30px; height: 30px; } .luong { padding: 8px 10px; } .chon { padding: 0 10px 8px; gap: 6px; } .da { padding: 6px; }
}
@media (max-height: 500px) and (orientation: landscape) {
  .may-dt { --w: 250px; bottom: 10px; } .dt { aspect-ratio: auto; height: calc(100vh - 98px); } .dau { padding: 6px 10px; } .luong { padding: 8px; } .chon { padding: 0 8px 8px; gap: 7px; } .da { padding: 7px; } :is(.t2, .t3, .t4, .t5) .n1 { display: none; } :is(.t0, .t1) .n2 { display: none; } .dung { padding: 8px; gap: 7px; font-size: 18px; white-space: nowrap; }
  .ot { scale: 0.6; transform-origin: 0 100%; }
}
@media (max-height: 340px) and (orientation: landscape) { .phim[data-chay] :is(.t3, .t4, .t5) .n2 { display: none; } } /* thấp quá thì đọc tin trước, lựa chọn thay chỗ */
@media (prefers-reduced-motion: reduce) { .khung { height: 100vh !important; } }
</style>
