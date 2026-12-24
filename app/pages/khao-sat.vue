<script setup lang="ts">
import { SUS_ITEMS, SUS_SCALE } from '~/data/sus'
const { state } = useStore()
const ans = ref<(number | null)[]>(Array(10).fill(null))
const busy = ref(false), err = ref('')
const done = computed(() => !!state.value.settings.sus?.done)
const count = computed(() => ans.value.filter(v => v).length)
const full = computed(() => count.value === 10)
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
    <RewardStage v-if="done" tone="rang" label="Cảm ơn bạn!" :fit="0.86" :drop="0.04" style="--act: 900ms">
      <template #hero="{ s }">
        <div class="gift"><img class="isle" src="/art/be/1.webp" alt=""><img class="paper" src="/art/thuong/pop-khao-sat.webp" alt=""><Vet mood="cheer" :size="s * 0.4" no-shadow no-tap /></div>
      </template>
      <h1>Cảm ơn bạn!</h1>
      <p>Ý kiến của bạn giúp CyberSafe dễ dùng hơn cho mọi người.</p>
      <template #act><NuxtLink to="/" class="btn gold">Về trang chính</NuxtLink></template>
    </RewardStage>
    <template v-else>
      <button class="back" aria-label="Quay lại" @click="$router.back()"><Icon name="close" :size="26" /></button>
      <header class="top">
        <img src="/art/thuong/pop-khao-sat.webp" alt="" width="132" height="116">
        <div><h1>Khảo sát trải nghiệm</h1><p>10 câu ngắn, khoảng 2 phút. Chọn mức đồng ý của bạn từ 1 đến 5.</p></div>
      </header>
      <div class="legend">
        <p><span>1 = {{ SUS_SCALE[0] }}</span><span>5 = {{ SUS_SCALE[4] }}</span></p>
        <i class="bar" role="progressbar" aria-label="Số câu đã trả lời" aria-valuemin="0" aria-valuemax="10" :aria-valuenow="count"><i :style="{ width: `${count * 10}%` }" /></i>
      </div>
      <ol class="qs">
        <li v-for="(q, i) in SUS_ITEMS" :key="i" class="q panel-3d" :class="{ ok: ans[i] }">
          <p :id="`sus-${i}`"><b>{{ i + 1 }}</b><span>{{ q }}</span></p>
          <div class="opts" role="radiogroup" :aria-labelledby="`sus-${i}`">
            <button v-for="v in 5" :key="v" type="button" role="radio" :aria-checked="ans[i] === v" :aria-label="`${v}: ${SUS_SCALE[v - 1]}`" :class="{ on: ans[i] === v }" @click="ans[i] = v">{{ v }}</button>
          </div>
        </li>
      </ol>
      <p v-if="err" class="err" role="alert"><Art name="canhbao" :size="36" />{{ err }}</p>
      <button class="btn send" :disabled="!full || busy" @click="send">{{ busy ? 'Đang gửi…' : full ? 'Gửi khảo sát' : `Còn ${10 - count} câu` }}</button>
    </template>
  </div>
</template>

<style scoped>
.page { position: relative; padding-bottom: 40px; }
.back { position: absolute; right: 16px; top: max(20px, env(safe-area-inset-top)); z-index: 1; width: 52px; height: 52px; border-radius: 18px; border: 0; background: var(--card); color: var(--heading); display: grid; place-items: center; cursor: pointer; box-shadow: 0 4px 0 var(--edge); transition: transform 90ms var(--ease), box-shadow 90ms var(--ease); }
.back:active { transform: translateY(4px); box-shadow: none; }
.top { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
.top img { flex: none; width: 104px; height: auto; margin-left: -4px; }
.top h1 { padding-right: 56px; font-size: calc(27px * var(--k)); line-height: 1.15; }
@media (max-height: 500px) and (orientation: landscape) { .top p { padding-right: 56px; } }
.top p { margin: 6px 0 0; color: var(--muted); font-weight: 600; font-size: calc(17px * var(--k)); line-height: 1.4; }
/* thang điểm dính trên đầu để câu nào cũng thấy 1 và 5 nghĩa là gì */
.legend { position: sticky; top: max(8px, env(safe-area-inset-top)); z-index: 1; margin: 0 0 16px; padding: 12px 18px 14px; border-radius: 22px; background: var(--card); box-shadow: var(--float); }
.legend p { display: flex; justify-content: space-between; gap: 16px; margin: 0 0 10px; color: var(--brand-ink); font-weight: 800; font-size: calc(16px * var(--k)); line-height: 1.3; }
.legend span:last-child { text-align: right; }
.bar { display: block; height: 12px; border-radius: 99px; background: var(--locked); overflow: hidden; }
.bar i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(rgba(255, 255, 255, 0.32) 0 0) 0 3px / 100% 3px no-repeat var(--green); transition: width 500ms var(--ease); }
.qs { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 14px; }
.q { padding: 18px 18px 20px; }
.q p { display: flex; gap: 12px; margin: 0 0 16px; color: var(--heading); font-weight: 700; font-size: calc(19px * var(--k)); line-height: 1.4; }
.q p b { flex: none; display: grid; place-items: center; min-width: calc(34px * var(--k)); height: calc(34px * var(--k)); margin-top: -3px; border-radius: 12px; background: var(--brand-soft); color: var(--brand-ink); font-weight: 900; font-size: calc(18px * var(--k)); font-variant-numeric: tabular-nums; }
.q.ok p b { background: var(--green-soft); color: var(--green-ink); }
.opts { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; }
.opts button { min-height: 56px; border-radius: 18px; border: 2px solid var(--border); background: var(--card); color: var(--heading); font: inherit; font-weight: 900; font-size: calc(21px * var(--k)); cursor: pointer; box-shadow: 0 5px 0 var(--edge); transition: transform 90ms var(--ease), box-shadow 90ms var(--ease); }
.opts button:active { transform: translateY(5px); box-shadow: none; }
.opts button.on { background: var(--brand); border-color: var(--brand); color: #fff; box-shadow: 0 5px 0 var(--brand-lip); }
.send { margin-top: 24px; }
.err { display: flex; align-items: center; gap: 10px; margin: 18px 0 0; padding: 12px 16px; border-radius: 20px; background: var(--red-soft); color: var(--red-ink); font-weight: 700; }
.gift { position: absolute; inset: 0; }
.gift .isle { position: absolute; left: 6%; bottom: 0; width: 88%; }
.gift .paper { position: absolute; left: 8%; bottom: 33%; width: 46%; animation: e-rise 600ms var(--ease) 500ms both; }
.gift .vet { position: absolute; left: 48%; bottom: 29%; }
@media (max-width: 359px) { .q { padding-inline: 12px; } .opts { gap: 7px; } .top img { width: 78px; } }
@media (min-width: 700px) and (min-height: 600px) { .top { gap: 24px; } .top img { width: 150px; } .top h1 { font-size: calc(36px * var(--k)); } .top p { font-size: calc(18px * var(--k)); } .q { padding: 22px 24px 24px; } }
</style>
