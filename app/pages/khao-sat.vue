<script setup lang="ts">
import { SUS_ITEMS, SUS_SCALE } from '~/data/sus'
const { state } = useStore()
const ans = ref<(number | null)[]>(Array(10).fill(null))
const busy = ref(false), err = ref('')
const done = computed(() => !!state.value.settings.sus?.done)
const full = computed(() => ans.value.every(v => v))
async function send() {
  busy.value = true; err.value = ''
  try {
    await $fetch('/api/sus', { method: 'POST', body: { player: state.value.player, answers: ans.value, lang: state.value.settings.lang ?? 'vi' } })
  } catch (e: any) {
    if ((e?.statusCode ?? e?.response?.status) !== 409) { err.value = e?.data?.message ?? 'Chưa gửi được, thử lại nhé'; busy.value = false; return }
  }
  ;(state.value.settings.sus ??= { plays: 0, asks: 0, next: 0 }).done = true
  busy.value = false
  scrollTo({ top: 0 })
}
</script>

<template>
  <div class="page">
    <button class="back" aria-label="Quay lại" @click="$router.back()"><Icon name="close" :size="22" /></button>
    <div v-if="done" class="thanks">
      <Vet :size="110" mood="happy" />
      <h1>Cảm ơn bạn!</h1>
      <p>Ý kiến của bạn giúp CyberSafe dễ dùng hơn cho mọi người.</p>
      <NuxtLink to="/" class="btn">Về trang chính</NuxtLink>
    </div>
    <template v-else>
      <PageHead title="Khảo sát trải nghiệm" :size="64">10 câu ngắn, khoảng 2 phút. Chọn mức đồng ý của bạn từ 1 đến 5.</PageHead>
      <p class="legend"><span>1 = {{ SUS_SCALE[0] }}</span><span>5 = {{ SUS_SCALE[4] }}</span></p>
      <ol class="qs">
        <li v-for="(q, i) in SUS_ITEMS" :key="i" class="q">
          <p :id="`sus-${i}`"><b>{{ i + 1 }}.</b> {{ q }}</p>
          <div class="opts" role="radiogroup" :aria-labelledby="`sus-${i}`">
            <button v-for="v in 5" :key="v" type="button" role="radio" :aria-checked="ans[i] === v" :aria-label="`${v}: ${SUS_SCALE[v - 1]}`" :class="{ on: ans[i] === v }" @click="ans[i] = v">{{ v }}</button>
          </div>
        </li>
      </ol>
      <p v-if="err" class="err" role="alert">{{ err }}</p>
      <button class="btn send" :disabled="!full || busy" @click="send">{{ busy ? 'Đang gửi…' : full ? 'Gửi khảo sát' : `Còn ${ans.filter(v => !v).length} câu` }}</button>
    </template>
  </div>
</template>

<style scoped>
.page { position: relative; max-width: 640px; margin: 0 auto; padding: 16px 16px 40px; }
.back { position: absolute; right: 12px; top: 12px; z-index: 1; width: 44px; height: 44px; border-radius: 50%; border: 0; background: var(--surface); color: var(--heading); display: grid; place-items: center; cursor: pointer; }
.page :deep(.head) { padding-right: 52px; }
.legend { display: flex; justify-content: space-between; gap: 8px; margin: 4px 0 12px; color: var(--muted); font-weight: 700; font-size: calc(13px * var(--k)); }
.qs { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 12px; }
.q { padding: 14px; border-radius: 18px; background: var(--card); border: 2px solid var(--line, rgba(0, 0, 0, 0.08)); }
.q p { margin: 0 0 10px; color: var(--heading); font-weight: 700; }
.opts { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.opts button { min-height: 44px; border-radius: 12px; border: 2px solid var(--line, rgba(0, 0, 0, 0.12)); background: var(--surface); color: var(--heading); font: inherit; font-weight: 800; cursor: pointer; }
.opts button.on { background: var(--brand); border-color: var(--brand); color: #fff; }
.send { width: 100%; margin-top: 16px; }
.err { color: var(--bad, #c0392b); font-weight: 700; }
.thanks { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; padding-top: 48px; }
.thanks h1 { margin: 0; color: var(--heading); }
.thanks p { margin: 0 0 12px; color: var(--muted); font-weight: 700; }
</style>
