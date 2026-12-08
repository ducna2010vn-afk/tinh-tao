<script setup lang="ts">
// Màn hình đang gọi của iPhone: tên + đồng hồ trên cùng, lưới 6 nút tròn, nút đỏ kết thúc.
// Lời người gọi được đọc to, phụ đề chạy theo nằm giữa tên và lưới nút.
const props = defineProps<{ name?: string; num?: string; say: string; label?: string; video?: boolean; ended?: boolean }>()
const { play, speak } = useSound()
const { state } = useStore()

const secs = ref(0)
const timer = setInterval(() => !props.ended && secs.value++, 1000)
const clock = computed(() => `${String(Math.floor(secs.value / 60)).padStart(2, '0')}:${String(secs.value % 60).padStart(2, '0')}`)
const time = new Date().toLocaleTimeString('vi-VN', { hour: 'numeric', minute: '2-digit' })

// Phụ đề hiện dần từng chữ, khoảng 3,4 chữ/giây (nhịp 2,6 chữ/giây cũ chậm hơn tốc độ đọc thật ~30%).
const words = computed(() => props.say.split(/\s+/))
const shown = ref(0)
let tick: ReturnType<typeof setInterval> | undefined
// Phụ đề dài trong khung thấp: cuộn theo chữ đang đọc để dòng mới luôn hiện.
const cap = ref<HTMLElement | null>(null)
watch(shown, n => nextTick(() => { const el = cap.value?.children[Math.max(0, n - 1)] as HTMLElement | undefined; if (el && cap.value) cap.value.scrollTop = el.offsetTop + el.offsetHeight - cap.value.clientHeight }))
function talk() {
  clearInterval(tick)
  shown.value = 0
  speak(props.say, state.value.settings.sound)
  tick = setInterval(() => { if (++shown.value >= words.value.length) clearInterval(tick) }, 290)
}
let start: ReturnType<typeof setTimeout> | undefined
onMounted(() => { play('ring'); start = setTimeout(talk, 700) })
watch(() => props.say, talk)
onBeforeUnmount(() => { clearTimeout(start); clearInterval(timer); clearInterval(tick); window.speechSynthesis?.cancel() })
// Nhãn theo iOS tiếng Việt; chỉ để nhìn, không bấm.
const KEYS = [['micoff', 'tắt tiếng'], ['keypad', 'bàn phím'], ['audio', 'âm thanh'], ['plus', 'thêm cuộc gọi'], ['video', 'FaceTime'], ['contact', 'danh bạ']]
</script>

<template>
  <div class="callwrap">
  <div class="device" :class="{ video }">
    <!-- Gọi video: hình người mờ, chập chờn, miệng mấp máy lệch nhịp với lời (dấu hiệu video giả mặt). -->
    <svg v-if="video" class="feed" viewBox="0 0 200 260" aria-hidden="true">
      <path d="M10 260c4-52 40-72 90-72s86 20 90 72z" fill="#3b4a6b" />
      <rect x="84" y="150" width="32" height="44" rx="12" fill="#c98f6b" />
      <ellipse cx="100" cy="112" rx="46" ry="56" fill="#d9a47c" />
      <path d="M54 108c-4-46 22-66 48-66s50 18 46 64c-8-22-24-34-48-34s-40 14-46 36z" fill="#2a211c" />
      <ellipse cx="82" cy="112" rx="5" ry="3.5" fill="#2a211c" /><ellipse cx="118" cy="112" rx="5" ry="3.5" fill="#2a211c" />
      <ellipse class="mouth" cx="100" cy="142" rx="10" ry="3" fill="#8a4b3c" />
    </svg>
    <div class="status">
      <span>{{ time }}</span>
      <span class="island"><i /></span>
      <span class="sys"><Icon name="signal" :size="14" /><Icon name="wifi" :size="15" /><span class="batt">39</span></span>
    </div>
    <div class="who">
      <b class="num">{{ num || name }}</b>
      <small class="sub">{{ num ? `${name} · ` : '' }}{{ video ? 'FaceTime · ' : '' }}{{ clock }}</small>
    </div>
    <div class="caption">
      <span class="lbl"><i class="live" />{{ label || 'Phụ đề trực tiếp' }}</span>
      <p ref="cap"><span v-for="(w, i) in words" :key="i" :class="{ on: i < shown }">{{ w + ' ' }}</span></p>
    </div>
    <div class="keys" aria-hidden="true">
      <span v-for="([ic, t], k) in KEYS" :key="k" class="key"><span class="kb"><Icon :name="ic" :size="24" /></span>{{ t }}</span>
    </div>
    <span class="hang" aria-hidden="true"><Icon name="hangup" :size="30" /></span>
    <span class="home" />
  </div>
  <!-- nút tương tác nằm ngoài khung máy mô phỏng: to, dễ bấm, không lẫn với giao diện giả -->
  <button class="replay" type="button" aria-label="Nghe lại" @click="talk"><Icon name="audio" :size="20" /><span class="rl">Nghe lại</span></button>
  </div>
