<script setup lang="ts">
import type { Item } from '~/utils/course'
// Cuộc gọi nóng: kẻ gọi nói từng lượt, có đồng hồ đếm ngược và thanh áp lực tăng dần.
// Lựa chọn trung tính (good: null) dẫn sang lượt sau. Bước của ải trùm có thể là tin nhắn (via: 'msg').
// judge: máy chủ chấm từng lựa chọn (câu gửi xuống chưa có đáp án); trả về lựa chọn đầy đủ (good, fb, to…).
const props = defineProps<{ item: Item; locked: boolean; paused?: boolean; judge?: (step: number, i: number) => Promise<any> }>()
const emit = defineEmits<{ answer: [{ correct: boolean; detail: any; fb?: string; fatal?: boolean; loss?: number }] }>()
const { state } = useStore()

const step = ref(0)
const note = ref('')
const path: number[] = []
// Nhãn các lựa chọn đã bấm theo thứ tự (lựa chọn bị xáo nên chỉ số trong path không so được giữa các lượt chơi).
const route: string[] = []
// Tin Zalo đã qua trong tình huống rẽ nhánh: hiện lại phía trên tin mới, kèm câu người chơi đã gửi (choice.say).
const before = ref<{ me?: boolean; text: string }[]>([])
const cur = computed(() => props.item.steps![step.value])
const picked = ref<number | null>(null)
const ended = ref(false)

// Mỗi lượt 25 giây (Thong thả: gấp đôi). Dừng khi đang hỏi người thân hoặc đã trả lời.
const LIMIT = state.value.profile?.slow ? 50 : 25
const left = ref(LIMIT)
const tick = setInterval(() => {
  if (props.paused || props.locked || ended.value || picked.value !== null) return
  left.value = Math.max(0, left.value - 0.1)
  if (left.value <= 0) {
    ended.value = true
    emit('answer', { correct: false, detail: { path, route, step: step.value, timeout: true }, fb: 'Hết giờ! Bị giục gấp thì cứ cúp máy, không ai bắt bạn phải trả lời ngay.' })
  }
}, 100)
onBeforeUnmount(() => clearInterval(tick))
// Áp lực: tăng theo thời gian trôi và theo từng lượt kẻ gian nói.
const pressure = computed(() => Math.min(100, (1 - left.value / LIMIT) * 70 + step.value * 30))

async function choose(i: number) {
  if (props.locked || ended.value || picked.value !== null) return
  picked.value = i
  if (props.judge) {
    try { Object.assign(cur.value.choices[i], await props.judge(step.value, i)) } catch { picked.value = null; return } // mất mạng: chọn lại
  }
  const c = cur.value.choices[i]
  path.push(i); route.push(c.t)
  if (c.good === null) {
    const sent = cur.value.via === 'msg' ? [{ text: cur.value.say }, ...(c.say ? [{ me: true, text: c.say }] : [])] : []
    note.value = c.fb
    setTimeout(() => {
      before.value.push(...sent) // đẩy vào lúc đổi bước, không thì tin hiện tại bị lặp trong lúc chờ
      step.value = c.to ?? Math.min(step.value + 1, props.item.steps!.length - 1)
      picked.value = null
      left.value = LIMIT
    }, 1100)
    return
  }
  ended.value = true
  emit('answer', { correct: c.good, detail: { path, route, step: step.value, leftSec: Math.round(left.value) }, fb: c.fb, fatal: !!c.fatal, loss: c.loss })
}
</script>

