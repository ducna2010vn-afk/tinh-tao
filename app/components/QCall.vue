<script setup lang="ts">
import type { Item } from '~/utils/course'
// Cuộc gọi nóng: kẻ gọi nói từng lượt; lựa chọn trung tính (good: null) dẫn sang lượt sau.
const props = defineProps<{ item: Item; locked: boolean }>()
const emit = defineEmits<{ answer: [{ correct: boolean; detail: any; fb?: string; fatal?: boolean; loss?: number }] }>()
const { play, speak } = useSound()

const step = ref(0)
const note = ref('')
const path: number[] = []
const cur = computed(() => props.item.steps![step.value])
const picked = ref<number | null>(null)
const ended = ref(false)

onMounted(() => { play('ring'); speak(cur.value.say) })

function choose(i: number) {
  if (props.locked || ended.value) return
  const c = cur.value.choices[i]
  path.push(i)
  picked.value = i
  if (c.good === null) {
    // Trung tính: ghi chú ngắn rồi chuyển lượt.
    note.value = c.fb
    play('tap')
    setTimeout(() => {
      step.value = c.to ?? Math.min(step.value + 1, props.item.steps!.length - 1)
      picked.value = null
      speak(cur.value.say)
    }, 900)
    return
  }
  ended.value = true
  emit('answer', { correct: c.good, detail: { path, step: step.value }, fb: c.fb, fatal: !!c.fatal, loss: c.loss })
}
</script>

<template>
  <div class="call">
    <div class="screen">
      <small>Cuộc gọi đến · lượt {{ step + 1 }}/{{ item.steps!.length }}</small>
      <div class="avatar" :class="{ ring: !ended }">👤</div>
      <b class="num">{{ item.caller?.num }}</b>
      <small>{{ item.caller?.name }}</small>
    </div>
    <Transition name="say" mode="out-in">
      <div :key="step" class="say">
        <span class="lbl">Người gọi nói</span>
        <p>"{{ cur.say }}"</p>
      </div>
    </Transition>
    <p v-if="note" class="note pop">{{ note }}</p>
    <p class="prompt">Bạn sẽ nói gì?</p>
    <div class="opts">
      <button
        v-for="(c, i) in cur.choices" :key="`${step}-${i}`" class="card"
        :class="{ ok: ended && picked === i && c.good, bad: ended && picked === i && c.good === false, on: !ended && picked === i }"
        @click="choose(i)"
      >
        <span class="num2">{{ 'ABC'[i] }}</span><span>{{ c.t }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.screen { background: #1f2c33; color: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.screen small { color: #a6b8c0; font-size: 13px; }
.avatar { width: 64px; height: 64px; border-radius: 50%; background: #37464f; display: grid; place-items: center; font-size: 30px; margin: 6px 0; }
.avatar.ring { animation: ring 1.4s var(--ease) infinite; }
.num { font-size: 22px; letter-spacing: 1px; }
@keyframes ring { 0% { box-shadow: 0 0 0 0 rgba(88, 204, 2, 0.6); } 100% { box-shadow: 0 0 0 18px rgba(88, 204, 2, 0); } }
.say { margin: 14px 0 0; padding: 12px 14px; border: 2px solid var(--border); border-radius: 18px 18px 18px 4px; background: var(--surface); }
.say p { margin: 4px 0 0; font-weight: 700; color: var(--heading); }
.lbl { font-size: 13px; color: var(--muted); }
.note { margin: 10px 0 0; padding: 10px 12px; border-radius: 12px; background: var(--blue-soft); color: var(--blue-lip); font-size: 15px; }
.prompt { margin: 16px 0 10px; font-size: calc(var(--fs) + 1px); color: var(--heading); font-weight: 800; }
.opts { display: flex; flex-direction: column; gap: 10px; }
.num2 { flex: none; width: 28px; height: 28px; border: 2px solid var(--border); border-radius: 8px; display: grid; place-items: center; font-size: 14px; color: var(--faint); }
.say-enter-active, .say-leave-active { transition: opacity 200ms, transform 200ms var(--ease); }
.say-enter-from { opacity: 0; transform: translateY(10px); }
.say-leave-to { opacity: 0; }
</style>
