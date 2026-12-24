<script setup lang="ts">
import type { Age } from '~/composables/useStore'
const { state } = useStore()
const { user, push } = useAccount()
const route = useRoute()
const AGES: { v: Age; t: string; d: string; who: string }[] = [
  { v: '<13', t: 'Dưới 12', d: 'Học sinh nhỏ', who: 'be' },
  { v: '13-17', t: '12 đến 17', d: 'Học sinh', who: 'teen' },
  { v: '18-59', t: '18 đến 54', d: 'Người lớn', who: 'nguoi-lon' },
  { v: '60+', t: 'Từ 55 tuổi', d: 'Chữ to hơn, đọc to, chơi thong thả', who: 'ba' },
]
const age = ref<Age | null>(route.query['dong-y'] && state.value.profile ? state.value.profile.age : null)
const night = useNight()
const roomy = useMedia('(min-width: 900px) and (min-height: 560px)')
const adult = computed(() => age.value === '18-59' || age.value === '60+')
const canConsent = computed(() => !!age.value && age.value !== '<13')

async function start(consent: boolean) {
  const old = age.value === '60+'
  state.value.profile = { age: age.value!, consent, slow: old, asked: !!user.value }
  if (old) Object.assign(state.value.settings, { size: 'lg', speak: true })
  if (user.value) await push()
  navigateTo('/')
}
</script>

<template>
  <div class="hello">
    <header>
      <b class="brand"><Vet mood="idle" :size="44" no-tap />CyberSafe</b>
      <div class="hero">
        <p class="bubble" role="status"><span :key="String(age)">{{ age ? (canConsent ? 'Một câu hỏi nữa thôi!' : 'Sẵn sàng chưa nào?') : 'Chào bạn! Mình là Ớt, chú vẹt của CyberSafe.' }}</span></p>
        <div class="isle"><img :src="`/art/be/1${night ? '-dem' : ''}.webp`" alt=""><Vet :mood="age ? 'happy' : 'wave'" :size="roomy ? 250 : 112" no-shadow /></div>
      </div>
    </header>

    <Transition name="step" mode="out-in">
      <section v-if="!age" key="a">
        <h1>Bạn bao nhiêu tuổi?</h1>
        <div class="list stagger">
          <button v-for="(a, i) in AGES" :key="a.v" class="card" :class="{ big: a.v === '60+' }" :style="{ '--i': i }" @click="age = a.v">
            <span class="face"><img :src="`/art/tuoi/${a.who}.webp`" alt="" width="64" height="64"></span>
            <span class="txt"><b>{{ a.t }}</b><small>{{ a.d }}</small></span>
            <Icon name="chev" :size="24" class="go" />
          </button>
        </div>
        <p class="foot">Không cần tài khoản. Không cần cài đặt.</p>
      </section>

      <section v-else-if="canConsent" key="b">
        <h1>Giúp đề tài nghiên cứu nhé?</h1>
        <ul class="facts panel-3d stagger">
          <li style="--i: 0"><Art name="dung" :size="30" />Chỉ ghi lại câu trả lời trong game và nhóm tuổi của bạn.</li>
          <li style="--i: 1"><Art name="dung" :size="30" />Không tên, không số điện thoại, không vị trí.</li>
          <li style="--i: 2"><Art name="dung" :size="30" />Dùng để nghiên cứu cách giúp mọi người nhận ra lừa đảo. Đổi ý lúc nào cũng được trong Hồ sơ.</li>
          <li v-if="user" style="--i: 3"><Art name="dung" :size="30" />Đồng ý thì làm một bài khảo sát ngắn trước khi chơi, hai tuần sau làm lại một lần.</li>
          <li v-if="!adult" style="--i: 4"><Art name="dung" :size="30" />Em chỉ bấm đồng ý khi bố mẹ đã ký giấy đồng ý cho em tham gia.</li>
        </ul>
        <button class="btn shine" @click="start(true)">Đồng ý và bắt đầu</button>
        <button class="btn ghost" @click="start(false)">Không, chỉ chơi thôi</button>
      </section>

      <section v-else key="c">
        <h1>Bắt đầu thôi!</h1>
        <p class="note panel-3d">Kết quả chơi của em chỉ lưu trên máy này, không gửi đi đâu cả. Gặp tin nhắn lạ ngoài đời, em nhớ hỏi bố mẹ hoặc thầy cô nhé.</p>
        <button class="btn shine" @click="start(false)">Vào chơi</button>
      </section>
    </Transition>
  </div>
</template>

