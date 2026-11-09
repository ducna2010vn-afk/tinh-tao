<script setup lang="ts">
import type { Item } from '~/utils/course'
// Sắp xếp kiểu "ngân hàng từ" của Duolingo: chạm bước ở dưới để đưa lên, chạm lần nữa để bỏ ra.
const props = defineProps<{ item: Item; locked: boolean }>()
const emit = defineEmits<{ ready: [boolean] }>()
const { play } = useSound()

const pool = ref(props.item.steps!.map((_, i) => i).sort(() => Math.random() - 0.5))
const chosen = ref<number[]>([])
const result = ref<boolean | null>(null)

function take(i: number) {
  if (props.locked || chosen.value.includes(i)) return
  play('tap'); chosen.value.push(i)
  emit('ready', chosen.value.length === props.item.steps!.length)
}
function drop(i: number) {
  if (props.locked) return
  chosen.value = chosen.value.filter(x => x !== i)
  emit('ready', false)
}
function grade() {
  result.value = chosen.value.every((v, k) => v === (props.item.answer as number[])[k])
  return { correct: result.value, detail: { order: chosen.value } }
}
defineExpose({ grade })
</script>

<template>
  <div>
    <p class="prompt">{{ item.prompt }}</p>
    <ol class="answer" :class="{ ok: result === true, bad: result === false }">
      <TransitionGroup name="chip">
        <li v-for="(i, k) in chosen" :key="i">
          <button class="card pick" :class="{ ok: result !== null && i === (item.answer as number[])[k], bad: result !== null && i !== (item.answer as number[])[k] }" @click="drop(i)">
            <span class="step">{{ k + 1 }}</span>{{ item.steps![i] }}
          </button>
        </li>
      </TransitionGroup>
      <li v-if="!chosen.length" class="hint">Chạm các bước bên dưới theo đúng thứ tự</li>
    </ol>
    <div class="pool">
      <button v-for="i in pool" :key="i" class="card" :class="{ used: chosen.includes(i) }" :disabled="chosen.includes(i)" @click="take(i)">
        {{ item.steps![i] }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.prompt { margin: 0 0 14px; font-size: calc(var(--fs) + 2px); color: var(--heading); font-weight: 800; }
.answer { list-style: none; margin: 0 0 16px; padding: 10px; min-height: 120px; border: 2px dashed var(--border); border-radius: 16px; display: flex; flex-direction: column; gap: 8px; }
.hint { color: var(--faint); margin: auto; text-align: center; font-size: 15px; }
.step { flex: none; width: 26px; height: 26px; border-radius: 50%; background: var(--blue); color: #fff; display: grid; place-items: center; font-size: 14px; }
.pick { padding: 10px 12px; }
.pool { display: flex; flex-direction: column; gap: 8px; }
.pool .card { padding: 10px 14px; font-size: calc(var(--fs) - 1px); }
.card.used { visibility: hidden; }
.chip-enter-active, .chip-leave-active { transition: transform 200ms var(--ease), opacity 200ms; }
.chip-enter-from, .chip-leave-to { opacity: 0; transform: translateY(16px) scale(0.96); }
</style>
