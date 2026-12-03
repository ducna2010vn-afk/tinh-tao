<script setup lang="ts">
import { sectionsOf, LIKERT, type Phase } from '~/data/pretest'
// Làm Pre-test (lần đầu), Mid-test (sau 7 ngày) hoặc Post-test (sau 14 ngày): từng phần một, lưu tạm trên máy, nộp một lần. Không báo đúng/sai.
const { user, ready } = useAccount()
const { status, refresh } = usePretest()
const phase = ref<Phase | null>(null)
const step = ref(0) // 0 = giới thiệu, 1..n = các phần
const answers = ref<Record<string, any>>({})
const sending = ref(false), done = ref(false), err = ref('')
const sections = computed(() => (phase.value ? sectionsOf(phase.value) : []))
const all = computed(() => sections.value.flatMap(s => s.items))
const has = (code: string) => { const v = answers.value[code]; return Array.isArray(v) ? v.length > 0 : v != null }
const answered = computed(() => all.value.filter(q => has(q.code)).length)
const sec = computed(() => sections.value[step.value - 1])
// Post-test thêm hậu tố đề 2: bản nháp làm trên đề giữ chỗ cũ không được điền sang đề thật.
const draftKey = () => `tinhtao:pt:${user.value?.uid}:${phase.value}${phase.value === 'post' ? '-2' : ''}`

onMounted(async () => {
  if (!ready.value) await new Promise<void>(r => { const stop = watch(ready, v => { if (v) { stop(); r() } }) })
  if (!user.value) return navigateTo('/', { replace: true })
  const s = status.value?.need ? status.value : await refresh()
  if (!s?.need) return navigateTo('/', { replace: true })
  phase.value = s.need
  try { answers.value = JSON.parse(localStorage.getItem(draftKey()) || '{}') } catch { /* bản lưu hỏng thì làm lại */ }
  $fetch('/api/pretest/start', { method: 'POST' }).catch(() => {})
})
// Lưu tạm mỗi lần chọn: tải lại trang không mất câu đã làm, cũng không tự nộp.
watch(answers, v => { if (phase.value) localStorage.setItem(draftKey(), JSON.stringify(v)) }, { deep: true })

function toggle(code: string, v: any) {
  const cur: any[] = answers.value[code] ?? []
  answers.value[code] = cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v]
}
function go(n: number) { step.value = n; err.value = ''; scrollTo({ top: 0 }) }
const jump = (code: string) => document.getElementById('q-' + code)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
async function submit() {
  const miss = sections.value.findIndex(s => s.items.some(q => !has(q.code)))
  if (miss >= 0) { go(miss + 1); err.value = 'Còn câu chưa trả lời trong phần này.'; return }
  if (!confirm('Nộp bài? Sau khi nộp không sửa được.')) return
  sending.value = true; err.value = ''
  try {
    await $fetch('/api/pretest/submit', { method: 'POST', body: { phase: phase.value, answers: answers.value } })
    localStorage.removeItem(draftKey())
    done.value = true
    await refresh()
    setTimeout(() => navigateTo('/', { replace: true }), 2500)
  } catch (e: any) {
    err.value = e?.data?.message ?? 'Chưa nộp được, thử lại nhé.'
    if (e?.statusCode === 409) { await refresh(); setTimeout(() => navigateTo('/', { replace: true }), 2500) }
  } finally { sending.value = false }
}
</script>
<template>
  <div v-if="phase" class="pt">
    <header class="top">
      <b class="brand">CyberSafe</b>
      <div class="bar" role="progressbar" :aria-valuenow="answered" :aria-valuemax="all.length" :aria-label="`Đã trả lời ${answered}/${all.length} câu`"><i :style="{ width: (answered / all.length) * 100 + '%' }" /></div>
      <small>{{ answered }}/{{ all.length }}</small>
    </header>

    <section v-if="done" class="body center">
      <VetSay text="Cảm ơn bạn! Vào chơi thôi." mood="happy" :size="96" />
      <h1>Đã nộp bài</h1>
      <p class="muted">Đang chuyển tới trang chủ…</p>
    </section>

    <section v-else-if="step === 0" class="body">
      <h1>{{ { pre: 'Khảo sát và kiểm tra đầu vào', mid: 'Kiểm tra giữa kỳ', post: 'Kiểm tra đầu ra' }[phase] }}</h1>
      <p v-if="phase === 'pre'" class="lead">Chào mừng bạn đến với CyberSafe! Trước khi bắt đầu hành trình khám phá và rèn luyện kỹ năng phòng chống lừa đảo trực tuyến, bạn cần hoàn thành bài khảo sát và kiểm tra đầu vào. Kết quả sẽ giúp hệ thống ghi nhận mức độ hiểu biết và năng lực hiện tại của bạn.</p>
      <p v-else class="lead">Đã {{ phase === 'mid' ? 'một tuần' : 'hai tuần' }} kể từ bài đầu tiên. Bạn làm lại bài khảo sát và bài kiểm tra để đề tài biết bạn thay đổi thế nào nhé.</p>
      <p class="muted">Phiếu khảo sát đánh giá thực trạng về nhận thức và năng lực phòng ngừa, đối mặt và phát hiện lừa đảo mạng. Gồm {{ sections.length - 3 }} phần khảo sát và 15 câu kiểm tra. Bài tự lưu trên máy, tải lại trang không mất.</p>
      <ol class="toc"><li v-for="(s, i) in sections" :key="s.id"><button class="link" @click="go(i + 1)">{{ s.title }}</button> <small>{{ s.items.filter(q => has(q.code)).length }}/{{ s.items.length }}</small></li></ol>
      <button class="btn shine" @click="go(1)">{{ answered ? 'Làm tiếp' : 'Bắt đầu' }}</button>
    </section>

    <section v-else-if="sec" class="body">
      <p class="step">Phần {{ step }}/{{ sections.length }}</p>
      <h1>{{ sec.title }}</h1>
      <p v-if="sec.likert" class="muted">1 = Hoàn toàn không đồng ý · 5 = Hoàn toàn đồng ý</p>
      <p v-else-if="sec.note" class="muted">{{ sec.note }}</p>
      <nav class="chips" aria-label="Câu trong phần này">
        <button v-for="q in sec.items" :key="q.code" :class="{ on: has(q.code) }" @click="jump(q.code)">{{ q.code }}</button>
      </nav>

      <div v-for="q in sec.items" :id="'q-' + q.code" :key="q.code" class="q" :class="{ miss: err && !has(q.code) }" role="group" :aria-labelledby="'t-' + q.code">
        <p :id="'t-' + q.code" class="qh"><b>{{ q.code }}.</b> <span class="qt">{{ q.text }}</span><small v-if="q.multi"> (chọn tất cả ý đúng)</small></p>
        <div v-if="sec.likert" class="likert">
          <label v-for="(t, i) in LIKERT" :key="i" :title="t"><input type="radio" :name="q.code" :value="i + 1" v-model="answers[q.code]"><span>{{ i + 1 }}</span><small>{{ t }}</small></label>
        </div>
        <div v-else class="opts">
          <label v-for="o in q.options" :key="o.v" class="opt">
            <input v-if="q.multi" type="checkbox" :checked="(answers[q.code] ?? []).includes(o.v)" @change="toggle(q.code, o.v)">
            <input v-else type="radio" :name="q.code" :value="o.v" v-model="answers[q.code]">
            <span>{{ o.v }}. {{ o.t }}</span>
          </label>
        </div>
      </div>

      <p v-if="err" class="err" role="alert">{{ err }}</p>
      <div class="nav">
        <button class="btn ghost" @click="go(step - 1)">Quay lại</button>
        <button v-if="step < sections.length" class="btn" @click="go(step + 1)">Tiếp tục</button>
        <button v-else class="btn shine" :disabled="sending" @click="submit">{{ sending ? 'Đang nộp…' : 'Nộp bài' }}</button>
      </div>
    </section>
  </div>
