<script setup lang="ts">
useHead({ htmlAttrs: { class: 'lock' } })
definePageMeta({ key: route => route.fullPath })
import GameGate from '~/components/games/GameGate.vue'
import GameNotify from '~/components/games/GameNotify.vue'
const GAMES = [
  { id: 'gac-cong', comp: GameGate, name: 'Gác cổng tên miền', how: 'Xe chủ nhà thật thì mở cổng, xe giả thì chặn.', title: 'Gác cổng giỏi lắm!', tip: 'Đọc tên miền từ PHẢI sang TRÁI, bỏ qua phần sau dấu “/”.' },
  { id: 'mini-thongbao', comp: GameNotify, name: 'Lướt thông báo', how: 'Chạm vào tin LỪA ĐẢO để chặn. Để tin thật trôi qua.', title: 'Lướt thông báo cừ lắm!', tip: 'Thông báo kèm link, đòi tiền hay giục gấp là dấu hiệu lừa. Thông báo thật không bắt bạn bấm link.' },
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
const playing = ref(!!route.query.lan) // chơi lại thì vào thẳng trò
const run = nut ? runner.start('ruong', nut).then(x => { started.value = true; return x }, (e: Error) => { saveErr.value = e.message; return null }) : Promise.resolve(null)
async function save() {
  const x = await run
  if (!x) return
  saving.value = true; saveErr.value = ''
  await runner.end(x.id, stars.value >= 2).catch((e: Error) => { saveErr.value = e.message })
  saving.value = false
}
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
      <NuxtLink to="/" class="x" aria-label="Thoát"><Icon name="close" :size="28" /></NuxtLink>
      <span class="label"><Art name="chest" :size="34" /> Rương giải lao</span>
    </header>

    <Transition name="end" mode="out-in">
      <RewardStage v-if="result" :tone="stars >= 2 ? 'kho' : 'mua'" :label="stars >= 2 ? game.title : 'Chưa đạt, thử lại nhé'">
        <template #hero="{ s }">
          <div class="stars"><img v-for="s in 3" :key="s" :class="{ on: s <= stars }" :src="`/art/thuong/sao-${s <= stars ? 'day' : 'rong'}.webp`" alt="" :style="{ '--i': s }"></div>
          <img class="isle" :src="`/art/be/${stars >= 2 ? 1 : '1-dem'}.webp`" alt="">
          <Chest class="chest" :win="stars >= 2" :delay="1750" />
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
      <RewardStage v-else-if="!playing" class="intro" tone="rang" :label="game.name">
        <template #hero="{ s }">
          <img class="isle" src="/art/be/1.webp" alt="">
          <template v-if="game.id === 'gac-cong'">
            <div class="booth"><img src="/art/cong/tram.webp" alt=""><Vet class="guard" mood="wave" :size="s * 0.25" no-shadow no-tap /><img src="/art/cong/tram-truoc.webp" alt=""></div>
            <div class="car"><img src="/art/cong/xe-van-2.webp" alt=""><img class="wheel" style="left: 26.2%" src="/art/cong/banh.webp" alt=""><img class="wheel" style="left: 76.2%" src="/art/cong/banh.webp" alt=""></div>
          </template>
          <template v-else>
            <div class="handset"><span v-for="(ok, i) in [true, false, true]" :key="i" :class="{ ok }" :style="{ '--i': i }"><Icon :name="ok ? 'check' : 'warn'" :size="s * 0.07" /><i /></span></div>
            <Vet class="me" mood="lookLeft" :size="s * 0.36" no-shadow no-tap />
          </template>
        </template>
        <h1>{{ game.name }}</h1>
        <p>{{ game.how }}</p>
        <p class="tip">Mẹo: {{ game.tip }}</p>
        <template #act>
          <button class="btn gold" data-start @click="playing = true">Bắt đầu</button>
          <NuxtLink to="/" class="btn ghost">Để sau</NuxtLink>
        </template>
      </RewardStage>
      <main v-else class="body"><component :is="game.comp" @finish="finish" /></main>
    </Transition>
  </div>
</template>

<style scoped>
.mini { --e: var(--ease); height: 100dvh; overflow-y: auto; overscroll-behavior: contain; max-width: 1080px; margin: 0 auto; display: flex; flex-direction: column; }
.bar { display: flex; align-items: center; gap: 14px; padding: max(12px, env(safe-area-inset-top)) 16px 4px; }
.x { color: var(--text); display: grid; place-items: center; min-width: 48px; min-height: 48px; }
.label { display: inline-flex; align-items: center; gap: 8px; color: var(--heading); font-weight: 900; font-size: calc(18px * var(--k)); }
.body { flex: 1; display: flex; flex-direction: column; padding: 8px 16px max(14px, env(safe-area-inset-bottom)); }
.stars { position: absolute; left: 10%; right: 10%; top: -3%; display: flex; justify-content: center; }
.stars img { width: 30%; animation: star 620ms cubic-bezier(0.2, 1.4, 0.4, 1) calc(620ms + var(--i) * 190ms) both; }
.stars img:nth-child(1) { rotate: -12deg; translate: 6% 22%; } .stars img:nth-child(2) { width: 35%; } .stars img:nth-child(3) { rotate: 12deg; translate: -6% 22%; }
@keyframes star { from { opacity: 0; transform: translateY(-140%) scale(1.9) rotate(-80deg); } 40% { opacity: 1; } }
.isle { position: absolute; left: 0; width: 100%; bottom: -9%; animation: arrive 900ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes arrive { from { transform: translateY(70%); opacity: 0; } }
.chest { left: 9%; bottom: 21%; width: 58%; }
.me { position: absolute !important; right: 5%; bottom: 20%; animation: hop 560ms cubic-bezier(0.2, 1.3, 0.4, 1) 520ms both; }
@keyframes hop { from { transform: translate(80%, -60%); opacity: 0; } }
.tip { padding: 12px 16px; border-radius: 18px; background: rgba(0, 0, 0, 0.24); }
/* màn đầu: vào nhanh hơn màn thưởng, người chơi đang chờ để bắt đầu */
.intro { --act: 420ms; } .intro :deep(h1) { animation-delay: 220ms; } .intro :deep(p) { animation-delay: 320ms; }
@media (max-height: 600px) { .intro .tip { display: none; } .intro :deep(.act) { grid-template-columns: 1fr 1fr; } .intro .btn { padding-inline: 8px; } }
.booth { position: absolute; right: 6%; bottom: 20%; width: 44%; aspect-ratio: 3 / 4; animation: hop 560ms cubic-bezier(0.2, 1.3, 0.4, 1) 260ms both; } .booth > img { position: absolute; inset: 0; width: 100%; height: 100%; }
.guard { position: absolute !important; left: 23%; bottom: 26%; }
.car { position: absolute; left: 7%; bottom: 13%; width: 50%; animation: drive 900ms cubic-bezier(0.16, 1, 0.3, 1) 420ms both; } .car > img:first-child { display: block; width: 100%; }
@keyframes drive { from { transform: translateX(-160%); } }
.wheel { position: absolute; top: 76%; width: 16.6%; margin: -8.3% 0 0 -8.3%; animation: roll 900ms cubic-bezier(0.16, 1, 0.3, 1) 420ms both; }
@keyframes roll { from { rotate: -900deg; } }
.handset { position: absolute; left: 14%; bottom: 17%; width: 42%; aspect-ratio: 10 / 17; padding: 5% 3.4%; display: flex; flex-direction: column; justify-content: center; gap: 7%; border-radius: 12% / 7%; background: #2f86ff; border: calc(var(--S) * 0.018) solid #24324f; box-shadow: calc(var(--S) * 0.018) calc(var(--S) * 0.012) 0 #131d33; rotate: -4deg; animation: hop 560ms cubic-bezier(0.2, 1.3, 0.4, 1) 260ms both; }
.handset span { display: flex; align-items: center; gap: 8%; padding: 7%; border-radius: calc(var(--S) * 0.03); background: #fff; color: #e93f3f; animation: ting 420ms cubic-bezier(0.2, 1.4, 0.4, 1) calc(700ms + var(--i) * 160ms) both; } .handset .ok { color: #2f9f22; }
.handset span:not(.ok) { width: 118%; margin-left: -9%; background: #ffe3e0; }
.handset i { flex: 1; height: calc(var(--S) * 0.022); border-radius: 99px; background: currentColor; opacity: 0.35; }
@keyframes ting { from { transform: translateY(-40%) scale(0.8); opacity: 0; } }
.end-enter-active, .end-leave-active { transition: opacity 260ms var(--e); }
.end-enter-from, .end-leave-to { opacity: 0; }
.save-err { display: flex; align-items: center; gap: 8px; margin: 4px 0 0; padding: 10px 14px; border-radius: 14px; background: color-mix(in srgb, var(--red) 12%, var(--card)); color: var(--red-ink); text-align: left; font-size: calc(17px * var(--k)); font-weight: 700; }
.save-err span { flex: 1; }
.save-err button { flex: none; min-height: 48px; padding: 0 14px; border: 2px solid currentColor; border-radius: 12px; background: none; color: inherit; font-weight: 900; cursor: pointer; }
@media (prefers-reduced-motion: reduce) { .stars img, .isle, .me, .booth, .car, .wheel, .handset, .handset span { animation: none !important; } }
</style>
