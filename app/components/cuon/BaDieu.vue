<script setup lang="ts">
// Chương 3. Ba điều phải nhớ, mỗi điều một tấm lớn; tấm sau trượt lên đè tấm trước (position: sticky), tấm trước lùi lại.
const el = ref<HTMLElement | null>(null)
useCuon(el, ({ gsap }) => {
  const tam = gsap.utils.toArray<HTMLElement>('.tam')
  tam.forEach((t, i) => {
    gsap.from(t.querySelector('img'), { y: 90, rotation: i % 2 ? 9 : -9, scale: 0.86, ease: 'none', scrollTrigger: { trigger: t, start: 'top 95%', end: 'top 25%', scrub: 0.5 } })
    const sau = tam[i + 1]
    if (sau) gsap.to(t.firstElementChild, { scale: 0.93, ease: 'none', scrollTrigger: { trigger: sau, start: 'top 90%', end: 'top 20%', scrub: 0.5 } })
  })
})
</script>

<template>
  <ol ref="el" class="ba-d">
    <li class="tam t1"><div><p><b>OTP chỉ dành cho bạn.</b> Ai xin OTP là kẻ lừa.</p><img src="/art/canh/luat-1.webp" alt="" width="760" height="700" loading="lazy"></div></li>
    <li class="tam t2"><div><p><b>Ngân hàng không gửi link</b> qua tin nhắn hay email, trừ khi bạn yêu cầu.</p><img src="/art/canh/luat-2.webp" alt="" width="760" height="640" loading="lazy"></div></li>
    <li class="tam t3"><div><p><b>Đừng đặt mật khẩu là ngày sinh.</b> Mỗi ứng dụng một mật khẩu.</p><img src="/art/canh/luat-3.webp" alt="" width="760" height="760" loading="lazy"></div></li>
  </ol>
</template>

<style scoped>
.ba-d { list-style: none; margin: 6vh 0 0; padding: 0; }
.tam { position: sticky; top: 100px; padding-bottom: 14vh; } .t2 { top: 116px; } .t3 { top: 132px; padding-bottom: 0; }
.tam > div { display: grid; grid-template-columns: 1.1fr 0.9fr; align-items: center; gap: 4vw; min-height: min(64vh, 560px); padding: clamp(20px, 4vw, 64px); border-radius: 36px; background: #d9e9ff; color: #12263a; transform-origin: 50% 0; }
.t2 > div { background: #ffe7b0; } .t3 > div { background: #ffd4d0; }
.tam p { margin: 0; font-size: calc(clamp(21px, 2vw, 30px) * var(--k)); font-weight: 700; line-height: 1.4; } .tam b { display: block; font-size: clamp(32px, 4.3vw, 66px); font-weight: 900; line-height: 1.1; letter-spacing: -0.025em; margin-bottom: 0.3em; }
.tam img { justify-self: center; width: auto; height: auto; max-width: 100%; max-height: min(52vh, 440px); }
@media (max-width: 760px), (max-aspect-ratio: 1/1) { .tam { top: 88px; padding-bottom: 8vh; } .t2 { top: 98px; } .t3 { top: 108px; } .tam > div { grid-template-columns: 1fr; gap: 14px; min-height: 0; border-radius: 28px; } .tam img { order: -1; max-height: 28vh; } }
@media (max-height: 500px) { .tam, .t2, .t3 { position: static; padding-bottom: 20px; } }
</style>
