<script setup lang="ts">
import type { Item } from '~/utils/course'
const props = defineProps<{ item: Item; locked: boolean }>()
const emit = defineEmits<{ ready: [boolean] }>()

const pool = ref(props.item.steps!.map((_, i) => i).sort(() => Math.random() - 0.5))
const chosen = ref<number[]>([])
const result = ref<boolean | null>(null)

function take(i: number) {
  if (props.locked || chosen.value.includes(i)) return
  chosen.value.push(i)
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
defineExpose({ grade, response: () => ({ order: chosen.value }) })
</script>

<template>
  <div class="qa">
  <div class="qa-side">
    <h2 class="prompt">{{ item.prompt }}</h2>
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
    <TransitionGroup tag="div" name="chip" class="pool stagger">
      <button v-for="(i, n) in pool.filter(x => !chosen.includes(x))" :key="i" class="card" :style="{ '--i': n }" @click="take(i)">
        {{ item.steps![i] }}
      </button>
    </TransitionGroup>
  </div>
  </div>
</template>

<style scoped>
.prompt { margin: 0 0 14px; font-size: calc(24px * var(--k)); line-height: 1.4; animation: rise 320ms var(--ease) both; }
.answer { list-style: none; margin: 0 0 16px; padding: 14px; min-height: 130px; border: 2.5px dashed var(--edge); border-radius: 26px; background: color-mix(in srgb, var(--card) 45%, transparent); display: flex; flex-direction: column; gap: 10px; }
.hint { color: var(--muted); margin: auto; text-align: center; font-size: calc(17px * var(--k)); }
.step { flex: none; width: 36px; height: 36px; border-radius: 12px; background: var(--brand); color: #fff; display: grid; place-items: center; font-weight: 900; font-size: calc(18px * var(--k)); animation: pop 320ms var(--spring); }
.pick { padding: 10px 12px; }
.pool { position: relative; display: flex; flex-direction: column; gap: 10px; }
.pool .card { padding: 10px 14px; font-size: calc(var(--fs) - 1px); }
.chip-enter-active, .chip-leave-active { transition: transform 200ms var(--ease), opacity 200ms; }
.chip-move { transition: transform 240ms var(--ease); }
.pool .chip-leave-active { position: absolute; width: 100%; pointer-events: none; }
.chip-enter-from, .chip-leave-to { opacity: 0; transform: translateY(16px) scale(0.96); }
</style>
