<script setup lang="ts">
useHead({ htmlAttrs: { class: 'lock' } })
definePageMeta({ key: route => route.fullPath })
import GameGate from '~/components/games/GameGate.vue'
import GameNotify from '~/components/games/GameNotify.vue'
const GAMES = [
  { id: 'gac-cong', comp: GameGate, title: 'Gác cổng giỏi lắm!', tip: 'Đọc tên miền từ PHẢI sang TRÁI, bỏ qua phần sau dấu “/”.' },
  { id: 'mini-thongbao', comp: GameNotify, title: 'Lướt thông báo cừ lắm!', tip: 'Thông báo kèm link, đòi tiền hay giục gấp là dấu hiệu lừa. Thông báo thật không bắt bạn bấm link.' },
]
const route = useRoute()
const router = useRouter()
const { log } = useStore()
const { play } = useSound()
const nut = route.query.nut as string | undefined
const chapter = Number(nut?.split('-')[0]) || 1
const second = Number(nut?.split('-')[1]) > 4
const game = GAMES[(chapter - 1 + (second ? 1 : 0)) % GAMES.length]!

const result = ref<null | { right: number; total: number; hearts: number }>(null)
const stars = computed(() => { const r = result.value; if (!r || r.hearts <= 0) return 0; const p = r.right / r.total; return p >= 1 ? 3 : p >= 0.8 ? 2 : p >= 0.6 ? 1 : 0 })
const runner = useRun()
const saveErr = ref('')
const saving = ref(false)
const started = ref(false)
const run = nut ? runner.start('ruong', nut).then(x => { started.value = true; return x }, (e: Error) => { saveErr.value = e.message; return null }) : Promise.resolve(null)
async function save() {
  const x = await run
  if (!x) return
  saving.value = true; saveErr.value = ''
  await runner.end(x.id, stars.value >= 2).catch((e: Error) => { saveErr.value = e.message })
  saving.value = false
}
const chest = ref<HTMLElement | null>(null)
const opened = ref(false)
// đủ sao thì sau khi sao rơi xong, rương rung rồi bật nắp
watch(result, r => { if (r && stars.value >= 2) setTimeout(() => { if (gone) return; opened.value = true; play('combo'); if (chest.value) burst(chest.value, ['coin', 'giay/sao', 'giay/long-vang', 'coin', 'giay/xoan-do'], { n: 20, r: 0.85, spread: 2.6, size: 36 }) }, 1750) })
let gone = false
onBeforeUnmount(() => { gone = true })
function finish(r: { right: number; total: number; hearts: number }) {
  if (gone) return
  result.value = r
  log({ type: 'session', mode: game.id, lesson: nut, outcome: stars.value >= 2 ? 'win' : 'lose', n: r.total, right: r.right, score: stars.value, hearts: r.hearts })
  save()
  play(stars.value >= 2 ? 'done' : 'lose')
}
</script>

<template>
  <div class="mini">
    <header class="bar">
      <NuxtLink to="/" class="x" aria-label="Thoát"><Icon name="close" :size="26" /></NuxtLink>
      <span class="label"><Icon name="chest" :size="20" /> Rương giải lao</span>
    </header>

    <Transition name="end" mode="out-in">
      <RewardStage v-if="result" :tone="stars >= 2 ? 'kho' : 'mua'" :label="stars >= 2 ? game.title : 'Chưa đạt, thử lại nhé'">
        <template #hero="{ s }">
          <div class="stars"><img v-for="s in 3" :key="s" :class="{ on: s <= stars }" :src="`/art/thuong/sao-${s <= stars ? 'day' : 'rong'}.webp`" alt="" :style="{ '--i': s }"></div>
          <img class="isle" :src="`/art/be/${stars >= 2 ? 1 : '1-dem'}.webp`" alt="">
          <div ref="chest" class="chest" :class="{ open: opened }"><img :src="`/art/thuong/ruong-${opened ? 'mo' : 'dong'}.webp`" alt=""></div>
          <Vet class="me" :mood="stars >= 2 ? 'cheer' : 'sad'" :size="s * 0.31" no-shadow no-tap />
        </template>
        <h1>{{ stars >= 2 ? game.title : 'Chưa đạt, thử lại nhé' }}</h1>
        <p>Đúng {{ result.right }}/{{ result.total }}.{{ stars >= 2 ? '' : ' Cần từ 2 sao để mở rương.' }}</p>
        <p class="tip">Mẹo: {{ game.tip }}</p>
        <div v-if="saveErr" class="save-err" role="alert"><Icon name="warn" :size="18" /><span>{{ saveErr }}</span><button v-if="started" type="button" :disabled="saving" @click="save">Lưu lại</button></div>
        <template #act>
          <button v-if="stars < 2" class="btn gold" @click="router.replace({ query: { ...route.query, lan: String(Date.now()) } })">Chơi lại</button>
          <NuxtLink to="/" class="btn" :class="stars < 2 ? 'ghost' : 'gold'">Về lộ trình</NuxtLink>
        </template>
      </RewardStage>
      <main v-else class="body"><component :is="game.comp" @finish="finish" /></main>
    </Transition>
  </div>
