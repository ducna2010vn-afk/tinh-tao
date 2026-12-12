<script setup lang="ts">
useHead({ htmlAttrs: { class: 'lock' } }) // khung hình đứng yên khi chơi (main.css html.lock)
// Chơi lại đổi ?lan: trang khoá theo fullPath nên dựng lại trò mới (lượt rương mới) mà không tải lại cả trang
definePageMeta({ key: route => route.fullPath })
import GameGate from '~/components/games/GameGate.vue'
import GameNotify from '~/components/games/GameNotify.vue'
// Rương giải lao: mỗi chương một mini game (luân phiên), cùng một màn kết thúc. ?nut=<chương>-2 là rương trên lộ trình.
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
// hai rương trong một chương (lộ trình 12 nút: nút 3 và 8) chơi hai trò khác nhau
const second = Number(nut?.split('-')[1]) > 4
const game = GAMES[(chapter - 1 + (second ? 1 : 0)) % GAMES.length]!

const result = ref<null | { right: number; total: number; hearts: number }>(null)
const stars = computed(() => { const r = result.value; if (!r || r.hearts <= 0) return 0; const p = r.right / r.total; return p >= 1 ? 3 : p >= 0.8 ? 2 : p >= 0.6 ? 1 : 0 })
// Rương trên lộ trình: thắng (từ 2 sao) thì mở bài kế; KN chỉ ở lần mở đầu tiên (máy chủ tính với tài khoản).
const runner = useRun()
// Lỗi lưu (mất mạng…) phải hiện ra: không thì người chơi thấy "đã mở" mà bài kế vẫn khoá.
const saveErr = ref('')
const saving = ref(false)
const started = ref(false) // không bắt đầu được lượt thì nút Lưu lại vô nghĩa, chỉ còn Chơi lại
const run = nut ? runner.start('ruong', nut).then(x => { started.value = true; return x }, (e: Error) => { saveErr.value = e.message; return null }) : Promise.resolve(null)
async function save() {
  const x = await run
  if (!x) return // không bắt đầu được lượt: chỉ chơi lại được
  saving.value = true; saveErr.value = ''
  await runner.end(x.id, stars.value >= 2).catch((e: Error) => { saveErr.value = e.message })
  saving.value = false
}
// Mini game kết thúc qua setTimeout: người chơi đã rời trang thì không được nộp kết quả (máy chủ sẽ chốt lượt, trao sao khi không ai xem).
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
      <div v-if="result" class="end">
        <div class="stage"><Vet :mood="stars >= 2 ? 'happy' : 'sad'" :size="130" /></div>
        <div class="stars"><Icon v-for="s in 3" :key="s" name="star" :size="46" :class="{ on: s <= stars }" /></div>
        <h1>{{ stars >= 2 ? game.title : 'Chưa đạt, thử lại nhé' }}</h1>
        <p>Đúng {{ result.right }}/{{ result.total }}.{{ stars >= 2 ? '' : ' Cần từ 2 sao để mở rương.' }}</p>
        <p v-if="saveErr" class="save-err" role="alert"><Icon name="warn" :size="18" /><span>{{ saveErr }}</span><button v-if="started" type="button" :disabled="saving" @click="save">Lưu lại</button></p>
        <p class="tip">Mẹo: {{ game.tip }}</p>
        <div class="acts">
          <button v-if="stars < 2" class="btn shine" @click="router.replace({ query: { ...route.query, lan: String(Date.now()) } })">Chơi lại</button>
          <NuxtLink to="/" class="btn" :class="{ ghost: stars < 2 }">Về lộ trình</NuxtLink>
        </div>
      </div>
      <main v-else class="body"><component :is="game.comp" @finish="finish" /></main>
    </Transition>
  </div>
</template>

<style scoped>
.mini { --e: var(--ease); height: 100dvh; overflow-y: auto; overscroll-behavior: contain; max-width: 640px; margin: 0 auto; display: flex; flex-direction: column; }
.bar { display: flex; align-items: center; gap: 14px; padding: max(12px, env(safe-area-inset-top)) 16px 4px; }
.x { color: var(--faint); display: grid; }
.label { display: inline-flex; align-items: center; gap: 6px; color: var(--gold-ink); font-weight: 900; font-size: calc(15px * var(--k)); }
.body { flex: 1; display: flex; flex-direction: column; padding: 8px 16px var(--pad-b); }
.end { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px 16px; text-align: center; }
.stage { animation: rise 600ms var(--e) 100ms both; }
.end h1 { animation: rise 420ms var(--e) 700ms both; }
.end p { margin: 0; color: var(--muted); animation: rise 420ms var(--e) 820ms both; }
.tip { padding: 10px 12px; border-radius: 14px; background: var(--surface); color: var(--text) !important; }
.acts { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 420px; animation: rise 380ms var(--e) 1000ms both; }
.stars { display: flex; gap: 6px; color: var(--locked); }
.stars .on { color: var(--gold); animation: star 520ms cubic-bezier(0.34, 1.4, 0.64, 1) both; }
.stars .on:nth-child(1) { animation-delay: 380ms; } .stars .on:nth-child(2) { animation-delay: 520ms; } .stars .on:nth-child(3) { animation-delay: 660ms; }
@keyframes star { from { opacity: 0; transform: scale(0.6) rotate(-30deg); } }
@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
.end-enter-active, .end-leave-active { transition: opacity 260ms var(--e); }
.end-enter-from, .end-leave-to { opacity: 0; }
.save-err { display: flex; align-items: center; gap: 8px; margin: 4px 0 0; padding: 10px 14px; border-radius: 14px; background: color-mix(in srgb, var(--red) 12%, var(--card)); color: var(--red-ink); text-align: left; }
.save-err span { flex: 1; }
.save-err button { flex: none; min-height: 36px; padding: 0 14px; border: 2px solid currentColor; border-radius: 12px; background: none; color: inherit; font-weight: 900; cursor: pointer; }
</style>
