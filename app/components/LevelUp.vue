<script setup lang="ts">
// Màn lên level: số level nảy lên trong khiên, danh hiệu; qua mốc 10/20/… thì kèm huy hiệu mốc và quà.
import { ITEM_NAME, MILESTONES, titleOf, type Result } from '~/utils/reward'
const props = defineProps<{ result: Result }>()
const emit = defineEmits<{ done: [] }>()
const { play } = useSound()
const mile = computed(() => MILESTONES.filter(m => props.result.from < m && props.result.to >= m).at(-1))
const newTitle = computed(() => titleOf(props.result.to) !== titleOf(props.result.from))
onMounted(() => setTimeout(() => play('combo'), 300))
</script>

<template>
  <div class="lvup" role="dialog" :aria-label="`Lên level ${result.to}`">
    <div class="rays" aria-hidden="true" />
    <div class="center">
      <div class="shield"><Icon name="badge" :size="150" class="bg" /><b>{{ result.to }}</b></div>
      <h1>Lên level {{ result.to }}!</h1>
      <p v-if="newTitle">Danh hiệu mới: <b>{{ titleOf(result.to) }}</b></p>
      <p v-else>{{ titleOf(result.to) }}</p>
      <template v-if="mile">
        <p class="mile"><Icon name="crown" :size="18" /> Mốc level {{ mile }}: thêm huy hiệu và quà</p>
        <ul class="gifts">
          <li v-for="(it, i) in result.items" :key="i" :style="{ '--i': i }"><BoostIcon :kind="it" :size="30" />{{ ITEM_NAME[it] }}</li>
        </ul>
      </template>
    </div>
    <button class="btn gold" @click="emit('done')">Tiếp tục</button>
  </div>
</template>

<style scoped>
.lvup { --e: cubic-bezier(0.22, 1, 0.36, 1); position: fixed; inset: 0; z-index: 35; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: max(40px, env(safe-area-inset-top)) 18px max(24px, env(safe-area-inset-bottom)); overflow: hidden; color: #fff; text-align: center;
  background: radial-gradient(120% 80% at 50% 30%, color-mix(in srgb, var(--brand) 88%, #fff), color-mix(in srgb, var(--brand) 55%, #000) 70%); animation: fade 420ms var(--e) both; }
@keyframes fade { from { opacity: 0; } }
.rays { position: absolute; left: 50%; top: 32%; width: 160vmax; height: 160vmax; translate: -50% -50%; background: repeating-conic-gradient(from 0deg, rgba(255, 255, 255, 0.09) 0deg 9deg, transparent 9deg 22.5deg); mask: radial-gradient(closest-side, #000 20%, transparent 70%); animation: spin 26s linear infinite; }
@keyframes spin { to { rotate: 360deg; } }
.center { position: relative; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; max-width: 380px; }
.shield { position: relative; display: grid; place-items: center; animation: pop 700ms cubic-bezier(0.34, 1.5, 0.64, 1) 150ms both; }
.shield .bg { color: #ffc83d; filter: drop-shadow(0 8px 0 #c47a06); }
.shield b { position: absolute; font-size: 58px; font-weight: 900; color: #6b3500; padding-bottom: 8px; }
@keyframes pop { from { scale: 0.3; opacity: 0; } }
h1 { margin: 6px 0 0; font-size: calc(30px * var(--k)); }
p { margin: 0; font-weight: 700; font-size: calc(16px * var(--k)); opacity: 0.95; }
p b { color: #ffd65c; }
.mile { display: inline-flex; align-items: center; gap: 6px; margin-top: 10px; color: #ffd65c; }
.gifts { list-style: none; margin: 6px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.gifts li { display: inline-flex; align-items: center; gap: 6px; padding: 8px 12px; border-radius: 14px; background: rgba(255, 255, 255, 0.16); font-weight: 900; animation: pop 500ms cubic-bezier(0.34, 1.5, 0.64, 1) calc(600ms + var(--i) * 140ms) both; }
.btn { position: relative; width: 100%; max-width: 380px; }
</style>
