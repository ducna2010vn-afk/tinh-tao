<script setup lang="ts">
// Lên level: máy quay bay lên qua mây tới đảo cao hơn, số mới mọc sau đảo, Ớt đáp xuống trước số
import { ITEM_NAME, MILESTONES, levelInfo, titleOf, type Result } from '~/utils/reward'
const props = defineProps<{ result: Result }>()
const emit = defineEmits<{ done: [] }>()
const { play } = useSound()
const { state } = useStore()
const wide = useMedia('(min-width: 900px) and (min-height: 560px)')
const mile = computed(() => MILESTONES.filter(m => props.result.from < m && props.result.to >= m).at(-1))
const newTitle = computed(() => titleOf(props.result.to) !== titleOf(props.result.from))
const info = computed(() => levelInfo(state.value.xp))
const nexts = computed(() => (mile.value ? [1] : [1, 2]).map(k => props.result.to + k).filter(l => l <= MILESTONES.at(-1)!))
const hero = ref<HTMLElement | null>(null)
const LAND = 1150
let t: ReturnType<typeof setTimeout> | undefined
onMounted(() => { t = setTimeout(() => { play('combo'); if (hero.value) burst(hero.value, ['sao', '#ffd35b', '#ffffff', '#ff7a59', '#7fd4ff'], { n: 22, r: 0.56, spread: 5.4, size: 34 }) }, LAND) })
onBeforeUnmount(() => clearTimeout(t))
</script>

<template>
  <RewardStage tone="rang" :tall="!!mile" :label="`Lên level ${result.to}, ${titleOf(result.to)}`">
    <template #back><b class="old" aria-hidden="true">{{ result.from }}</b></template>
    <template #hero>
      <div v-for="(l, i) in nexts" :key="l" class="next" :class="`n${i}`"><img src="/art/be/1.webp" alt=""><b>{{ l }}</b></div>
      <b class="num">{{ result.to }}</b>
      <div ref="hero" class="top"><img src="/art/be/1.webp" alt=""><Vet mood="cheer" :size="wide ? 330 : mile ? 156 : 196" no-shadow no-tap /></div>
    </template>
    <h1>Lên level {{ result.to }}!</h1>
    <p class="rank"><em v-if="newTitle">Mới</em>{{ titleOf(result.to) }}</p>
    <div v-if="!info.max" class="xp">
      <span class="track"><i :style="{ width: Math.max(4, (info.cur / info.need) * 100) + '%' }" /></span>
      <small>Còn {{ info.toNext }} KN lên level {{ info.level + 1 }}</small>
    </div>
    <div v-if="mile" class="gifts">
      <b>Quà mốc level {{ mile }}</b>
      <ul><li v-for="(it, i) in result.items" :key="i" :style="{ '--i': i }"><BoostIcon :kind="it" :size="52" />{{ ITEM_NAME[it] }}</li></ul>
    </div>
    <template #act><button class="btn gold" @click="emit('done')">Tiếp tục</button></template>
  </RewardStage>
</template>