<template>
  <div class="call qa">
    <div class="qa-scene">
      <PhoneScene v-if="cur.via === 'msg'" :item="{ channel: cur.channel, sender: cur.sender, message: cur.say } as any" :before="before" />
      <CallScreen
        v-else :name="cur.sender ?? item.caller?.name" :num="item.caller?.num" :say="cur.say" :video="cur.via === 'video'" :ended="ended"
        :label="item.steps!.length > 1 && item.kind !== 'branch' ? `Người gọi · lượt ${step + 1}/${item.steps!.length}` : undefined"
      />
    </div>
    <div class="qa-side">
    <p v-if="item.intro" class="intro qa-lead"><span v-if="item.avatar" class="face"><img :src="item.avatar" alt=""></span>{{ item.intro }}</p>
    <div class="timer" :class="{ hot: pressure > 66 }">
      <span class="plabel">{{ pressure > 66 ? 'Áp lực cao' : pressure > 33 ? 'Áp lực tăng' : 'Áp lực' }}</span>
      <span class="ptrack"><span class="pfill" :style="{ width: pressure + '%' }" /></span>
      <b>{{ Math.ceil(left) }} s</b>
    </div>
    <Transition name="cap"><p v-if="note" :key="note" class="note">{{ note }}</p></Transition>
    <h2 class="ask">{{ cur.via === 'msg' ? 'Bạn sẽ làm gì?' : 'Bạn sẽ nói gì?' }}</h2>
    <div :key="step" class="opts stagger">
      <button
        v-for="(c, i) in cur.choices" :key="i" class="card" :style="{ '--i': i }"
        :class="{ ok: ended && picked === i && c.good, bad: ended && picked === i && c.good === false, on: !ended && picked === i, shake: ended && picked === i && c.good === false }"
        @click="choose(i)"
      >
        <span class="letter">{{ 'ABCD'[i] }}</span><span>{{ c.t }}</span>
      </button>
    </div>
    </div>
  </div>
</template>

<style scoped>
.timer { display: flex; align-items: center; gap: 10px; margin-top: 14px; font-size: calc(14px * var(--k)); color: var(--muted); }
.plabel { font-weight: 900; padding: 3px 10px; border-radius: 999px; background: var(--surface); transition: background-color 300ms, color 300ms; white-space: nowrap; }
.ptrack { position: relative; flex: 1; height: 12px; border-radius: 6px; background: var(--locked); overflow: hidden; }
.pfill { position: absolute; inset: 0 auto 0 0; border-radius: 6px; background: linear-gradient(90deg, var(--gold), var(--red)); transition: width 200ms linear; }
.timer b { min-width: 42px; text-align: right; color: var(--heading); font-variant-numeric: tabular-nums; }
.hot .plabel { background: var(--red-soft); color: var(--red-ink); animation: throb 0.7s ease-in-out infinite; }
.hot b { color: var(--red-ink); }
@keyframes throb { 50% { transform: scale(1.06); } }
.note { margin: 10px 0 0; padding: 10px 12px; border-radius: 14px; background: var(--brand-soft); color: color-mix(in oklab, var(--brand) 55%, var(--heading)); font-size: calc(15px * var(--k)); }
.intro { display: flex; align-items: center; gap: 10px; margin: 0 0 10px; font-weight: 800; color: var(--heading); font-size: calc(15px * var(--k)); line-height: 1.35; }
.face { flex: none; width: 40px; height: 40px; border-radius: 50%; overflow: hidden; background: color-mix(in oklab, var(--brand) 30%, #fff); }
.face img { width: 100%; height: 100%; object-fit: cover; }
.ask { margin: 14px 0 10px; font-size: calc(var(--fs) + 2px); }
.opts { display: flex; flex-direction: column; gap: 10px; }
.letter { flex: none; width: 30px; height: 30px; border: 2px solid var(--border); border-radius: 10px; display: grid; place-items: center; font-size: calc(14px * var(--k)); color: var(--faint); font-weight: 900; }
.card.on .letter, .card.ok .letter, .card.bad .letter { border-color: currentColor; color: inherit; }
/* Điện thoại: bỏ khoảng thừa, lựa chọn xếp 2 cột để khung máy còn đủ cao */
@media (max-width: 899px) {
  .timer, .ask { margin: 0; }
  .intro { margin: 0; }
  .note { margin: 0; }
  .ask { font-size: var(--fs); }
  .opts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .opts .card { padding: 10px; gap: 8px; font-size: calc(15px * var(--k)); line-height: 1.3; align-items: flex-start; }
  .opts .letter { width: 24px; height: 24px; border-radius: 8px; font-size: calc(12px * var(--k)); }
}
.cap-enter-active, .cap-leave-active { transition: opacity 220ms, transform 260ms var(--ease); }
.cap-enter-from { opacity: 0; transform: translateY(10px); }
.cap-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
