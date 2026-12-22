<script setup lang="ts">
import type { Item } from '~/utils/course'
const props = defineProps<{ item: Item; locked: boolean; paused?: boolean; judge?: (step: number, i: number) => Promise<any> }>()
const emit = defineEmits<{ answer: [{ correct: boolean; detail: any; fb?: string; fatal?: boolean; loss?: number }] }>()
const { state } = useStore()

const step = ref(0)
const note = ref('')
const path: number[] = []
const route: string[] = []
const before = ref<{ me?: boolean; text: string }[]>([])
const cur = computed(() => props.item.steps![step.value])
const roomy = useMedia('(min-width: 900px) and (min-height: 600px)')
const picked = ref<number | null>(null)
const ended = ref(false)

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
const pressure = computed(() => Math.min(100, (1 - left.value / LIMIT) * 70 + step.value * 30))

async function choose(i: number) {
  if (props.locked || ended.value || picked.value !== null) return
  picked.value = i
  if (props.judge) {
    try { Object.assign(cur.value.choices[i], await props.judge(step.value, i)) } catch { picked.value = null; return }
  }
  const c = cur.value.choices[i]
  path.push(i); route.push(c.t)
  if (c.good === null) {
    const sent = cur.value.via === 'msg' ? [{ text: cur.value.say }, ...(c.say ? [{ me: true, text: c.say }] : [])] : []
    note.value = c.fb
    setTimeout(() => {
      before.value.push(...sent)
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
        :label="item.steps!.length > 1 && item.kind !== 'branch' ? `Người gọi, lượt ${step + 1}/${item.steps!.length}` : undefined"
      />
    </div>
    <div class="qa-side">
    <p v-if="item.intro && !roomy" class="intro qa-lead"><span v-if="item.avatar" class="face"><img :src="item.avatar" alt=""></span>{{ item.intro }}</p>
    <AskVet v-if="roomy" :title="cur.via === 'msg' ? 'Bạn sẽ làm gì?' : 'Bạn sẽ nói gì?'" :ctx="item.intro" :mood="ended && picked !== null ? (cur.choices[picked]?.good ? 'happy' : 'sad') : pressure > 66 ? 'determined' : 'think'" />
    <div class="timer" :class="{ hot: pressure > 66 }">
      <span class="plabel">{{ pressure > 66 ? 'Áp lực cao' : pressure > 33 ? 'Áp lực tăng' : 'Áp lực' }}</span>
      <span class="ptrack"><span class="pfill" :style="{ width: pressure + '%' }" /></span>
      <b>{{ Math.ceil(left) }} s</b>
    </div>
    <Transition name="cap"><p v-if="note" :key="note" class="note">{{ note }}</p></Transition>
    <AskVet v-if="!roomy" :title="cur.via === 'msg' ? 'Bạn sẽ làm gì?' : 'Bạn sẽ nói gì?'" />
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
.timer { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; font-size: calc(17px * var(--k)); color: var(--muted); }
.plabel { font-weight: 900; padding: 5px 14px; border-radius: 999px; background: var(--card); box-shadow: var(--float); transition: background-color 300ms, color 300ms; white-space: nowrap; }
.ptrack { position: relative; flex: 1; height: 20px; border-radius: 10px; background: color-mix(in srgb, var(--card) 72%, var(--edge)); box-shadow: inset 0 3px 5px var(--sh); overflow: hidden; }
.pfill { position: absolute; inset: 3px auto 3px 3px; max-width: calc(100% - 6px); border-radius: 7px; background: linear-gradient(180deg, rgba(255, 255, 255, 0.35), rgba(255, 255, 255, 0) 55%) var(--gold); transition: width 200ms linear, background-color 400ms; }
.hot .pfill { background-color: var(--red); }
.timer b { min-width: 42px; text-align: right; color: var(--heading); font-variant-numeric: tabular-nums; }
.hot .plabel { background: var(--red-soft); color: var(--red-ink); animation: throb 0.7s ease-in-out infinite; }
.hot b { color: var(--red-ink); }
@keyframes throb { 50% { transform: scale(1.06); } }
.note { margin: 0 0 14px; padding: 12px 16px; border-radius: 18px; background: var(--brand-soft); color: var(--brand-ink); font-weight: 700; font-size: calc(17px * var(--k)); }
.intro { display: flex; align-items: center; gap: 10px; margin: 0 0 10px; font-weight: 800; color: var(--heading); font-size: calc(16px * var(--k)); line-height: 1.35; }
.face { flex: none; width: 40px; height: 40px; border-radius: 50%; overflow: hidden; background: color-mix(in oklab, var(--brand) 30%, #fff); }
.face img { width: 100%; height: 100%; object-fit: cover; }
.opts { display: flex; flex-direction: column; gap: 12px; }
.letter { flex: none; width: 42px; height: 42px; border-radius: 14px; background: var(--surface); display: grid; place-items: center; font-size: calc(18px * var(--k)); color: var(--muted); font-weight: 900; }
.card.on .letter { background: var(--brand); color: #fff; }
.card.ok .letter { background: var(--green); color: #fff; }
.card.bad .letter { background: var(--red); color: #fff; }
@media (max-width: 899px) {
  .qa-scene { min-height: min(32dvh, 320px); } /* câu có giờ: bốn lựa chọn phải nằm trọn trong màn */
  .timer, .intro, .note { margin: 0; }
  .opts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .opts .card { padding: 10px; gap: 8px; font-size: calc(16px * var(--k)); line-height: 1.3; align-items: flex-start; }
  .opts .letter { width: 28px; height: 28px; border-radius: 9px; font-size: calc(15px * var(--k)); }
}
.cap-enter-active, .cap-leave-active { transition: opacity 220ms, transform 260ms var(--ease); }
.cap-enter-from { opacity: 0; transform: translateY(10px); }
.cap-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
