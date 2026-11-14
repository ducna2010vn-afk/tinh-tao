<script setup lang="ts">
import type { Item } from '~/utils/course'
const TEST_PHASES = ['pre', 'post1', 'post2'] as const
type TestPhase = (typeof TEST_PHASES)[number]
// Bài đo: 20 tin "lừa hay thật" (10 lừa, 10 thật). Không báo đúng sai để lần đo không thành lần học.
const { state, log, flush } = useStore()
const route = useRoute()
const phase = (TEST_PHASES as readonly string[]).includes(route.query.lan as string) ? route.query.lan as TestPhase : null
const exp = state.value.exp
if (!exp || !phase || !useExpSteps().value.find(s => s.k === phase)?.open) navigateTo('/thuc-nghiem', { replace: true }) // đúng thứ tự, đủ phút can thiệp, đủ hai tuần
// Đề lấy từ máy chủ (kho câu hỏi không nằm trong mã trình duyệt).
const items = ref<Item[]>([])
if (phase) $fetch<Item[]>('/api/exp/test', { query: { phase, age: state.value.profile?.age } }).then(r => { items.value = r; shownAt = Date.now() }).catch(() => {})
const i = ref(0)
const saving = ref(false)
let shownAt = Date.now()
const TITLE: Record<TestPhase, string> = { pre: 'Bài đo trước', post1: 'Bài đo ngay sau', post2: 'Bài đo sau hai tuần' }

async function onAnswer(r: { correct: boolean; detail?: any }) {
  const it = items.value[i.value]!
  log({ mode: 'bai-do', phase, xcode: exp!.code, xgroup: exp!.group, item: it.id, kind: it.kind, scam: it.scam, cat: it.cat, channel: it.channel, correct: r.correct, rtMs: Date.now() - shownAt, trial: i.value + 1, detail: r.detail })
  if (i.value + 1 < items.value.length) { i.value++; shownAt = Date.now(); return }
  saving.value = true
  await flush()
  const done = await $fetch<any>('/api/exp/done', { method: 'POST', body: { code: exp!.code, phase } }).catch(() => null)
  state.value.exp = { ...state.value.exp!, ...(done ?? { [phase!]: new Date().toISOString() }) }
  navigateTo('/thuc-nghiem', { replace: true })
}
</script>

<template>
  <div v-if="phase && items.length" class="play">
    <header class="top">
      <NuxtLink to="/thuc-nghiem" class="x" aria-label="Thoát"><Icon name="close" :size="24" /></NuxtLink>
      <div class="bar" role="progressbar" :aria-valuenow="i" :aria-valuemax="items.length"><i :style="{ width: (i / items.length) * 100 + '%' }" /></div>
      <b class="n">{{ i + 1 }}/{{ items.length }}</b>
    </header>
    <p class="title">{{ TITLE[phase] }}</p>
    <main class="body">
      <QInbox v-if="!saving" :key="items[i]!.key" :item="items[i]!" :locked="false" @answer="onAnswer" />
      <p v-else class="saving">Đang lưu kết quả…</p>
    </main>
  </div>
</template>

<style scoped>
.play { height: 100dvh; display: flex; flex-direction: column; max-width: 1100px; margin: 0 auto; padding: max(12px, env(safe-area-inset-top)) 16px max(16px, env(safe-area-inset-bottom)); }
.top { display: flex; align-items: center; gap: 14px; }
.x { color: var(--faint); display: grid; place-items: center; }
.bar { flex: 1; height: 16px; border-radius: 999px; background: var(--border); overflow: hidden; }
.bar i { display: block; height: 100%; background: var(--brand); border-radius: inherit; transition: width 300ms var(--ease); }
.n { font-weight: 900; color: var(--muted); min-width: 3.5em; text-align: right; }
.title { margin: 8px 0 0; font-size: 14px; font-weight: 900; color: var(--brand); }
.body { flex: 1; min-height: 0; padding-top: 12px; }
.saving { text-align: center; color: var(--muted); font-weight: 800; margin-top: 30vh; }
</style>
