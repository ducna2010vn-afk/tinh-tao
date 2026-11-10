<script setup lang="ts">
import type { Item } from '~/utils/course'
// Cuộc gọi nóng: màn hình gọi điện thật, kẻ gọi nói từng lượt; lựa chọn trung tính (good: null) dẫn sang lượt sau.
const props = defineProps<{ item: Item; locked: boolean }>()
const emit = defineEmits<{ answer: [{ correct: boolean; detail: any; fb?: string; fatal?: boolean; loss?: number }] }>()
const { play } = useSound()

const step = ref(0)
const note = ref('')
const path: number[] = []
const cur = computed(() => props.item.steps![step.value])
const picked = ref<number | null>(null)
const ended = ref(false)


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
    }, 1100)
    return
  }
  ended.value = true
  emit('answer', { correct: c.good, detail: { path, step: step.value }, fb: c.fb, fatal: !!c.fatal, loss: c.loss })
}
</script>

<template>
  <div class="call">
    <CallScreen :name="item.caller?.name" :num="item.caller?.num" :say="cur.say" :label="`Người gọi · lượt ${step + 1}/${item.steps!.length}`" :ended="ended" />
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
.note { margin: 10px 0 0; padding: 10px 12px; border-radius: 14px; background: var(--brand-soft); color: var(--brand); font-size: calc(15px * var(--k)); }
.ask { margin: 14px 0 10px; font-size: calc(var(--fs) + 2px); }
.opts { display: flex; flex-direction: column; gap: 10px; }
.letter { flex: none; width: 30px; height: 30px; border: 2px solid var(--border); border-radius: 10px; display: grid; place-items: center; font-size: calc(14px * var(--k)); color: var(--faint); font-weight: 900; }
.card.on .letter, .card.ok .letter, .card.bad .letter { border-color: currentColor; color: inherit; }
.cap-enter-active, .cap-leave-active { transition: opacity 220ms, transform 260ms var(--ease); }
.cap-enter-from { opacity: 0; transform: translateY(10px); }
.cap-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