</template>

<style scoped>
.mini { --e: var(--ease); height: 100dvh; overflow-y: auto; overscroll-behavior: contain; max-width: 640px; margin: 0 auto; display: flex; flex-direction: column; }
.bar { display: flex; align-items: center; gap: 14px; padding: max(12px, env(safe-area-inset-top)) 16px 4px; }
.x { color: var(--faint); display: grid; place-items: center; min-width: 44px; min-height: 44px; }
.label { display: inline-flex; align-items: center; gap: 6px; color: var(--gold-ink); font-weight: 900; font-size: calc(15px * var(--k)); }
.body { flex: 1; display: flex; flex-direction: column; padding: 8px 16px var(--pad-b); }
.stars { position: absolute; left: 10%; right: 10%; top: -3%; display: flex; justify-content: center; }
.stars img { width: 30%; animation: star 620ms cubic-bezier(0.2, 1.4, 0.4, 1) calc(620ms + var(--i) * 190ms) both; }
.stars img:nth-child(1) { rotate: -12deg; translate: 6% 22%; } .stars img:nth-child(2) { width: 35%; } .stars img:nth-child(3) { rotate: 12deg; translate: -6% 22%; }
@keyframes star { from { opacity: 0; transform: translateY(-140%) scale(1.9) rotate(-80deg); } 40% { opacity: 1; } }
.isle { position: absolute; left: 0; width: 100%; bottom: -9%; animation: arrive 900ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes arrive { from { transform: translateY(70%); opacity: 0; } }
.chest { position: absolute; left: 9%; bottom: 21%; width: 58%; animation: drop 640ms cubic-bezier(0.3, 1.2, 0.4, 1) 260ms both; }
.chest img { display: block; width: 100%; transform-origin: 50% 93%; }
.chest:not(.open) img { animation: shake 460ms ease-in-out 1280ms; }
.chest.open img { animation: lid 520ms cubic-bezier(0.2, 1.6, 0.4, 1); }
@keyframes drop { from { transform: translateY(-160%); } }
@keyframes shake { 20% { rotate: -4deg; } 40% { rotate: 4deg; } 60% { rotate: -4deg; } 80% { rotate: 3deg; } }
@keyframes lid { from { transform: scale(1.1, 0.8); } }
.me { position: absolute !important; right: 5%; bottom: 20%; animation: hop 560ms cubic-bezier(0.2, 1.3, 0.4, 1) 520ms both; }
@keyframes hop { from { transform: translate(80%, -60%); opacity: 0; } }
.tip { padding: 12px 16px; border-radius: 18px; background: rgba(0, 0, 0, 0.24); }
.end-enter-active, .end-leave-active { transition: opacity 260ms var(--e); }
.end-enter-from, .end-leave-to { opacity: 0; }
.save-err { display: flex; align-items: center; gap: 8px; margin: 4px 0 0; padding: 10px 14px; border-radius: 14px; background: color-mix(in srgb, var(--red) 12%, var(--card)); color: var(--red-ink); text-align: left; font-size: calc(17px * var(--k)); font-weight: 700; }
.save-err span { flex: 1; }
.save-err button { flex: none; min-height: 36px; padding: 0 14px; border: 2px solid currentColor; border-radius: 12px; background: none; color: inherit; font-weight: 900; cursor: pointer; }
@media (prefers-reduced-motion: reduce) { .stars img, .isle, .chest, .chest img, .me { animation: none !important; } }
</style>
