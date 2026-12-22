<script setup lang="ts">
import type { Mood } from '~/components/Vet.vue'

function useBeats(durs: number[], poster: number) {
  const el = ref<HTMLElement | null>(null)
  const beat = ref(0)
  let timer: ReturnType<typeof setTimeout> | undefined, on = false
  const tick = () => { timer = setTimeout(() => { beat.value = (beat.value + 1) % durs.length; tick() }, durs[beat.value]) }
  onMounted(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { beat.value = poster; return }
    const io = new IntersectionObserver(([e]) => {
      if (e!.isIntersecting === on) return
      on = e!.isIntersecting
      if (on) tick()
      else clearTimeout(timer)
    }, { threshold: 0.3 })
    io.observe(el.value!)
    onBeforeUnmount(() => { io.disconnect(); clearTimeout(timer) })
  })
  return { el, beat }
}

const BAITS = ['sms', 'call', 'link', 'otp', 'gift'] as const
const LEFT = new Set(['sms', 'otp', 'gift'])
const hero = useBeats(Array.from({ length: 10 }, (_, i) => (i % 2 ? 1300 : 700)), 1)
const heroTarget = computed(() => BAITS[Math.floor(hero.beat.value / 2)]!)
const baitState = (b: (typeof BAITS)[number]) => {
  const k = BAITS.indexOf(b), now = hero.beat.value, mine = 2 * k
  if (now === mine + 1) return 'caught'
  if (now === (mine + 2) % 10 || now === (mine + 3) % 10) return 'gone'
  return ''
}
const heroMood = computed<Mood>(() => hero.beat.value % 2 ? 'happy' : LEFT.has(heroTarget.value) ? 'lookLeft' : 'lookRight')

const quiz = useBeats([700, 900, 1100, 1000, 500, 2800, 600], 5)
const link = useBeats([700, 1000, 1000, 2600, 600], 3)
const linkMood = computed<Mood>(() => (['idle', 'think', 'surprised', 'determined', 'idle'] as Mood[])[link.beat.value]!)
const path = useBeats([900, 800, 800, 2600, 900], 3)
const NODES = [{ x: 8, y: 62 }, { x: 34, y: 38 }, { x: 60, y: 58 }, { x: 86, y: 30 }]
const perch = computed(() => NODES[path.beat.value === 4 ? 0 : path.beat.value]!)
const chat = useBeats([600, 1300, 1300, 3400, 600], 3)
const chatMood = computed<Mood>(() => (['idle', 'idle', 'think', 'determined', 'idle'] as Mood[])[chat.beat.value]!)

const heroCta = ref<HTMLElement | null>(null)
const ctaGone = ref(false)
onMounted(() => {
  const io = new IntersectionObserver(([e]) => { ctaGone.value = !e!.isIntersecting })
  io.observe(heroCta.value!)
  onBeforeUnmount(() => io.disconnect())
})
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
const small = useMedia('(max-width: 760px)')
</script>