<style scoped>
.hello { min-height: 100dvh; max-width: 640px; margin: 0 auto; display: flex; flex-direction: column; }
header { padding: max(12px, env(safe-area-inset-top)) 18px 0; }
.brand { display: inline-flex; align-items: center; gap: 8px; color: var(--brand-ink); font-size: calc(23px * var(--k)); font-weight: 900; }
.hero { display: flex; align-items: center; justify-content: center; gap: 18px; }
.bubble { position: relative; flex: 0 1 240px; margin: 0 0 18px; padding: 14px 18px; border-radius: 22px; background: var(--card); box-shadow: var(--float); color: var(--heading); font-weight: 800; font-size: calc(18px * var(--k)); line-height: 1.35; }
.bubble span { display: block; animation: say 300ms var(--ease) both; }
.bubble::after { content: ''; position: absolute; right: -11px; top: 50%; width: 14px; height: 24px; background: var(--card); clip-path: polygon(0 0, 100% 50%, 0 100%); translate: 0 -50%; }
@keyframes say { from { opacity: 0; transform: translateX(8px); } }
.isle { --v: 112px; position: relative; flex: none; width: calc(var(--v) * 1.36); height: calc(var(--v) * 1.42); animation: bob 6s ease-in-out infinite alternate; }
.isle img { position: absolute; left: 0; bottom: 0; width: 100%; }
.isle .vet { position: absolute; left: 50%; bottom: calc(var(--v) * 0.36); translate: -50% 0; }
@keyframes bob { from { transform: translateY(-3px); } to { transform: translateY(4px); } }
section { flex: 1; display: flex; flex-direction: column; gap: 12px; padding: 12px 18px var(--pad-b); }
h1 { font-size: calc(28px * var(--k)); margin-bottom: 4px; }
.list { display: flex; flex-direction: column; gap: 10px; }
.card { padding: 8px 16px 8px 10px; border-radius: 24px; --t: var(--c1); }
.card:nth-child(2) { --t: var(--c4); } .card:nth-child(3) { --t: var(--c3); }
.face { flex: none; width: 64px; height: 64px; border-radius: 18px; overflow: hidden; background: color-mix(in srgb, var(--t) 24%, var(--card)); }
.face img { display: block; width: 100%; height: 100%; }
.txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.card b { color: var(--heading); font-size: calc(21px * var(--k)); font-weight: 900; line-height: 1.25; }
.card small { color: var(--muted); font-size: calc(16px * var(--k)); font-weight: 600; line-height: 1.35; }
.go { flex: none; rotate: 180deg; color: var(--faint); }
.card.big { --line: var(--brand); --lip: var(--brand-lip); background: var(--brand); }
.card.big:hover { border-color: var(--brand); }
.card.big .face { background: #cfe3ff; }
.card.big :is(b, small, .go) { color: #fff; }
.foot { margin: auto 0 0; padding-top: 10px; text-align: center; color: var(--muted); font-weight: 600; font-size: calc(16px * var(--k)); }
.facts { list-style: none; margin: 0 0 auto; padding: 8px 18px; font-weight: 600; line-height: 1.45; }
.facts li { display: flex; gap: 12px; padding: 13px 0; }
.facts li + li { border-top: 2px solid var(--border); }
.facts .art { flex: none; }
section > .btn:first-of-type { margin-top: 10px; }
.note { margin: 0 0 auto; padding: 20px; font-weight: 600; font-size: calc(19px * var(--k)); }
.step-enter-active, .step-leave-active { transition: opacity 200ms, transform 260ms var(--ease); }
.step-enter-from { opacity: 0; transform: translateX(28px); }
.step-leave-to { opacity: 0; transform: translateX(-20px); }
@media (max-width: 359px) { .hero { gap: 14px; } .isle { --v: 92px; } .isle .vet { zoom: 0.82; } .face { width: 54px; height: 54px; } }
@media (min-width: 900px) and (min-height: 560px) {
  .hello { max-width: 1120px; display: grid; grid-template-columns: 1fr minmax(0, 520px); gap: 0 72px; align-items: center; padding: 0 28px; }
  header { align-self: stretch; display: flex; flex-direction: column; padding: 26px 0; }
  .hero { flex: 1; flex-direction: column; gap: 22px; }
  .bubble { flex: none; max-width: 380px; margin: 0; padding: 18px 24px; font-size: calc(22px * var(--k)); text-align: center; }
  .bubble::after { right: auto; left: 50%; top: auto; bottom: -13px; width: 26px; height: 14px; clip-path: polygon(0 0, 100% 0, 50% 100%); translate: -50% 0; }
  .isle { --v: 250px; }
  section { flex: none; padding: 40px 0; gap: 14px; }
  h1 { font-size: calc(36px * var(--k)); margin-bottom: 8px; }
  .list { gap: 14px; }
  .card { padding: 12px 22px 12px 14px; }
  .face { width: 76px; height: 76px; border-radius: 20px; }
  .card b { font-size: calc(24px * var(--k)); } .card small { font-size: calc(18px * var(--k)); }
  .facts, .note { margin-bottom: 8px; }
}
</style>
