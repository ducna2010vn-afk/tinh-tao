<script setup lang="ts">
import type { Item } from '~/utils/course'
// Cuộc gọi nóng: màn hình gọi điện thật, kẻ gọi nói từng lượt; lựa chọn trung tính (good: null) dẫn sang lượt sau.
const props = defineProps<{ item: Item; locked: boolean }>()
const emit = defineEmits<{ answer: [{ correct: boolean; detail: any; fb?: string; fatal?: boolean; loss?: number }] }>()
const { play, speak } = useSound()

const step = ref(0)
const note = ref('')
const path: number[] = []
const cur = computed(() => props.item.steps![step.value])
const picked = ref<number | null>(null)
const ended = ref(false)

// Đồng hồ cuộc gọi chạy thật cho giống.
const secs = ref(0)
const timer = setInterval(() => !ended.value && secs.value++, 1000)
onBeforeUnmount(() => clearInterval(timer))
const clock = computed(() => `${String(Math.floor(secs.value / 60)).padStart(2, '0')}:${String(secs.value % 60).padStart(2, '0')}`)

onMounted(() => { play('ring'); speak(cur.value.say) })

function choose(i: number) {
  if (props.locked || ended.value) return
  const c = cur.value.choices[i]
  path.push(i)
  picked.value = i
  if (c.good === null) {
    note.value = c.fb
    play('tap')
    setTimeout(() => {
      step.value = c.to ?? Math.min(step.value + 1, props.item.steps!.length - 1)
      picked.value = null
      speak(cur.value.say)
    }, 1100)
    return
  }
  ended.value = true
  emit('answer', { correct: c.good, detail: { path, step: step.value }, fb: c.fb, fatal: !!c.fatal, loss: c.loss })
}
const KEYS = [['mic', 'Ghi âm'], ['pause', 'Giữ máy'], ['volume', 'Loa'], ['mic', 'Tắt tiếng']]
</script>

<template>
  <div class="call">
    <div class="device">
      <div class="status"><span>{{ new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) }}</span><span class="sys"><Icon name="signal" :size="14" /><Icon name="battery" :size="18" /></span></div>
      <small class="kind">Cuộc gọi thoại · {{ clock }}</small>
      <div class="avatar" :class="{ ring: !ended }"><Icon name="user" :size="30" /></div>
      <b class="num">{{ item.caller?.num }}</b>
      <small class="sub">{{ item.caller?.name }} · Việt Nam</small>
      <div class="keys" aria-hidden="true">
        <span v-for="([ic, t], k) in KEYS" :key="k" class="key"><span class="kb"><Icon :name="ic" :size="18" /></span>{{ t }}</span>
        <span class="hang"><Icon name="hangup" :size="26" /></span>
      </div>
      <Transition name="cap" mode="out-in">
        <div :key="step" class="caption">
          <span class="lbl">Người gọi · lượt {{ step + 1 }}/{{ item.steps!.length }}</span>
          <p>“{{ cur.say }}”</p>
        </div>
      </Transition>
    </div>
    <Transition name="cap"><p v-if="note" :key="note" class="note">{{ note }}</p></Transition>
    <h2 class="ask">Bạn sẽ nói gì?</h2>
    <div :key="step" class="opts stagger">
      <button
        v-for="(c, i) in cur.choices" :key="i" class="card" :style="{ '--i': i }"
        :class="{ ok: ended && picked === i && c.good, bad: ended && picked === i && c.good === false, on: !ended && picked === i, shake: ended && picked === i && c.good === false }"
        @click="choose(i)"
      >
        <span class="letter">{{ 'ABC'[i] }}</span><span>{{ c.t }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.device { position: relative; border: 3px solid #0b3b40; border-radius: 28px; background: radial-gradient(120% 80% at 50% 0%, #1d4a55, #0b2226 70%); color: #fff; padding: 0 16px 16px; display: flex; flex-direction: column; align-items: center; gap: 2px; box-shadow: 0 6px 0 rgba(11, 59, 64, 0.25), 0 18px 36px -18px rgba(11, 59, 64, 0.6); animation: slideUp 420ms var(--ease) both; overflow: hidden; }
@keyframes slideUp { from { opacity: 0; transform: translateY(18px) scale(0.98); } }
.status { align-self: stretch; display: flex; justify-content: space-between; align-items: center; padding: 6px 2px 8px; font-size: calc(13px * var(--k)); font-weight: 800; }
.sys { display: flex; gap: 4px; align-items: center; }
.kind, .sub { color: #a6c4c9; font-size: calc(13px * var(--k)); }
.avatar { width: 56px; height: 56px; border-radius: 50%; background: #2c5964; display: grid; place-items: center; margin: 6px 0 2px; color: #cfe5e8; }
.avatar.ring { animation: ring 1.5s var(--ease) infinite; }
@keyframes ring { 0% { box-shadow: 0 0 0 0 rgba(143, 211, 219, 0.55); } 100% { box-shadow: 0 0 0 22px rgba(143, 211, 219, 0); } }
.num { font-size: calc(21px * var(--k)); letter-spacing: 1px; font-weight: 900; }
.keys { display: grid; grid-template-columns: repeat(4, 1fr) auto; align-items: center; gap: 6px; width: 100%; margin: 10px 0; }
.key { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: calc(11px * var(--k)); color: #a6c4c9; }
.kb { width: 38px; height: 38px; border-radius: 50%; background: rgba(255, 255, 255, 0.1); display: grid; place-items: center; color: #e6f4f2; }
.hang { width: 46px; height: 46px; border-radius: 50%; background: #e53935; display: grid; place-items: center; box-shadow: 0 3px 0 #9f1d1a; }
.caption { align-self: stretch; background: rgba(255, 255, 255, 0.96); color: #0b3b40; border-radius: 18px 18px 18px 6px; padding: 10px 14px; }
.caption p { margin: 2px 0 0; font-weight: 700; line-height: 1.4; font-size: calc(var(--fs) - 1px); }
.lbl { font-size: calc(12px * var(--k)); color: #4d6466; font-weight: 800; }
.note { margin: 10px 0 0; padding: 10px 12px; border-radius: 14px; background: var(--brand-soft); color: var(--brand); font-size: calc(15px * var(--k)); }
.ask { margin: 14px 0 10px; font-size: calc(var(--fs) + 2px); }
.opts { display: flex; flex-direction: column; gap: 10px; }
.letter { flex: none; width: 30px; height: 30px; border: 2px solid var(--border); border-radius: 10px; display: grid; place-items: center; font-size: calc(14px * var(--k)); color: var(--faint); font-weight: 900; }
.card.on .letter, .card.ok .letter, .card.bad .letter { border-color: currentColor; color: inherit; }
.cap-enter-active, .cap-leave-active { transition: opacity 220ms, transform 260ms var(--ease); }
.cap-enter-from { opacity: 0; transform: translateY(10px); }
.cap-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