<template>
  <div class="land">
    <header class="top" :class="{ cta: ctaGone }">
      <div class="wrap">
        <NuxtLink to="/" class="logo"><img src="/vet.svg" alt="" width="34" height="34">CyberSafe</NuxtLink>
        <nav class="menu">
          <button class="btn gold small" :tabindex="ctaGone ? 0 : -1" @click="start">Bắt đầu ngay</button>
          <NuxtLink to="/gioi-thieu" class="about">Giới thiệu</NuxtLink>
          <a href="#ve-chung-toi" class="about">Về chúng tôi</a>
          <LangSwitch />
          <button class="enter" @click="login?.showModal()"><Icon name="user" :size="18" />Đăng nhập / Đăng ký</button>
        </nav>
      </div>
    </header>

    <div v-if="offerEn" class="en-offer" data-no-tr>
      <span>This site is also available in English.</span>
      <button type="button" class="btn en-go" @click="useEn">Switch to English</button>
      <button type="button" class="x" aria-label="Close" @click="hideEn = true"><Icon name="close" :size="18" /></button>
    </div>
    <section class="hero wrap">
      <div :ref="(el) => (hero.el.value = el as HTMLElement)" class="art hero-art">
        <div v-for="b in BAITS" :key="b" class="bait" :class="[b, baitState(b), { aim: heroTarget === b && hero.beat.value % 2 === 0 }]">
          <div class="float">
            <template v-if="b === 'sms'"><small>Tin nhắn</small><b>Bạn trúng iPhone 17!</b><u>nhanqua-vip.top</u></template>
            <template v-else-if="b === 'call'"><Icon name="phone" :size="18" /><span><small>Cuộc gọi đến</small><b>Số lạ</b></span><i class="dot g" /><i class="dot r" /></template>
            <template v-else-if="b === 'link'"><Icon name="lock" :size="15" /><span>nganhang-hoantien.top</span></template>
            <template v-else-if="b === 'otp'"><small>Đọc giúp mã OTP</small><b class="code">482 913</b></template>
            <template v-else><Icon name="wallet" :size="18" /><b>+5.000.000đ</b></template>
            <span class="stamp">Lừa đảo</span>
          </div>
        </div>
        <div class="hero-vet"><Vet :mood="heroMood" :size="small ? 170 : 270" no-tap /></div>
      </div>
      <div class="pitch">
        <h1>Tập nhận ra lừa đảo trước khi gặp thật</h1>
        <div ref="heroCta" class="ctas">
          <button class="btn shine" @click="start">Bắt đầu ngay</button>
          <button class="btn ghost" @click="login?.showModal()">Tôi đã có tài khoản</button>
        </div>
      </div>
    </section>

    <section class="feat wrap">
      <div class="copy">
        <h2>Tin nhắn y như ngoài đời</h2>
        <p>Mỗi bài vài phút, với tin nhắn, cuộc gọi, email như bạn vẫn nhận hằng ngày. Chọn sai thì Ớt giải thích ngay.</p>
      </div>
      <div :ref="(el) => (quiz.el.value = el as HTMLElement)" class="art quiz" :class="`b${quiz.beat.value}`">
        <div class="pop-vet"><Vet :mood="quiz.beat.value === 5 ? 'happy' : 'idle'" :size="120" no-tap /></div>
        <div class="phone">
          <div class="bar"><Icon name="back" :size="16" /><span class="av">N</span><b>Ngân hàng CSKH</b></div>
          <div class="thread">
            <p class="msg m1">Tài khoản của bạn đang bị khóa tạm thời.</p>
            <p class="msg m2">Bấm vào đây để mở lại ngay: <u>mo-khoa-tk.top</u></p>
          </div>
          <div class="pick">
            <span class="opt o1">Bấm link mở khóa</span>
            <span class="opt o2">Gọi số in trên thẻ</span>
          </div>
          <div class="win"><Icon name="check" :size="18" />Chính xác! +10 KN</div>
        </div>
      </div>
    </section>

    <section class="feat wrap flip">
      <div class="copy">
        <h2>Lấy từ vụ lừa có thật</h2>
        <p>Mỗi tình huống dựa trên một chiêu lừa đã được công an hoặc báo chí cảnh báo. Bạn tập soi từng chi tiết nhỏ.</p>
      </div>
      <div :ref="(el) => (link.el.value = el as HTMLElement)" class="art lens" :class="`b${link.beat.value}`">
        <div class="url">
          <Icon name="lock" :size="16" />
          <span class="u0">https://</span><span class="u1">nganhang</span><span class="u2">-hoantien.top</span><span class="u3">/nhan-tien</span>
          <span class="tag">Tên miền giả</span>
        </div>
        <svg class="glass" viewBox="0 0 64 64" aria-hidden="true"><circle cx="26" cy="26" r="18" fill="rgba(120,190,230,0.12)" stroke="currentColor" stroke-width="4" /><path d="M40 40 L58 58" stroke="currentColor" stroke-width="7" stroke-linecap="round" /></svg>
        <div class="lens-vet"><Vet :mood="linkMood" :size="small ? 130 : 180" no-tap /></div>
      </div>
    </section>

    <section class="feat wrap">
      <div class="copy">
        <h2>Mỗi ngày một bài</h2>
        <p>Giữ chuỗi ngày, tích KN, cuối chương đấu ải trùm.</p>
      </div>
      <div :ref="(el) => (path.el.value = el as HTMLElement)" class="art trail" :class="`b${path.beat.value}`">
        <div class="streak"><Icon name="flame" :size="22" /><b>{{ path.beat.value === 4 ? 1 : path.beat.value + 1 }}</b></div>
        <svg class="road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 62 C20 40 26 38 34 38 S50 58 60 58 S78 30 86 30" /></svg>
        <span v-for="(n, i) in NODES" :key="i" class="node" :class="{ lit: i <= path.beat.value && path.beat.value < 4, last: i === 3 }" :style="{ left: n.x + '%', top: n.y + '%' }">
          <Icon :name="i === 3 ? 'crown' : 'star'" :size="24" />
        </span>
        <div class="hop" :style="{ left: perch.x + '%', top: perch.y + '%' }">
          <div :class="`jump j${path.beat.value % 2}`"><Vet :mood="path.beat.value === 3 ? 'happy' : 'idle'" :size="small ? 80 : 110" no-tap /></div>
        </div>
      </div>
    </section>

    <section class="feat wrap flip">
      <div class="copy">
        <h2>Gặp tin lạ thì hỏi Ớt</h2>
        <p>Dán tin nhắn vào hỏi Ớt, hoặc gửi link cho người thân xem giúp.</p>
      </div>
      <div :ref="(el) => (chat.el.value = el as HTMLElement)" class="art ask" :class="`b${chat.beat.value}`">
        <div class="ask-vet"><Vet :mood="chatMood" :size="small ? 110 : 150" no-tap /></div>
        <div class="box">
          <p class="q">Có người gọi báo con tôi bị tai nạn, bắt chuyển tiền gấp. Thật không?</p>
          <p class="dots"><i /><i /><i /></p>
          <p class="a">Rất có thể là lừa đảo. Gác máy, gọi thẳng cho con hoặc nhà trường trước đã.</p>
        </div>
      </div>
    </section>

    <SiteStats />

    <section id="ve-chung-toi" class="feat wrap us">
      <div class="copy">
        <h2>Về chúng tôi</h2>
        <p>CyberSafe là đề tài nghiên cứu khoa học của học sinh. Đề tài xây dựng một trò chơi để mọi người tập nhận ra các chiêu lừa đảo trực tuyến và biết cách phòng tránh trước khi gặp chúng ngoài đời.</p>
        <p class="meta">Cuộc thi Học sinh nghiên cứu khoa học, kỹ thuật cấp trường, năm học 2026-2027</p>
      </div>
      <div class="team">
        <div class="peek"><Vet mood="happy" :size="96" no-tap /></div>
        <dl>
          <div><dt>Học sinh thực hiện</dt><dd><b>Nguyễn Anh Đức</b>Lớp 11E2, Trường THPT Chuyên Ngoại ngữ, Trường Đại học Ngoại ngữ, Đại học Quốc gia Hà Nội</dd></div>
          <div><dt>Người hướng dẫn</dt><dd><b>CN. Phạm Phúc Đức Anh</b>Trường THPT Chuyên Ngoại ngữ - Trường Đại học Ngoại ngữ, Đại học Quốc gia Hà Nội</dd></div>
          <div><dt>Hướng dẫn khoa học</dt><dd><b>TS. Đinh Tuấn Long</b>Trường Đại học Mở Hà Nội</dd></div>
        </dl>
      </div>
    </section>

    <section class="end">
      <Vet mood="wave" :size="140" no-tap />
      <h2>Sẵn sàng trước chiêu lừa tiếp theo</h2>
      <button class="btn gold" @click="start">Bắt đầu ngay</button>
    </section>

    <footer class="foot">
      <div class="wrap cols">
        <div class="brand">
          <span class="logo"><img src="/vet.svg" alt="" width="34" height="34">CyberSafe</span>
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
          <a :href="`mailto:${MAIL}`" class="mail"><Icon name="mail" :size="18" />{{ MAIL }}</a>
          <a :href="REPORT" target="_blank" rel="noopener" class="report"><Icon name="warn" :size="18" />Báo cáo lỗi</a>
          <small>Mô tả lỗi và gửi kèm ảnh chụp hoặc video màn hình.</small>
        </div>
      </div>
      <p class="wrap legal">© 2026 CyberSafe. Cuộc thi Học sinh nghiên cứu khoa học, kỹ thuật cấp trường.</p>
    </footer>

    <dialog ref="login" class="login" @click.self="login?.close()">
      <button class="x" aria-label="Đóng" @click="login?.close()"><Icon name="close" :size="22" /></button>
      <AccountCard />
    </dialog>
  </div>
