<script setup lang="ts">
// Lên level: máy quay bay lên qua mây tới đảo cao hơn, khiên danh hiệu cắm xuống bệ đá, số lật, băng tên bung, Ớt đáp xuống
import { ITEM_NAME, MILESTONES, levelInfo, titleOf, type Result } from '~/utils/reward'
const props = defineProps<{ result: Result }>()
const emit = defineEmits<{ done: [] }>()
const { play } = useSound()
const { state } = useStore()
const mile = computed(() => MILESTONES.filter(m => props.result.from < m && props.result.to >= m).at(-1))
const newTitle = computed(() => titleOf(props.result.to) !== titleOf(props.result.from))
const info = computed(() => levelInfo(state.value.xp))
const nexts = computed(() => (mile.value ? [1] : [1, 2]).map(k => props.result.to + k).filter(l => l <= MILESTONES.at(-1)!))
const hero = ref<HTMLElement | null>(null)
const tier = computed(() => tierOf(props.result.to))
const digits = (n: number) => String(n).split('')
const LAND = 1080
let t: ReturnType<typeof setTimeout> | undefined
onMounted(() => { t = setTimeout(() => { play('combo'); if (hero.value) burst(hero.value, GIAY, { n: 22, r: 0.6, spread: 5.4, size: 38 }) }, LAND) })
onBeforeUnmount(() => clearTimeout(t))
</script>

<template>
  <RewardStage tone="rang" :label="`Lên level ${result.to}, ${titleOf(result.to)}`">
    <template #hero="{ s }">
      <div v-for="(l, i) in nexts" :key="l" class="next" :class="`n${i}`"><img src="/art/be/1.webp" alt=""><b>{{ l }}</b></div>
      <img class="top" src="/art/thuong/dinh.webp" alt="">
      <div class="crest">
        <img :src="`/art/thuong/huy-${tier}.webp`" alt="">
        <span class="so old"><img v-for="(d, i) in digits(result.from)" :key="i" :src="`/art/so/${d}.webp`" alt=""></span>
        <span class="so new"><img v-for="(d, i) in digits(result.to)" :key="i" :src="`/art/so/${d}.webp`" alt=""></span>
        <span ref="hero" class="band" :style="{ backgroundImage: `url(/art/thuong/bang-${tier}.webp)` }">{{ titleOf(result.to) }}</span>
      </div>
      <Vet class="me" mood="cheer" :size="s * 0.33" no-shadow no-tap />
    </template>
    <h1>Lên level {{ result.to }}!</h1>
    <p v-if="newTitle" class="rank"><em>Mới</em>Danh hiệu {{ titleOf(result.to) }}</p>
    <div v-if="!info.max" class="xp">
      <span class="track"><i :style="{ width: Math.max(4, (info.cur / info.need) * 100) + '%' }" /></span>
      <small>Còn {{ info.toNext }} KN lên level {{ info.level + 1 }}</small>
    </div>
    <div v-if="mile" class="gifts">
      <b>Quà mốc level {{ mile }}</b>
      <ul><li v-for="(it, i) in result.items" :key="i" :style="{ '--i': i }"><BoostIcon :kind="it" :size="68" />{{ ITEM_NAME[it] }}</li></ul>
    </div>
    <template #act><button class="btn gold" @click="emit('done')">Tiếp tục</button></template>
  </RewardStage>
</template>

<style scoped>
.top { position: absolute; left: -2%; width: 104%; bottom: -17%; animation: arrive 1100ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes arrive { from { transform: translateY(-120vh); } }
.crest { position: absolute; left: 15%; top: -5%; width: 70%; aspect-ratio: 1; transform-origin: 50% 92%; animation: plant 760ms cubic-bezier(0.3, 1.25, 0.4, 1) 520ms both; }
.crest > img { display: block; width: 100%; }
@keyframes plant { 0% { transform: translateY(-130%) rotate(-9deg); } 58% { transform: none; } 70% { transform: scale(1.06, 0.93); } 100% { transform: none; } }
.so { position: absolute; left: 0; right: 0; top: 40.5%; height: 31%; display: flex; justify-content: center; }
.so img { height: 100%; margin: 0 -4.2%; }
.old { animation: out 300ms cubic-bezier(0.5, 0, 0.8, 0.4) 1180ms both; }
.new { animation: flip 460ms cubic-bezier(0.2, 1.5, 0.4, 1) 1400ms both; }
@keyframes out { to { transform: translateY(-16%) scaleY(0); opacity: 0; } }
@keyframes flip { from { transform: translateY(16%) scale(1.5, 0); opacity: 0; } 30% { opacity: 1; } }
.band { position: absolute; left: 4%; right: 4%; bottom: -3%; aspect-ratio: 900 / 270; display: grid; place-items: center; padding-bottom: 2.4%; background: center / 100% 100% no-repeat; font-weight: 900; font-size: min(calc(var(--S) * 0.064 * (0.7 + 0.3 * var(--k))), calc(var(--S) * 0.074)); letter-spacing: -0.01em; animation: unroll 520ms cubic-bezier(0.2, 1.35, 0.4, 1) 1060ms both; }
@keyframes unroll { from { transform: scaleX(0.1); opacity: 0; } 25% { opacity: 1; } }
.me { position: absolute !important; right: 7%; bottom: 3%; animation: land 700ms cubic-bezier(0.3, 1.3, 0.5, 1) 900ms both; }
@keyframes land { from { transform: translate(90%, -120%) rotate(24deg); opacity: 0; } 40% { opacity: 1; } }
.next { position: absolute; display: grid; justify-items: center; animation: arrive 1500ms cubic-bezier(0.16, 1, 0.3, 1) both, bob 5s ease-in-out 1600ms infinite alternate; }
.next img { width: 100%; }
.next b { position: absolute; top: -8%; padding: 2px 12px; border-radius: 12px; background: #fff; color: #143a9c; font-size: calc(17px * var(--k)); font-weight: 900; }
.n0 { right: 9%; top: -7%; width: 21%; } .n1 { right: 40%; top: -15%; width: 13%; animation-delay: 80ms, 1700ms; } .n1 b { font-size: calc(15px * var(--k)); top: -34%; }
@media (min-width: 900px) and (min-height: 560px), (min-width: 640px) and (orientation: landscape) and (max-height: 559px) { .me { right: 4%; bottom: 5%; } .n0 { right: -2%; top: 2%; } .n1 { right: 27%; top: -3%; } }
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
@media (prefers-reduced-motion: reduce) { .old { display: none; } .new, .top, .crest, .band, .me, .next, .xp, .gifts, .gifts li, .track i { animation: none; } }
@media (min-width: 640px) and (orientation: landscape) and (max-height: 559px) { .xp small, .gifts > b { display: none; } .gifts li { padding-block: 6px; } .gifts :deep(img) { height: 40px; } }
</style>