</template>

<style scoped>
/* Cùng tỉ lệ với khung tin nhắn (PhoneScene, 402×699): không giãn theo màn hình to. */
/* --px = 1px của bản vẽ gốc 402×699 (vùng trong rộng 346px). Đơn vị cq chỉ tính theo .device ở phần tử con nên mọi cỡ bên trong co giãn cùng khung máy, không tràn khi khung thấp. */
.device { --px: calc(100cqw / 346); width: min(100%, calc(var(--phone-max, 310px) - 54px * 402 / 699)); aspect-ratio: 402 / 699; container-type: size; margin-inline: auto; position: relative; border: 10px solid #0c0c0d; border-radius: 46px; color: #fff; padding: 0 18px; display: flex; flex-direction: column; align-items: center; overflow: hidden; font-family: -apple-system, 'SF Pro Text', 'Helvetica Neue', 'Nunito', sans-serif;
  /* nền tối, phía dưới là ảnh nền bị làm mờ (xanh bên trái, nâu cam bên phải) như iOS */
  background: radial-gradient(70% 34% at 12% 68%, rgba(40, 78, 96, 0.75), transparent 70%), radial-gradient(90% 40% at 70% 96%, rgba(120, 74, 42, 0.85), transparent 72%), radial-gradient(60% 30% at 80% 62%, rgba(60, 66, 52, 0.6), transparent 70%), linear-gradient(#161616 0 38%, #1d1f1f);
  box-shadow: 0 0 0 2px #3a3d40, 0 22px 40px -22px rgba(0, 0, 0, 0.7); animation: slideUp 420ms var(--ease) both; }
@keyframes slideUp { from { opacity: 0; transform: translateY(18px) scale(0.98); } }
.status { align-self: stretch; display: flex; justify-content: space-between; align-items: center; padding: calc(10 * var(--px)) calc(6 * var(--px)) 0; font-size: calc(15 * var(--px)); font-weight: 600; }
.island { width: calc(96 * var(--px)); height: calc(28 * var(--px)); border-radius: 99px; background: #000; display: flex; align-items: center; justify-content: flex-end; padding-right: calc(22 * var(--px)); }
.island i { width: calc(6 * var(--px)); height: calc(6 * var(--px)); border-radius: 50%; background: #ff9f0a; } /* chấm cam: micro đang dùng */
.sys { display: flex; gap: 5px; align-items: center; }
.batt { background: rgba(255, 255, 255, 0.85); color: #000; border-radius: 6px; padding: 0 5px; font-size: calc(11 * var(--px)); font-weight: 700; line-height: 1.4; }
.who { display: flex; flex-direction: column; align-items: center; gap: 2px; margin-top: calc(14 * var(--px)); text-align: center; }
.num { font-weight: 400; font-size: max(17px, 27 * var(--px)); letter-spacing: 0.2px; line-height: 1.15; }
.sub { color: rgba(235, 235, 245, 0.6); font-size: max(14px, 19 * var(--px)); font-weight: 400; font-variant-numeric: tabular-nums; }
.caption { align-self: stretch; flex: 0 1 auto; min-height: 0; display: flex; flex-direction: column; margin: calc(14 * var(--px)) 0 calc(16 * var(--px)); background: rgba(70, 72, 80, 0.78); border-radius: calc(18 * var(--px)); padding: calc(10 * var(--px)) calc(14 * var(--px)) max(11px, 12 * var(--px)); }
.lbl { display: flex; align-items: center; gap: 6px; min-height: 18px; font-size: max(11px, 12 * var(--px)); color: rgba(235, 235, 245, 0.7); font-weight: 600; }
.live { width: 8px; height: 8px; border-radius: 50%; background: #30d158; animation: live 1.2s ease-in-out infinite; }
@keyframes live { 50% { opacity: 0.3; } }
.callwrap { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; }
.replay { flex: none; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 18px; border: 2px solid var(--border); border-radius: 999px; background: var(--card); color: var(--brand); font: inherit; font-weight: 900; font-size: calc(15px * var(--k)); cursor: pointer; box-shadow: 0 3px 0 var(--border); transition: transform 120ms var(--ease); }
.replay:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--border); }
.caption p { min-height: 0; margin: calc(6 * var(--px)) 0 0; font-weight: 500; line-height: 1.42; font-size: max(13.5px * var(--ku, 1), 17.5 * var(--px) * var(--ku, 1)); } /* chữ phải đọc: không nhỏ hơn 13,5px */
.caption p span { opacity: 0.28; transition: opacity 220ms var(--ease); }
.caption p span.on { opacity: 1; }
.keys { display: grid; grid-template-columns: repeat(3, 1fr); gap: calc(10 * var(--px)) calc(8 * var(--px)); width: 100%; flex: none; }
.key { display: flex; flex-direction: column; align-items: center; gap: calc(5 * var(--px)); font-size: calc(12 * var(--px)); color: #fff; font-weight: 400; white-space: nowrap; }
.kb { width: calc(52 * var(--px)); height: calc(52 * var(--px)); border-radius: 50%; background: rgba(255, 255, 255, 0.13); display: grid; place-items: center; }
.hang { flex: none; width: calc(58 * var(--px)); height: calc(58 * var(--px)); border-radius: 50%; background: #ff3b30; display: grid; place-items: center; margin-top: calc(14 * var(--px)); margin-bottom: calc(24 * var(--px)); }
.home { position: absolute; bottom: calc(7 * var(--px)); left: 50%; width: 35%; height: calc(5 * var(--px)); border-radius: 3px; background: #fff; transform: translateX(-50%); }
.feed { position: absolute; left: 50%; top: 12%; width: 92%; transform: translateX(-50%); filter: blur(5px) saturate(0.8); opacity: 0.85; animation: glitch 2.6s steps(1) infinite; } /* chỉ đổi opacity/vị trí; làm mờ cố định, không tính lại mỗi khung hình */
.video > :not(.feed):not(.home) { position: relative; }
.mouth { transform-box: fill-box; transform-origin: center; animation: talk 0.53s ease-in-out infinite alternate; }
@keyframes talk { to { transform: scaleY(2.4); } }
@keyframes glitch { 0%, 100% { opacity: 0.85; } 38% { opacity: 0.6; transform: translateX(-47%); } 41% { opacity: 0.85; transform: translateX(-50%); } 77% { opacity: 0.55; } 80% { opacity: 0.85; } }
@media (prefers-reduced-motion: reduce) { .feed, .mouth { animation: none; } }
.kb :deep(svg) { width: calc(24 * var(--px)); height: calc(24 * var(--px)); }
.hang :deep(svg) { width: calc(30 * var(--px)); height: calc(30 * var(--px)); }
.sys :deep(svg) { width: calc(15 * var(--px)); height: calc(15 * var(--px)); }
.replay :deep(svg) { width: calc(18 * var(--px)); height: calc(18 * var(--px)); }
.video { background: linear-gradient(180deg, rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.15) 35%, rgba(0, 0, 0, 0.8)), radial-gradient(55% 34% at 50% 34%, #8ea4ab, #26363b); }

.keys { margin-top: auto; }
.caption p { position: relative; max-height: calc(1.42em * 4); overflow-y: auto; scrollbar-width: none; }
.caption p::-webkit-scrollbar { display: none; }
/* Điện thoại (màn hẹp): khung máy cắt bớt đáy (rộng hơn cùng chiều cao, phụ đề có chỗ), nút Nghe lại thành nút tròn
   đứng cạnh khung, vẫn ngoài màn mô phỏng, để khung lấy hết chiều cao. */
@media (max-width: 699px) {
  .callwrap { flex-direction: row; align-items: flex-end; justify-content: center; gap: 8px; height: 100%; }
  .device { aspect-ratio: 402 / 560; width: min(calc(100% - 54px), 320px, calc(100cqh * 402 / 560)); }
  .replay { width: 46px; min-height: 46px; padding: 0; justify-content: center; margin-bottom: 6px; }
  .rl { display: none; }
}
/* nhãn và tên luôn một dòng: xuống dòng thì đè lên phụ đề */
.lbl { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.who { align-self: stretch; min-width: 0; }
.num { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
/* Khung thấp (điện thoại thật, màn thấp): bỏ lưới phím để phụ đề đủ chỗ. */
@container (max-height: 380px) {
  .keys { display: none; }
  .hang { margin-top: auto; }
}
/* Khung rất thấp: chỉ giữ tên người gọi, phụ đề và nút đỏ (thanh trạng thái, đồng hồ nhường chỗ cho chữ cần đọc) */
@container (max-height: 300px) {
  .status { visibility: hidden; height: 8px; padding: 0; overflow: hidden; }
  .sub { display: none; }
  .who { margin-top: 2px; }
  .caption { margin: 6px 0; padding: 6px 10px 8px; }
  .hang { width: 36px; height: 36px; margin-bottom: 14px; }
}
</style>