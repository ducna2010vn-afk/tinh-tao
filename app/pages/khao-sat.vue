<script setup lang="ts">
import { CHOICE_QS, SCALES, OPEN_QS, LIKERT } from '~/utils/survey.js'
// Phiếu khảo sát ẩn danh theo đề cương. Chia thành từng trang ngắn: thực trạng, năm nhóm thang đo, câu hỏi mở.
const { state } = useStore()
const route = useRoute()
const xcode = typeof route.query.ma === 'string' ? route.query.ma : state.value.exp?.code
const pages = [{ id: 'choice' }, ...SCALES.map(s => ({ id: s.id })), { id: 'open' }]
const p = ref(0)
const a = reactive<Record<string, any>>({})
const busy = ref(false), error = ref(''), sent = ref(false)
const tooYoung = computed(() => state.value.profile?.age === '<13')
const scale = computed(() => SCALES.find(s => s.id === pages[p.value]!.id))
const complete = computed(() => {
  const id = pages[p.value]!.id
  if (id === 'choice') return CHOICE_QS.every(q => a[q.id])
  if (id === 'open') return true
  return scale.value!.items.every(([k]) => a[k as string])
})
async function next() {
  if (p.value < pages.length - 1) { p.value++; scrollTo({ top: 0 }); return }
  busy.value = true; error.value = ''
  try {
    await $fetch('/api/survey', { method: 'POST', body: { player: state.value.player, age: state.value.profile?.age, xcode, answers: { ...a } } })
    sent.value = true
  } catch (e: any) { error.value = e?.data?.message || 'Không gửi được, thử lại nhé' } finally { busy.value = false }
}
</script>

<template>
  <div class="page">
    <header class="head">
      <NuxtLink :to="xcode ? '/thuc-nghiem' : '/'" class="back" aria-label="Quay lại"><Icon name="back" :size="22" /></NuxtLink>
      <div class="bar"><i :style="{ width: ((sent ? pages.length : p) / pages.length) * 100 + '%' }" /></div>
    </header>

    <p v-if="tooYoung" class="note">Phiếu dành cho người từ 12 tuổi.</p>

    <div v-else-if="sent" class="thanks">
      <Vet mood="happy" :size="120" no-tap />
      <h1>Cảm ơn bạn!</h1>
      <p>Câu trả lời đã được gửi ẩn danh.</p>
      <NuxtLink :to="xcode ? '/thuc-nghiem' : '/'" class="btn">Xong</NuxtLink>
    </div>

    <form v-else @submit.prevent="next">
      <template v-if="pages[p]!.id === 'choice'">
        <h1>Khảo sát an toàn trên mạng</h1>
        <p class="sub">Ẩn danh, khoảng 5 phút.</p>
        <fieldset v-for="q in CHOICE_QS" :key="q.id">
          <legend>{{ q.t }}</legend>
          <label v-for="(o, i) in q.options" :key="i" class="opt" :class="{ on: a[q.id] === i + 1 }"><input v-model="a[q.id]" type="radio" :name="q.id" :value="i + 1">{{ o }}</label>
        </fieldset>
      </template>

      <template v-else-if="scale">
        <h1>{{ scale.t }}</h1>
        <p class="sub">Bạn đồng ý tới mức nào? 1: hoàn toàn không đồng ý, 5: hoàn toàn đồng ý.</p>
        <fieldset v-for="[k, t] in scale.items" :key="k as string">
          <legend>{{ t }}</legend>
          <div class="likert">
            <label v-for="(l, i) in LIKERT" :key="i" :class="{ on: a[k as string] === i + 1 }" :title="l"><input v-model="a[k as string]" type="radio" :name="k as string" :value="i + 1"><b>{{ i + 1 }}</b><small>{{ l }}</small></label>
          </div>
        </fieldset>
      </template>

      <template v-else>
        <h1>Ý kiến của bạn</h1>
        <p class="sub">Không bắt buộc.</p>
        <label v-for="q in OPEN_QS" :key="q.id" class="open"><span>{{ q.t }}</span><textarea v-model="a[q.id]" rows="3" maxlength="1000" /></label>
      </template>

      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="nav">
        <button v-if="p" type="button" class="btn ghost" @click="p--">Quay lại</button>
        <button class="btn" :disabled="!complete || busy">{{ p < pages.length - 1 ? 'Tiếp' : busy ? 'Đang gửi…' : 'Gửi phiếu' }}</button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.page { max-width: 640px; margin: 0 auto; padding: max(16px, env(safe-area-inset-top)) 16px calc(32px + env(safe-area-inset-bottom)); }
.head { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.back { color: var(--muted); display: grid; place-items: center; width: 40px; height: 40px; flex: none; }
.bar { flex: 1; height: 14px; border-radius: 999px; background: var(--border); overflow: hidden; }
.bar i { display: block; height: 100%; background: var(--brand); transition: width 300ms var(--ease); }
h1 { font-size: 24px; margin: 8px 0 4px; }
.sub { color: var(--muted); margin: 0 0 16px; }
fieldset { border: 0; padding: 0; margin: 0 0 22px; }
legend { font-weight: 800; color: var(--heading); margin-bottom: 10px; line-height: 1.45; }
input[type=radio] { position: absolute; opacity: 0; pointer-events: none; }
.opt { display: block; padding: 12px 16px; margin-bottom: 8px; border-radius: 14px; border: 2px solid var(--border); background: var(--card); cursor: pointer; font-weight: 700; transition: border-color 120ms, background-color 120ms; }
.opt.on, .likert label.on { border-color: var(--brand); background: var(--brand-soft); color: var(--brand); }
.opt:has(input:focus-visible), .likert label:has(input:focus-visible) { outline: 3px solid var(--brand); outline-offset: 2px; }
.likert { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
.likert label { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 10px 4px; border-radius: 12px; border: 2px solid var(--border); background: var(--card); cursor: pointer; text-align: center; }
.likert b { font-size: 18px; }
.likert small { font-size: 11px; line-height: 1.2; color: var(--muted); }
.open { display: grid; gap: 6px; margin-bottom: 16px; font-weight: 800; }
textarea { font: inherit; font-weight: 400; padding: 10px 12px; border-radius: 12px; border: 2px solid var(--border); background: var(--card); color: var(--text); resize: vertical; }
.nav { display: flex; gap: 10px; margin-top: 8px; }
.err { color: var(--red-ink); font-weight: 700; }
.thanks { display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; padding-top: 10vh; }
.thanks .btn { width: auto; padding: 0 32px; }
.note { text-align: center; color: var(--muted); font-weight: 700; }
@media (max-width: 480px) { .likert small { display: none; } }
</style>
