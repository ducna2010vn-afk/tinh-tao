<script setup lang="ts">
import type { Age } from '~/composables/useStore'
// Màn chào lần đầu: chọn nhóm tuổi (để lọc nội dung, bật chế độ Thong thả) và hỏi đồng ý nghiên cứu.
// Đăng nhập mà chưa làm Pre-test thì quay lại đây (?dong-y=1) hỏi lại đồng ý; đã biết tuổi nên vào thẳng bước hỏi.
const { state } = useStore()
const { user, push } = useAccount()
const route = useRoute()
const AGES: { v: Age; t: string; d: string }[] = [
  { v: '<13', t: 'Dưới 12', d: 'Học sinh nhỏ' },
  { v: '13-17', t: '12 đến 17', d: 'Học sinh' },
  { v: '18-59', t: '18 đến 54', d: 'Người lớn' },
  { v: '60+', t: 'Từ 55 tuổi', d: 'Chữ to hơn, đọc to, chơi thong thả' },
]
const age = ref<Age | null>(route.query['dong-y'] && state.value.profile ? state.value.profile.age : null)
// Mã nhóm tuổi giữ tên cũ (đã dùng trong dữ liệu kịch bản) nhưng khoảng tuổi theo đề cương: <12, 12–17, 18–54, ≥55.
// Đối tượng nghiên cứu từ 12 tuổi; nhóm 12–17 tham gia khi đã có giấy đồng ý của phụ huynh.
const adult = computed(() => age.value === '18-59' || age.value === '60+')
const canConsent = computed(() => !!age.value && age.value !== '<13')

async function start(consent: boolean) {
  const old = age.value === '60+'
  state.value.profile = { age: age.value!, consent, slow: old, asked: !!user.value }
  if (old) Object.assign(state.value.settings, { size: 'lg', speak: true })
  // Tài khoản: lưu ngay lên máy chủ để biết có phải làm Pre-test không trước khi vào trang chủ.
  if (user.value) await push()
  navigateTo('/')
}
</script>

<template>
  <div class="hello">
    <header>
      <b class="brand">CyberSafe</b>
      <VetSay :text="age ? (canConsent ? 'Một câu hỏi nữa thôi!' : 'Sẵn sàng chưa nào?') : 'Chào bạn! Mình là Ớt, chú vẹt của CyberSafe.'" :mood="age ? 'happy' : 'wave'" :size="96" />
    </header>

    <Transition name="step" mode="out-in">
      <section v-if="!age" key="a">
        <h1>Bạn bao nhiêu tuổi?</h1>
        <div class="list stagger">
          <button v-for="(a, i) in AGES" :key="a.v" class="card" :class="{ big: a.v === '60+' }" :style="{ '--i': i }" @click="age = a.v">
            <b>{{ a.t }}</b><small>{{ a.d }}</small>
          </button>
        </div>
        <p class="foot">Không cần tài khoản. Không cần cài đặt.</p>
      </section>

      <section v-else-if="canConsent" key="b">
        <h1>Giúp đề tài nghiên cứu nhé?</h1>
        <ul class="facts stagger">
          <li style="--i: 0"><Icon name="check" :size="20" />Chỉ ghi lại câu trả lời trong game và nhóm tuổi của bạn.</li>
          <li style="--i: 1"><Icon name="check" :size="20" />Không tên, không số điện thoại, không vị trí.</li>
          <li style="--i: 2"><Icon name="check" :size="20" />Dùng để nghiên cứu cách giúp mọi người nhận ra lừa đảo. Đổi ý lúc nào cũng được trong Hồ sơ.</li>
          <li v-if="user" style="--i: 3"><Icon name="check" :size="20" />Đồng ý thì làm một bài khảo sát ngắn trước khi chơi, hai tuần sau làm lại một lần.</li>
          <li v-if="!adult" style="--i: 4"><Icon name="check" :size="20" />Em chỉ bấm đồng ý khi bố mẹ đã ký giấy đồng ý cho em tham gia.</li>
        </ul>
        <button class="btn shine" @click="start(true)">Đồng ý và bắt đầu</button>
        <button class="btn ghost" @click="start(false)">Không, chỉ chơi thôi</button>
      </section>

      <section v-else key="c">
        <h1>Bắt đầu thôi!</h1>
        <p class="note">Kết quả chơi của em chỉ lưu trên máy này, không gửi đi đâu cả. Gặp tin nhắn lạ ngoài đời, em nhớ hỏi bố mẹ hoặc thầy cô nhé.</p>
        <button class="btn shine" @click="start(false)">Vào chơi</button>
      </section>
    </Transition>
  </div>
</template>

<style scoped>
.hello { min-height: 100dvh; max-width: 640px; margin: 0 auto; display: flex; flex-direction: column; }
header { background: var(--brand); color: #fff; padding: max(18px, env(safe-area-inset-top)) 18px 14px; border-radius: 0 0 28px 28px; display: flex; flex-direction: column; gap: 6px; }
header .vet-say { align-self: flex-end; }
.brand { font-size: calc(22px * var(--k)); font-weight: 900; }
section { flex: 1; display: flex; flex-direction: column; gap: 12px; padding: 22px 18px var(--pad-b); }
h1 { font-size: calc(26px * var(--k)); margin-bottom: 4px; }
.list { display: flex; flex-direction: column; gap: 12px; }
.card { justify-content: space-between; min-height: 64px; }
.card b { font-size: calc(19px * var(--k)); }
.card small { color: var(--muted); font-size: calc(14px * var(--k)); text-align: right; }
.card.big { background: var(--brand); border-color: var(--brand-lip); box-shadow: 0 3px 0 var(--brand-lip); color: #fff; flex-direction: column; align-items: flex-start; gap: 0; }
.card.big small { color: rgba(255, 255, 255, 0.85); text-align: left; }
.foot { margin-top: auto; text-align: center; color: var(--muted); font-size: calc(14px * var(--k)); }
.facts { list-style: none; margin: 0 0 auto; padding: 0; display: flex; flex-direction: column; gap: 10px; font-weight: 700; }
.facts li { display: flex; gap: 10px; padding: 12px; border-radius: 14px; background: var(--card); border: 2px solid var(--border); }
.facts .icon { color: var(--green); margin-top: 2px; }
.note { margin: 0 0 auto; padding: 14px; border-radius: 16px; background: var(--brand-soft); color: var(--brand); }
.step-enter-active, .step-leave-active { transition: opacity 200ms, transform 260ms var(--ease); }
.step-enter-from { opacity: 0; transform: translateX(28px); }
.step-leave-to { opacity: 0; transform: translateX(-20px); }
</style>
