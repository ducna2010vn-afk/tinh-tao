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

// Phụ đề hiện dần từng chữ, nhịp gần với giọng đọc (khoảng 2,6 chữ/giây).
const words = computed(() => props.say.split(/\s+/))
const shown = ref(0)
let tick: ReturnType<typeof setInterval> | undefined
function talk() {
  clearInterval(tick)
  shown.value = 0
  speak(props.say, state.value.settings.sound)
  tick = setInterval(() => { if (++shown.value >= words.value.length) clearInterval(tick) }, 380)
}
onMounted(() => { play('ring'); setTimeout(talk, 700) })
watch(() => props.say, talk)
onBeforeUnmount(() => { clearInterval(timer); clearInterval(tick); window.speechSynthesis?.cancel() })
// Nhãn theo iOS tiếng Việt; chỉ để nhìn, không bấm.
const KEYS = [['micoff', 'tắt tiếng'], ['keypad', 'bàn phím'], ['audio', 'âm thanh'], ['plus', 'thêm cuộc gọi'], ['video', 'FaceTime'], ['contact', 'danh bạ']]
</script>

<template>
  <div class="device" :class="{ video }">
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
      <span class="lbl"><i class="live" />{{ label || 'Phụ đề trực tiếp' }}
        <button class="replay" type="button" aria-label="Nghe lại" @click="talk"><Icon name="audio" :size="18" /></button>
      </span>
      <p><span v-for="(w, i) in words" :key="i" :class="{ on: i < shown }">{{ w + ' ' }}</span></p>
    </div>
    <div class="keys" aria-hidden="true">
      <span v-for="([ic, t], k) in KEYS" :key="k" class="key"><span class="kb"><Icon :name="ic" :size="24" /></span>{{ t }}</span>
    </div>
    <span class="hang" aria-hidden="true"><Icon name="hangup" :size="30" /></span>
    <span class="home" />
  </div>
</template>

<style scoped>
.device { position: relative; border: 10px solid #0c0c0d; border-radius: 46px; color: #fff; padding: 0 18px 20px; display: flex; flex-direction: column; align-items: center; overflow: hidden; font-family: -apple-system, 'SF Pro Text', 'Helvetica Neue', 'Nunito', sans-serif;
  /* nền tối, phía dưới là ảnh nền bị làm mờ (xanh bên trái, nâu cam bên phải) như iOS */
  background: radial-gradient(70% 34% at 12% 68%, rgba(40, 78, 96, 0.75), transparent 70%), radial-gradient(90% 40% at 70% 96%, rgba(120, 74, 42, 0.85), transparent 72%), radial-gradient(60% 30% at 80% 62%, rgba(60, 66, 52, 0.6), transparent 70%), linear-gradient(#161616 0 38%, #1d1f1f);
  box-shadow: 0 0 0 2px #3a3d40, 0 22px 40px -22px rgba(0, 0, 0, 0.7); animation: slideUp 420ms var(--ease) both; }
@keyframes slideUp { from { opacity: 0; transform: translateY(18px) scale(0.98); } }
.status { align-self: stretch; display: flex; justify-content: space-between; align-items: center; padding: 10px 6px 0; font-size: calc(15px * var(--k)); font-weight: 600; }
.island { width: 96px; height: 28px; border-radius: 16px; background: #000; display: flex; align-items: center; justify-content: flex-end; padding-right: 22px; }
.island i { width: 6px; height: 6px; border-radius: 50%; background: #ff9f0a; } /* chấm cam: micro đang dùng */
.sys { display: flex; gap: 5px; align-items: center; }
.batt { background: rgba(255, 255, 255, 0.85); color: #000; border-radius: 6px; padding: 0 5px; font-size: calc(11px * var(--k)); font-weight: 700; line-height: 1.4; }
.who { display: flex; flex-direction: column; align-items: center; gap: 2px; margin-top: 14px; text-align: center; }
.num { font-weight: 400; font-size: calc(27px * var(--k)); letter-spacing: 0.2px; line-height: 1.15; }
.sub { color: rgba(235, 235, 245, 0.6); font-size: calc(19px * var(--k)); font-weight: 400; font-variant-numeric: tabular-nums; }
.caption { align-self: stretch; margin: 14px 0 16px; background: rgba(120, 120, 128, 0.28); backdrop-filter: blur(14px); border-radius: 18px; padding: 10px 14px 12px; }
.lbl { display: flex; align-items: center; gap: 6px; font-size: calc(12px * var(--k)); color: rgba(235, 235, 245, 0.7); font-weight: 600; }
.live { width: 8px; height: 8px; border-radius: 50%; background: #30d158; animation: live 1.2s ease-in-out infinite; }
@keyframes live { 50% { opacity: 0.3; } }
.replay { margin-left: auto; border: 0; width: 34px; height: 34px; border-radius: 50%; background: rgba(255, 255, 255, 0.18); color: #fff; display: grid; place-items: center; cursor: pointer; transition: transform 120ms var(--ease); }
.replay:active { transform: scale(0.9); }
.caption p { margin: 6px 0 0; font-weight: 500; line-height: 1.42; font-size: calc(16px * var(--k)); }
.caption p span { opacity: 0.28; transition: opacity 220ms var(--ease); }
.caption p span.on { opacity: 1; }
.keys { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px 8px; width: 100%; }
.key { display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: calc(12px * var(--k)); color: #fff; font-weight: 400; white-space: nowrap; }
.kb { width: 52px; height: 52px; border-radius: 50%; background: rgba(255, 255, 255, 0.13); display: grid; place-items: center; }
.hang { width: 58px; height: 58px; border-radius: 50%; background: #ff3b30; display: grid; place-items: center; margin-top: 14px; }
.home { position: absolute; bottom: 7px; left: 50%; width: 130px; height: 5px; border-radius: 3px; background: #fff; transform: translateX(-50%); }
.video { background: linear-gradient(180deg, rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.15) 35%, rgba(0, 0, 0, 0.8)), radial-gradient(55% 34% at 50% 34%, #8ea4ab, #26363b); }

</style>