<style scoped>
.num, .old { font-weight: 900; line-height: 0.8; letter-spacing: -0.06em; font-variant-numeric: tabular-nums; color: #ffcb2e;
  text-shadow: 0 0.012em #e39a00, 0 0.024em #e39a00, 0 0.036em #e39a00, 0 0.048em #c97f00, 0 0.06em #c97f00, 0 0.072em #c97f00, 0 0.084em #c97f00; }
.num { position: absolute; left: 0; right: 0; top: 7%; text-align: center; font-size: calc(var(--S) * 0.62); animation: grow 820ms cubic-bezier(0.2, 1.35, 0.4, 1) 620ms both; }
@keyframes grow { from { transform: translateY(58%) scale(0.72); opacity: 0; } 30% { opacity: 1; } }
/* số cũ rơi khỏi màn cùng mây */
.old { position: absolute; left: var(--hx, 50%); top: var(--hy, 36dvh); translate: -50% -50%; font-size: calc(var(--S) * 0.36); animation: fall 780ms cubic-bezier(0.55, 0, 0.8, 0.4) both; }
@keyframes fall { 0% { transform: none; opacity: 1; } 100% { transform: translateY(80vh) rotate(8deg); opacity: 1; } }
.top { position: absolute; left: 6%; right: 6%; bottom: 0; display: grid; justify-items: center; align-items: end; animation: arrive 1200ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.top > * { grid-area: 1 / 1; }
.top img { width: 100%; }
.top :deep(.vet) { position: relative; margin-bottom: 38%; animation: land 700ms cubic-bezier(0.3, 1.3, 0.5, 1) 560ms both; }
@keyframes arrive { from { transform: translateY(-120vh); } }
@keyframes land { from { transform: translate(-70%, -90%) rotate(-24deg); opacity: 0; } 40% { opacity: 1; } }
.next { position: absolute; display: grid; justify-items: center; animation: arrive 1500ms cubic-bezier(0.16, 1, 0.3, 1) both, bob 5s ease-in-out 1600ms infinite alternate; }
.next img { width: 100%; }
.next b { position: absolute; top: -8%; padding: 2px 12px; border-radius: 12px; background: #fff; color: #143a9c; font-size: calc(17px * var(--k)); font-weight: 900; }
.n0 { right: 9%; top: -7%; width: 21%; } .n1 { right: 40%; top: -15%; width: 13%; animation-delay: 80ms, 1700ms; } .n1 b { font-size: calc(15px * var(--k)); top: -34%; }
@media (min-width: 900px) and (min-height: 560px) { .n0 { right: -2%; top: 2%; } .n1 { right: 27%; top: -3%; } }
@keyframes bob { to { transform: translateY(-8px); } }

.rank { display: inline-flex; align-items: center; gap: 10px; font-size: calc(24px * var(--k)) !important; font-weight: 900 !important; color: #ffd866 !important; }
.rank em { font-style: normal; padding: 1px 12px 2px; border-radius: 10px; background: #ffd866; color: #3b2200; font-size: 0.72em; }
.xp { width: 100%; max-width: 380px; display: grid; gap: 8px; animation: rise 520ms cubic-bezier(0.16, 1, 0.3, 1) 1240ms both; }
.xp small { font-size: calc(17px * var(--k)); font-weight: 700; color: rgba(255, 255, 255, 0.88); }
.track { display: block; height: 16px; border-radius: 9px; background: rgba(0, 0, 0, 0.28); overflow: hidden; }
.track i { display: block; height: 100%; border-radius: 9px; background: #ffc21a; box-shadow: inset 0 4px 0 rgba(255, 255, 255, 0.4); animation: fill 900ms cubic-bezier(0.16, 1, 0.3, 1) 1500ms both; }
@keyframes fill { from { width: 0; } }
@keyframes rise { from { opacity: 0; transform: translateY(18px); } }
.gifts { display: grid; gap: 10px; margin-top: 6px; animation: rise 520ms cubic-bezier(0.16, 1, 0.3, 1) 1340ms both; }
.gifts > b { font-size: calc(18px * var(--k)); }
.gifts ul { list-style: none; margin: 0; padding: 0; display: flex; gap: 10px; justify-content: center; }
.gifts li { flex: 1; display: grid; justify-items: center; gap: 6px; padding: 12px 10px; min-width: 104px; border-radius: 20px; background: rgba(255, 255, 255, 0.13); font-size: calc(16px * var(--k)); font-weight: 800; line-height: 1.2; text-align: center; animation: drop 560ms cubic-bezier(0.2, 1.35, 0.4, 1) calc(1460ms + var(--i) * 110ms) both; }
@keyframes drop { from { opacity: 0; transform: translateY(-40px) scale(0.8); } }
@media (prefers-reduced-motion: reduce) { .old { display: none; } .num, .top, .top :deep(.vet), .next, .xp, .gifts, .gifts li, .track i { animation: none; } }
</style>
