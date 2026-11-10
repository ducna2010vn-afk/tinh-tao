<script setup lang="ts">
// Màn hình gọi điện thật: đổ chuông, đồng hồ cuộc gọi, đọc to lời người gọi kèm phụ đề chạy theo.
const props = defineProps<{ name?: string; num?: string; say: string; label?: string; video?: boolean; ended?: boolean; compact?: boolean }>()
const { play, speak } = useSound()
const { state } = useStore()

const secs = ref(0)
const timer = setInterval(() => !props.ended && secs.value++, 1000)
const clock = computed(() => `${String(Math.floor(secs.value / 60)).padStart(2, '0')}:${String(secs.value % 60).padStart(2, '0')}`)
const time = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })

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
// Lưới nút như màn hình gọi của iPhone (chỉ để nhìn, không bấm).
const KEYS = [['mic', 'tắt tiếng'], ['keypad', 'bàn phím'], ['volume', 'loa'], ['plus', 'thêm'], ['video', 'FaceTime'], ['user', 'danh bạ']]
</script>

<template>
  <div class="device" :class="{ video, compact }">
    <div class="status"><span>{{ time }}</span><span class="island" /><span class="sys"><Icon name="signal" :size="13" /><Icon name="battery" :size="18" /></span></div>
    <div v-if="video" class="selfcam"><Icon name="user" :size="26" /></div>
    <div class="who">
      <span v-if="video" class="ava" :class="{ ring: !ended }"><Icon name="user" :size="34" /></span>
      <b class="num">{{ num || name }}</b>
      <small class="sub">{{ video ? 'Video' : num ? `${name} · di động` : 'di động' }} · {{ clock }}</small>
    </div>
    <div class="caption">
      <span class="lbl"><i class="live" />{{ label || 'Phụ đề trực tiếp' }}
        <button class="replay" type="button" aria-label="Nghe lại" @click="talk"><Icon name="volume" :size="18" /></button>
      </span>
      <p><span v-for="(w, i) in words" :key="i" :class="{ on: i < shown }">{{ w + ' ' }}</span></p>
    </div>
    <div class="keys" aria-hidden="true">
      <span v-for="([ic, t], k) in compact ? KEYS.slice(0, 3) : KEYS" :key="k" class="key"><span class="kb"><Icon :name="ic" :size="compact ? 22 : 26" /></span>{{ t }}</span>
      <span v-if="compact" class="key"><span class="hang"><Icon name="hangup" :size="26" /></span>kết thúc</span>
    </div>
    <span v-if="!compact" class="hang" aria-hidden="true"><Icon name="hangup" :size="30" /></span>
  </div>
</template>

<style scoped>
/* Bố cục màn hình đang gọi của iPhone: tên trên cùng, phụ đề giữa, lưới nút tròn mờ, nút đỏ dưới cùng. */
.device { position: relative; border: 10px solid #15191c; border-radius: 42px; color: #fff; padding: 0 18px 20px; display: flex; flex-direction: column; align-items: center; gap: 14px; overflow: hidden;
  background: radial-gradient(90% 60% at 20% 10%, #3e5a66, transparent 70%), radial-gradient(80% 70% at 90% 90%, #2a3b47, transparent 70%), #18242b;
  box-shadow: 0 0 0 2px #3a4248, 0 22px 40px -22px rgba(0, 0, 0, 0.6); animation: slideUp 420ms var(--ease) both; }
.device.video { background: linear-gradient(180deg, rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.1) 40%, rgba(0, 0, 0, 0.75)), radial-gradient(55% 40% at 50% 40%, #7c98a2, #22343a); }
@keyframes slideUp { from { opacity: 0; transform: translateY(18px) scale(0.98); } }
.status { align-self: stretch; display: flex; justify-content: space-between; align-items: center; padding: 8px 4px 0; font-size: calc(13px * var(--k)); font-weight: 700; }
.island { width: 84px; height: 22px; border-radius: 12px; background: #000; }
.sys { display: flex; gap: 4px; align-items: center; }
.who { display: flex; flex-direction: column; align-items: center; gap: 2px; margin-top: 10px; text-align: center; }
.num { font-family: -apple-system, 'Nunito', sans-serif; font-weight: 400; font-size: calc(30px * var(--k)); letter-spacing: 0.3px; line-height: 1.15; }
.sub { color: rgba(255, 255, 255, 0.7); font-size: calc(15px * var(--k)); font-weight: 500; }
.ava { width: 76px; height: 76px; border-radius: 50%; background: rgba(255, 255, 255, 0.16); display: grid; place-items: center; margin-bottom: 6px; color: #e6eef1; }
.ava.ring { animation: ring 1.6s var(--ease) infinite; }
@keyframes ring { 0% { box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.35); } 100% { box-shadow: 0 0 0 20px rgba(255, 255, 255, 0); } }
.video .who { padding: 0 58px; }
.selfcam { position: absolute; top: 40px; right: 12px; width: 48px; height: 68px; border-radius: 14px; background: linear-gradient(#56707a, #2d3f46); display: grid; place-items: end center; padding-bottom: 8px; color: rgba(255, 255, 255, 0.7); box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35); }
.caption { align-self: stretch; background: rgba(255, 255, 255, 0.14); backdrop-filter: blur(12px); border-radius: 18px; padding: 10px 14px 12px; }
.lbl { display: flex; align-items: center; gap: 6px; font-size: calc(12px * var(--k)); color: rgba(255, 255, 255, 0.75); font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
.live { width: 8px; height: 8px; border-radius: 50%; background: #34c759; animation: live 1.2s ease-in-out infinite; }
@keyframes live { 50% { opacity: 0.3; } }
.replay { margin-left: auto; border: 0; width: 34px; height: 34px; border-radius: 50%; background: rgba(255, 255, 255, 0.2); color: #fff; display: grid; place-items: center; cursor: pointer; transition: transform 120ms var(--ease); }
.replay:active { transform: scale(0.9); }
.caption p { margin: 6px 0 0; font-weight: 600; line-height: 1.45; font-size: calc(var(--fs) - 1px); }
.caption p span { opacity: 0.25; transition: opacity 220ms var(--ease); }
.caption p span.on { opacity: 1; }
.keys { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px 10px; width: 100%; margin-top: 4px; }
.key { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: calc(12px * var(--k)); color: #fff; }
.kb { width: 64px; height: 64px; border-radius: 50%; background: rgba(255, 255, 255, 0.16); display: grid; place-items: center; }
.hang { width: 66px; height: 66px; border-radius: 50%; background: #ff3b30; display: grid; place-items: center; margin-top: 4px; box-shadow: 0 6px 18px rgba(255, 59, 48, 0.45); }
.compact { gap: 10px; padding-bottom: 14px; }
.compact .num { font-size: calc(24px * var(--k)); }
.compact .keys { grid-template-columns: repeat(4, 1fr); }
.compact .kb, .compact .hang { width: 50px; height: 50px; margin: 0; }
.compact.video .ava { width: 56px; height: 56px; }
</style>
