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
    <button class="back" aria-label="Quay lại" @click="$router.back()"><Icon name="close" :size="26" /></button>
    <div v-if="done" class="thanks">
      <Vet :size="200" mood="cheer" />
      <h1>Cảm ơn bạn!</h1>
      <p>Ý kiến của bạn giúp CyberSafe dễ dùng hơn cho mọi người.</p>
      <NuxtLink to="/" class="btn">Về trang chính</NuxtLink>
    </div>
    <template v-else>
      <PageHead title="Khảo sát trải nghiệm" :size="64">10 câu ngắn, khoảng 2 phút. Chọn mức đồng ý của bạn từ 1 đến 5.</PageHead>
      <p class="legend"><span>1 = {{ SUS_SCALE[0] }}</span><span>5 = {{ SUS_SCALE[4] }}</span></p>
      <ol class="qs">
        <li v-for="(q, i) in SUS_ITEMS" :key="i" class="q panel-3d">
          <p :id="`sus-${i}`"><b>{{ i + 1 }}.</b> {{ q }}</p>
          <div class="opts" role="radiogroup" :aria-labelledby="`sus-${i}`">
            <button v-for="v in 5" :key="v" type="button" role="radio" :aria-checked="ans[i] === v" :aria-label="`${v}: ${SUS_SCALE[v - 1]}`" :class="{ on: ans[i] === v }" @click="ans[i] = v">{{ v }}</button>
          </div>
        </li>
      </ol>
      <p v-if="err" class="err" role="alert"><Icon name="warn" :size="20" />{{ err }}</p>
      <button class="btn send" :disabled="!full || busy" @click="send">{{ busy ? 'Đang gửi…' : full ? 'Gửi khảo sát' : `Còn ${ans.filter(v => !v).length} câu` }}</button>
    </template>
  </div>
</template>

<style scoped>
.page { position: relative; padding-bottom: 40px; }
.back { position: absolute; right: 16px; top: max(20px, env(safe-area-inset-top)); z-index: 1; width: 52px; height: 52px; border-radius: 18px; border: 0; background: var(--card); color: var(--heading); display: grid; place-items: center; cursor: pointer; box-shadow: 0 4px 0 var(--edge); transition: transform 90ms var(--ease), box-shadow 90ms var(--ease); }
.back:active { transform: translateY(4px); box-shadow: none; }
.page :deep(.head) { padding-right: 64px; }
/* thang điểm dính trên đầu để câu nào cũng thấy 1 và 5 nghĩa là gì */
.legend { position: sticky; top: max(8px, env(safe-area-inset-top)); z-index: 1; display: flex; justify-content: space-between; gap: 12px; margin: 0 0 14px; padding: 12px 18px; border-radius: 18px; background: var(--brand-soft); color: var(--brand-ink); font-weight: 800; font-size: calc(16px * var(--k)); line-height: 1.3; }
.legend span:last-child { text-align: right; }
.qs { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 14px; }
.q { padding: 18px 18px 20px; }
.q p { margin: 0 0 14px; color: var(--heading); font-weight: 700; font-size: calc(19px * var(--k)); line-height: 1.4; }
.q p b { color: var(--brand-ink); font-weight: 900; }
.opts { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; }
.opts button { min-height: 56px; border-radius: 18px; border: 2px solid var(--border); background: var(--card); color: var(--heading); font: inherit; font-weight: 900; font-size: calc(21px * var(--k)); cursor: pointer; box-shadow: 0 5px 0 var(--edge); transition: transform 90ms var(--ease), box-shadow 90ms var(--ease); }
.opts button:active { transform: translateY(5px); box-shadow: none; }
.opts button.on { background: var(--brand); border-color: var(--brand); color: #fff; box-shadow: 0 5px 0 var(--brand-lip); }
.send { margin-top: 24px; }
.err { display: flex; align-items: center; gap: 8px; margin: 18px 0 0; color: var(--red-ink); font-weight: 700; }
.thanks { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px; padding-top: 56px; }
.thanks h1 { font-size: calc(34px * var(--k)); }
.thanks p { margin: 0 0 14px; max-width: 30ch; color: var(--text); font-weight: 600; font-size: calc(20px * var(--k)); }
.thanks .btn { max-width: 360px; }
@media (max-width: 359px) { .q { padding-inline: 12px; } .opts { gap: 7px; } }
</style>