</template>

<style scoped>
.land { --w: 1040px; background: var(--card); color: var(--text); overflow-x: clip; padding-bottom: env(safe-area-inset-bottom); }
.wrap { max-width: var(--w); margin: 0 auto; padding: 0 24px; }
.top { --bar: color-mix(in srgb, var(--brand) 62%, #04121a); position: sticky; top: 0; z-index: 20; background: var(--bar); color: #fff; box-shadow: 0 4px 0 color-mix(in srgb, var(--bar) 70%, #000); padding-top: env(safe-area-inset-top); }
.top .wrap { display: flex; align-items: center; justify-content: space-between; height: 68px; }
.logo { text-decoration: none; display: flex; align-items: center; min-height: 44px; gap: 8px; font-size: 28px; font-weight: 900; color: #fff; letter-spacing: -0.5px; }
.menu { display: flex; align-items: center; gap: 20px; }
.about { font-weight: 800; color: rgba(255, 255, 255, 0.78); text-decoration: none; padding: 10px 2px; transition: color 120ms; }
.about:hover { color: #fff; }
.enter { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 16px; border-radius: 999px; border: 2px solid rgba(255, 255, 255, 0.55); background: transparent; color: #fff; font: inherit; font-weight: 800; font-size: 14px; cursor: pointer; transition: background-color 150ms, border-color 150ms; }
.enter:hover { background: rgba(255, 255, 255, 0.12); border-color: #fff; }
.top .btn.small { order: 9; }
.top :deep(.lang-btn) { height: 40px; color: #fff; border-color: rgba(255, 255, 255, 0.28); background: rgba(255, 255, 255, 0.08); box-shadow: none; }
.top :deep(.lang-btn svg) { color: #fff; }
.en-offer { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; padding: 8px 52px 8px 16px; position: relative; background: var(--surface); color: var(--heading); font-weight: 800; border-bottom: 1px solid var(--border); }
.en-offer .en-go { width: auto; min-height: 44px; font-size: 13px; padding: 0 18px; }
.en-offer .x { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); width: 44px; height: 44px; display: grid; place-items: center; border: 0; background: none; color: var(--text); cursor: pointer; border-radius: 50%; }
#ve-chung-toi { scroll-margin-top: 80px; }
.us .meta { margin-top: 18px; font-size: 14px; font-weight: 800; color: var(--brand-ink); }
.team { position: relative; padding: 28px 28px 20px; border-radius: 24px; background: var(--surface); border: 2px solid var(--border); box-shadow: 0 6px 0 var(--border); }
.peek { position: absolute; right: 18px; top: -70px; }
.team dl { margin: 0; display: grid; gap: 18px; }
.team dt { font-size: 12px; font-weight: 900; letter-spacing: 1px; text-transform: uppercase; color: var(--faint); }
.team dd { margin: 4px 0 0; color: var(--muted); font-size: 15px; line-height: 1.45; }
.team dd b { display: block; font-size: 19px; color: var(--heading); }
.team div + div { padding-top: 18px; border-top: 2px dashed var(--border); }
.btn.small { width: auto; min-height: 44px; font-size: 13px; padding: 0 18px; opacity: 0; transform: translateY(-6px); pointer-events: none; transition: opacity 200ms, transform 260ms var(--ease); }
.top.cta .btn.small { opacity: 1; transform: none; pointer-events: auto; }
.hero { min-height: calc(100svh - 68px); display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 40px; padding-block: 24px 56px; }
.pitch { display: flex; flex-direction: column; align-items: center; gap: 32px; text-align: center; }
h1 { font-size: 34px; line-height: 1.3; color: var(--heading); max-width: 15em; }
.ctas { width: min(100%, 330px); display: flex; flex-direction: column; gap: 14px; }

.art { text-align: left; position: relative; width: min(100%, 460px); aspect-ratio: 46 / 40; justify-self: center; }
.hero-art { width: min(100%, 560px); aspect-ratio: 56 / 46; }
.hero-vet { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -46%); }
.bait { position: absolute; z-index: 2; transition: opacity 260ms var(--ease), transform 420ms var(--spring); }
.bait .float { position: relative; display: flex; align-items: center; gap: 8px; padding: 12px 16px; border-radius: 18px; background: var(--card); border: 2px solid var(--border); box-shadow: 0 4px 0 var(--border); font-size: 15px; line-height: 1.25; animation: bob 3.2s ease-in-out infinite; white-space: nowrap; }
.bait small { display: block; color: var(--muted); font-size: 12px; font-weight: 700; }
.bait b { font-weight: 900; }
.bait u { color: #1a73e8; font-size: 13px; }
.sms { left: 0; top: 4%; --r: -6deg; }
.sms .float { flex-direction: column; align-items: flex-start; gap: 2px; color: #081c2d; background: #e5f1ff; border-color: #c4ddfb; box-shadow: 0 4px 0 #c4ddfb; animation-delay: -0.4s; }
.sms .float small { color: #3f6a80; }
.call { right: 0; top: 12%; --r: 5deg; }
.call .float { background: #1d2733; color: #fff; border-color: #0e151d; box-shadow: 0 4px 0 #0e151d; animation-delay: -1.3s; }
.call small { color: #a9b6c4; }
.dot { width: 22px; height: 22px; border-radius: 50%; display: inline-block; }
.dot.g { background: #34c759; margin-left: 6px; } .dot.r { background: #ff3b30; }
.link { right: 2%; bottom: 20%; --r: -4deg; }
.link .float { font-weight: 800; color: var(--muted); border-radius: 999px; animation-delay: -2.1s; }
.otp { left: 2%; bottom: 14%; --r: 4deg; }
.otp .float { flex-direction: column; align-items: flex-start; gap: 2px; animation-delay: -0.9s; }
.code { font-size: 24px; letter-spacing: 3px; color: var(--brand-ink); }
.gift { left: 28%; bottom: -2%; --r: -3deg; }
.gift .float { background: #fff6dd; border-color: #f6dd96; box-shadow: 0 4px 0 #f6dd96; color: #a46a00; animation-delay: -1.7s; }
.bait { transform: rotate(var(--r)); }
.bait.aim { transform: rotate(var(--r)) scale(1.08); }
.bait.gone { opacity: 0; transform: rotate(var(--r)) scale(0.6) translateY(10px); }
.stamp { position: absolute; left: 50%; top: 50%; padding: 3px 10px; border: 3px solid var(--red); border-radius: 8px; color: var(--red); background: var(--card); font-weight: 900; font-size: 15px; text-transform: uppercase; letter-spacing: 1px; transform: translate(-50%, -50%) rotate(-12deg) scale(2.2); opacity: 0; transition: transform 260ms var(--spring), opacity 140ms; pointer-events: none; }
.caught .stamp { transform: translate(-50%, -50%) rotate(-12deg) scale(1); opacity: 1; }
.caught .float { animation: shake 400ms 160ms ease-in-out; }
@keyframes bob { 50% { translate: 0 -8px; } }
@keyframes shake { 25% { translate: -4px 0; } 75% { translate: 4px 0; } }
.feat { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 48px; padding-block: 72px; }
.feat.flip .copy { order: 2; }
h2 { font-size: 42px; line-height: 1.1; color: var(--brand-ink); margin: 0 0 18px; letter-spacing: -0.5px; }
.copy p { color: var(--muted); font-size: 18px; line-height: 1.55; max-width: 26em; }
.quiz { aspect-ratio: 46 / 44; }
.phone { position: absolute; left: 50%; top: 0; bottom: 0; transform: translateX(-50%); width: 62%; border-radius: 36px; background: #eef2f6; border: 8px solid #1d2733; overflow: hidden; display: flex; flex-direction: column; z-index: 1; color: #081c2d; --card: #fff; --border: #d6dfe3; }
.phone .bar { display: flex; align-items: center; gap: 8px; padding: 22px 12px 10px; background: #0068ff; color: #fff; font-size: 13px; }
.av { width: 26px; height: 26px; border-radius: 50%; background: #fff; color: #0068ff; display: grid; place-items: center; font-weight: 900; font-size: 12px; }
.thread { flex: 1; padding: 12px 10px; display: flex; flex-direction: column; gap: 8px; }
.msg { align-self: flex-start; max-width: 88%; padding: 9px 11px; border-radius: 4px 14px 14px 14px; background: #fff; font-size: 13px; line-height: 1.35; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06); }
.msg u { color: #1a73e8; }
.msg, .opt, .win { opacity: 0; transform: translateY(14px); transition: opacity 260ms var(--ease), transform 380ms var(--spring), background-color 200ms, border-color 200ms, color 200ms; }
.b1 .m1, .b2 .m1, .b3 .m1, .b4 .m1, .b5 .m1, .b2 .m2, .b3 .m2, .b4 .m2, .b5 .m2 { opacity: 1; transform: none; }
.pick { display: flex; flex-direction: column; gap: 8px; padding: 0 10px 14px; }
.opt { padding: 10px; border-radius: 12px; background: #fff; border: 2px solid var(--border); box-shadow: 0 3px 0 var(--border); font-weight: 800; font-size: 13px; text-align: center; }
.b3 .opt, .b4 .opt, .b5 .opt { opacity: 1; transform: none; }
.b3 .o2 { transition-delay: 90ms; }
.b4 .o2 { transform: translateY(3px); box-shadow: 0 0 0 var(--border); border-color: var(--brand); }
.b5 .o2 { border-color: var(--green); background: var(--green-soft); color: var(--green-ink); box-shadow: 0 3px 0 var(--green); }
.b5 .o1 { opacity: 0.45; }
.win { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: center; gap: 8px; padding: 14px; background: var(--green-soft); color: var(--green-ink); font-weight: 900; font-size: 14px; transform: translateY(100%); }
.b5 .win { opacity: 1; transform: none; }
.pop-vet { position: absolute; right: 2%; bottom: 8%; z-index: 0; transform: translate(-40%, 30%) rotate(-10deg); transition: transform 520ms var(--spring); }
.b5 .pop-vet { z-index: 2; transform: translate(0, 0) rotate(8deg); }
.lens { aspect-ratio: 46 / 38; }
.url { position: absolute; left: -3%; right: -3%; top: 14%; display: flex; align-items: center; gap: 0; padding: 14px 16px; border-radius: 999px; background: var(--card); border: 2px solid var(--border); box-shadow: 0 4px 0 var(--border); font-size: 17px; font-weight: 800; color: var(--muted); white-space: nowrap; }
.url .icon { margin-right: 8px; color: var(--faint); }
.u1, .u2 { color: var(--text); transition: color 200ms, background-color 200ms; border-radius: 4px; }
.u2 { text-decoration: underline wavy transparent; text-underline-offset: 5px; transition: color 200ms, text-decoration-color 200ms; }
.b2 .u2, .b3 .u2 { color: var(--red); text-decoration-color: var(--red); }
.u3 { overflow: hidden; text-overflow: ellipsis; }
.tag { position: absolute; left: 22%; top: calc(100% + 12px); padding: 6px 12px; border-radius: 10px; background: var(--red); color: #fff; font-size: 14px; font-weight: 900; opacity: 0; transform: translateY(-8px) scale(0.8); transition: opacity 200ms, transform 360ms var(--spring); }
.tag::before { content: ''; position: absolute; top: -6px; left: 75%; border: 6px solid transparent; border-top: 0; border-bottom-color: var(--red); }
.b3 .tag { opacity: 1; transform: none; }
.glass { --g: 170px; --c: calc(var(--g) * 0.406); position: absolute; width: var(--g); top: calc(14% + 31px - var(--c)); left: calc(8% - var(--c)); color: var(--heading); z-index: 2; transition: left 900ms var(--ease), transform 300ms var(--spring); }
.b1 .glass { left: calc(28% - var(--c)); }
.b2 .glass, .b3 .glass { left: calc(50% - var(--c)); }
.b2 .glass { transform: scale(1.08); }
.lens-vet { position: absolute; right: 6%; bottom: 0; }
.trail { aspect-ratio: 46 / 32; }
.road { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.road path { fill: none; stroke: var(--border); stroke-width: 10; stroke-linecap: round; stroke-dasharray: 0.1 18; vector-effect: non-scaling-stroke; }
.node { position: absolute; width: 72px; height: 64px; translate: -50% -50%; border-radius: 50%; display: grid; place-items: center; background: var(--locked); color: var(--locked-ink); box-shadow: 0 6px 0 var(--locked-lip); transition: background-color 260ms, color 260ms, box-shadow 260ms, transform 360ms var(--spring); }
.node.lit { background: var(--gold); color: #fff; box-shadow: 0 6px 0 var(--gold-lip); transform: scale(1.08); }
.node.last { width: 84px; height: 74px; }
.hop { position: absolute; z-index: 2; translate: -50% -100%; margin-top: -14px; transition: left 640ms cubic-bezier(0.45, 0, 0.55, 1), top 640ms cubic-bezier(0.45, 0, 0.55, 1); }
.j0 { animation: jumpA 640ms ease-out; } .j1 { animation: jumpB 640ms ease-out; }
@keyframes jumpA { 45% { transform: translateY(-48px) rotate(-6deg); } 80% { transform: translateY(2px) scaleY(0.92); } }
@keyframes jumpB { 45% { transform: translateY(-48px) rotate(6deg); } 80% { transform: translateY(2px) scaleY(0.92); } }
.streak { position: absolute; left: 0; top: 0; display: flex; align-items: center; gap: 4px; padding: 6px 14px; border-radius: 999px; background: #fff3e0; color: #f08a00; font-size: 22px; font-weight: 900; }
.ask { aspect-ratio: 46 / 36; }
.box { position: absolute; right: 0; top: 4%; width: 74%; display: flex; flex-direction: column; gap: 10px; }
.box p { margin: 0; padding: 12px 14px; border-radius: 18px; font-size: 15px; line-height: 1.45; opacity: 0; transform: translateY(14px); transition: opacity 260ms var(--ease), transform 380ms var(--spring); }
.q { align-self: flex-end; max-width: 86%; background: var(--brand); color: #fff; border-bottom-right-radius: 6px; }
.dots, .a { align-self: flex-start; background: var(--surface); border-bottom-left-radius: 6px; }
.a { max-width: 90%; font-weight: 700; color: var(--heading); }
.dots { display: flex; gap: 5px; }
.dots i { width: 8px; height: 8px; border-radius: 50%; background: var(--faint); animation: blink 1s infinite; }
.dots i:nth-child(2) { animation-delay: 0.15s; } .dots i:nth-child(3) { animation-delay: 0.3s; }
@keyframes blink { 50% { opacity: 0.3; transform: translateY(-3px); } }
.b1 .q, .b2 .q, .b3 .q, .b2 .dots, .b3 .a { opacity: 1; transform: none; }
.b3 .dots { display: none; }
.ask-vet { position: absolute; left: 0; bottom: 0; }
.end { display: flex; flex-direction: column; align-items: center; gap: 18px; padding: 72px 24px calc(72px + env(safe-area-inset-bottom)); background: var(--brand); text-align: center; }
.end h2 { color: #fff; margin: 0; }
.end .btn { width: min(100%, 330px); }
.foot { --bar: color-mix(in srgb, var(--brand) 62%, #04121a); background: color-mix(in srgb, var(--bar) 80%, #000); color: rgba(255, 255, 255, 0.72); padding: 56px 0 calc(24px + env(safe-area-inset-bottom)); font-size: 15px; }
.cols { display: grid; grid-template-columns: 1.4fr 1fr 1.2fr; gap: 40px; }
.foot .logo { margin-bottom: 12px; }
.foot p { margin: 0; line-height: 1.6; max-width: 24em; }
.foot h3 { margin: 0 0 14px; font-size: 13px; font-weight: 900; letter-spacing: 1.2px; text-transform: uppercase; color: #fff; }
.foot nav, .foot .cols > div:last-child { display: flex; flex-direction: column; align-items: flex-start; gap: 0; }
.foot a, .foot nav button { display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; color: inherit; text-decoration: none; font: inherit; font-weight: 700; background: none; border: 0; padding: 0; cursor: pointer; transition: color 120ms; }
.foot a:hover, .foot nav button:hover { color: #fff; }
.mail { display: inline-flex; align-items: center; gap: 8px; word-break: break-all; }
.foot .report { display: inline-flex; align-items: center; min-height: 44px; gap: 8px; margin-top: 4px; padding: 10px 16px; border-radius: 12px; background: var(--gold); color: #3d2a00; font-weight: 900; box-shadow: 0 4px 0 var(--gold-lip); transition: transform 120ms, box-shadow 120ms; }
.foot .report:hover { color: #3d2a00; transform: translateY(2px); box-shadow: 0 2px 0 var(--gold-lip); }
.foot small { font-size: 13px; opacity: 0.8; }
.legal { margin-top: 40px !important; padding-top: 20px; border-top: 1px solid rgba(255, 255, 255, 0.14); font-size: 13px; max-width: var(--w) !important; }
.login { width: min(100% - 32px, 440px); padding: 0; border: 0; background: none; overflow: visible; }
.login::backdrop { background: rgba(1, 30, 45, 0.5); }
.x { position: absolute; z-index: 1; right: 10px; top: 12px; border: 0; background: none; color: var(--muted); cursor: pointer; padding: 6px; }
@media (max-width: 760px) {
  .hero { grid-template-columns: 1fr; gap: 12px; min-height: auto; padding-block: 8px 48px; }
  h1 { font-size: 24px; }
  .feat { grid-template-columns: 1fr; gap: 20px; padding-block: 40px; text-align: center; }
  .feat.flip .copy { order: 0; }
  .copy p { margin: 0 auto; font-size: 16px; }
  h2 { font-size: 32px; margin-bottom: 10px; }
  .art { width: min(100%, 380px); }
  .url { font-size: 13px; padding: 12px; }
  .glass { --g: 116px; top: calc(14% + 27px - var(--c)); }
  .lens { aspect-ratio: 46 / 42; }
  .hero-art { aspect-ratio: 1; }
  .bait .float { font-size: 11px; padding: 7px 9px; gap: 6px; }
  .bait small { font-size: 10px; } .bait u { font-size: 11px; } .code { font-size: 18px; letter-spacing: 2px; }
  .dot { width: 16px; height: 16px; }
  .phone { width: 74%; }
  .msg, .opt { font-size: 12px; }
  .trail { margin-top: 40px; }
  .node { width: 52px; height: 46px; } .node.last { width: 60px; height: 54px; }
  .box { width: 78%; } .box p { font-size: 13px; }
  .logo { font-size: 22px; }
  .menu { gap: 10px; }
  .menu .about, .top .btn.small { display: none; }
  .enter { font-size: 0; padding: 0 11px; gap: 0; }
  .team { text-align: left; margin-top: 56px; }
  .cols { grid-template-columns: 1fr 1fr; gap: 32px 24px; }
  .cols .brand { grid-column: 1 / -1; }
}
</style>