</template>
<style scoped>
.pt { min-height: 100dvh; max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; }
.top { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 12px; padding: max(12px, env(safe-area-inset-top)) 18px 12px; background: var(--brand); color: #fff; border-radius: 0 0 22px 22px; }
.brand { font-size: calc(18px * var(--k)); font-weight: 900; }
.bar { flex: 1; height: 10px; border-radius: 5px; background: rgba(255, 255, 255, 0.3); overflow: hidden; }
.bar i { display: block; height: 100%; background: #fff; border-radius: 5px; transition: width 240ms var(--ease); }
.top small { font-variant-numeric: tabular-nums; font-weight: 800; }
.body { flex: 1; display: flex; flex-direction: column; gap: 12px; padding: 20px 18px var(--pad-b); }
.center { align-items: center; justify-content: center; text-align: center; }
h1 { font-size: calc(24px * var(--k)); margin: 0; }
.lead { font-size: calc(17px * var(--k)); margin: 0; }
.muted, .step { color: var(--muted); margin: 0; }
.step { font-weight: 800; font-size: calc(13px * var(--k)); }
.toc { margin: 0; padding-left: 1.2em; display: grid; gap: 6px; }
.toc small { color: var(--muted); }
.link { border: 0; background: none; padding: 0; color: var(--brand); font: inherit; font-weight: 700; cursor: pointer; text-align: left; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chips button { min-height: 32px; padding: 0 10px; border-radius: 999px; border: 2px solid var(--border); background: var(--card); color: var(--muted); font-weight: 800; cursor: pointer; }
.chips button.on { border-color: var(--green); color: var(--green); }
.q { margin: 0; padding: 14px; border-radius: 16px; border: 2px solid var(--border); background: var(--card); display: flex; flex-direction: column; gap: 10px; scroll-margin-top: 80px; }
.q.miss { border-color: var(--red-ink); }
.qh { margin: 0; }
.qt { white-space: pre-line; }
.qh small { color: var(--muted); }
.opts { display: flex; flex-direction: column; gap: 8px; }
.opt { display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border-radius: 12px; border: 2px solid var(--border); cursor: pointer; }
.opt:has(input:checked) { border-color: var(--brand); background: var(--brand-soft); }
input[type='radio'], input[type='checkbox'] { accent-color: var(--brand); width: 20px; height: 20px; flex: none; margin: 2px 0 0; }
.likert { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
.likert label { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 4px; border-radius: 12px; border: 2px solid var(--border); cursor: pointer; text-align: center; }
.likert label:has(input:checked) { border-color: var(--brand); background: var(--brand-soft); }
.likert input { position: absolute; opacity: 0; pointer-events: none; }
.likert label:has(input:focus-visible) { outline: 3px solid var(--brand); outline-offset: 2px; }
.likert span { font-size: calc(18px * var(--k)); font-weight: 900; }
.likert small { font-size: calc(11px * var(--k)); color: var(--muted); line-height: 1.2; }
@media (max-width: 480px) { .likert small { display: none; } }
.err { color: var(--red-ink); margin: 0; font-weight: 700; }
.nav { display: flex; gap: 10px; margin-top: 6px; }
.nav .btn { flex: 1; }
</style>
