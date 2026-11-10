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
const KEYS = [['mic', 'Ghi âm'], ['pause', 'Giữ máy'], ['volume', 'Loa'], ['mic', 'Tắt tiếng']]
</script>

<template>
  <div class="device" :class="{ video, compact }">
    <div class="status"><span>{{ time }}</span><span class="island" /><span class="sys"><Icon name="signal" :size="13" /><Icon name="battery" :size="18" /></span></div>
    <small class="kind">{{ video ? 'Cuộc gọi video' : 'Cuộc gọi thoại' }} · {{ clock }}</small>
    <div class="avatar" :class="{ ring: !ended }"><Icon name="user" :size="video ? 64 : 30" /></div>
    <b class="num">{{ num || name }}</b>
    <small v-if="num" class="sub">{{ name }} · Việt Nam</small>
    <div v-if="!compact" class="keys" aria-hidden="true">
      <span v-for="([ic, t], k) in KEYS" :key="k" class="key"><span class="kb"><Icon :name="ic" :size="18" /></span>{{ t }}</span>
      <span class="hang"><Icon name="hangup" :size="26" /></span>
    </div>
    <div class="caption">
      <span class="lbl">{{ label || 'Người gọi nói' }}
        <button class="replay" type="button" aria-label="Nghe lại" @click="talk"><Icon name="volume" :size="18" /></button>
      </span>
      <p><span v-for="(w, i) in words" :key="i" :class="{ on: i < shown }">{{ w + ' ' }}</span></p>
    </div>
  </div>
</template>

<style scoped>
.device { position: relative; border: 10px solid #15191c; border-radius: 42px; background: radial-gradient(120% 80% at 50% 0%, #2b4f5c, #0b1a1e 70%); color: #fff; padding: 0 14px 16px; display: flex; flex-direction: column; align-items: center; gap: 2px; box-shadow: 0 0 0 2px #3a4248, 0 22px 40px -22px rgba(0, 0, 0, 0.6); animation: slideUp 420ms var(--ease) both; overflow: hidden; }
.compact.video .avatar { width: 84px; height: 84px; border-radius: 22px; }
.device.video { background: linear-gradient(180deg, rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.75)), radial-gradient(70% 50% at 50% 38%, #5d7f8a, #1b2b30); }
@keyframes slideUp { from { opacity: 0; transform: translateY(18px) scale(0.98); } }
.status { align-self: stretch; display: flex; justify-content: space-between; align-items: center; padding: 8px 4px 6px; font-size: calc(13px * var(--k)); font-weight: 800; }
.island { width: 84px; height: 22px; border-radius: 12px; background: #000; }
.sys { display: flex; gap: 4px; align-items: center; }
.kind, .sub { color: #a6c4c9; font-size: calc(13px * var(--k)); }
.avatar { width: 58px; height: 58px; border-radius: 50%; background: #2c5964; display: grid; place-items: center; margin: 8px 0 2px; color: #cfe5e8; }
.compact .num { font-size: calc(18px * var(--k)); margin-bottom: 10px; }
.compact .avatar { width: 48px; height: 48px; }
.video .avatar { width: 120px; height: 120px; border-radius: 30px; background: rgba(255, 255, 255, 0.12); backdrop-filter: blur(2px); }
.avatar.ring { animation: ring 1.5s var(--ease) infinite; }
@keyframes ring { 0% { box-shadow: 0 0 0 0 rgba(143, 211, 219, 0.55); } 100% { box-shadow: 0 0 0 22px rgba(143, 211, 219, 0); } }
.num { font-size: calc(21px * var(--k)); letter-spacing: 0.5px; font-weight: 900; text-align: center; }
.keys { display: grid; grid-template-columns: repeat(4, 1fr) auto; align-items: center; gap: 6px; width: 100%; margin: 10px 0; }
.key { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: calc(11px * var(--k)); color: #a6c4c9; }
.kb { width: 38px; height: 38px; border-radius: 50%; background: rgba(255, 255, 255, 0.1); display: grid; place-items: center; color: #e6f4f2; }
.hang { width: 46px; height: 46px; border-radius: 50%; background: #e53935; display: grid; place-items: center; box-shadow: 0 3px 0 #9f1d1a; }
.caption { align-self: stretch; background: rgba(255, 255, 255, 0.96); color: #0b2a33; border-radius: 18px 18px 18px 6px; padding: 10px 14px; }
.lbl { display: flex; align-items: center; justify-content: space-between; font-size: calc(12px * var(--k)); color: #4d6466; font-weight: 800; }
.replay { border: 0; width: 34px; height: 34px; border-radius: 10px; background: #e3f1f4; color: #0e5f75; display: grid; place-items: center; cursor: pointer; transition: transform 120ms var(--ease); }
.replay:active { transform: scale(0.92); }
.caption p { margin: 4px 0 0; font-weight: 700; line-height: 1.45; font-size: calc(var(--fs) - 1px); }
.caption p span { opacity: 0.22; transition: opacity 220ms var(--ease); }
.caption p span.on { opacity: 1; }
</style>
