<script setup lang="ts">
import { QUESTS, QUEST_ALL_XP, questsOf, today } from '~/utils/reward'
import { NuxtLink } from '#components'
const { state, now } = useStore()
const roomy = useMedia('(min-width: 700px) and (min-height: 600px)')
const q = computed(() => questsOf({ ...state.value }, today(now.value), state.value.account ?? state.value.player))
const list = computed(() => q.value.ids.map(id => {
  const d = QUESTS.find(x => x.id === id)!, cur = Math.min(q.value.prog[id] ?? 0, d.need)
  return { ...d, cur, done: q.value.done.includes(id) }
}))
const all = computed(() => list.value.every(x => x.done))
const GO: Record<string, string> = { thach: '/thu-thach', diem300: '/thu-thach', on3: '/choi?che-do=on-tap', nangluc: '/choi?che-do=thich-ung' }
const reset = computed(() => {
  const s = Math.max(0, Math.floor((Date.parse(today(now.value)) + 864e5 - 7 * 3600e3 - now.value) / 1000))
  return `${Math.floor(s / 3600)} giờ ${Math.floor((s % 3600) / 60)} phút`
})
</script>

<template>
  <div class="page">
    <PageHead title="Hàng ngày" mood="happy">Nhiệm vụ mới sau <span>{{ reset }}</span>.</PageHead>
    <div class="bonus" :class="{ done: all }">
      <Art :name="all ? 'chestopen' : 'chest'" :size="roomy ? 92 : 76" />
      <div class="btxt">
        <span>{{ all ? 'Đã xong cả 5 nhiệm vụ hôm nay' : 'Xong cả 5 nhiệm vụ' }}</span>
        <span class="pips" aria-hidden="true"><i v-for="(m, i) in list" :key="i" :class="{ on: i < list.filter(x => x.done).length }" /></span>
      </div>
      <b class="xp"><Art name="bolt" :size="30" />{{ QUEST_ALL_XP }}</b>
    </div>
    <div class="list stagger">
      <component :is="m.done ? 'div' : NuxtLink" v-for="(m, i) in list" :key="m.id" :to="m.done ? undefined : GO[m.id] ?? '/'" class="quest" :class="m.done ? 'done' : 'card'" :style="{ '--i': i }">
        <span class="ico"><Art :name="`nv-${m.id}`" :size="roomy ? 70 : 60" /><Art v-if="m.done" class="ok" name="dung" :size="roomy ? 36 : 30" /></span>
        <span class="txt">
          <b>{{ m.text }}</b>
          <span class="bar"><span class="track"><span class="fill" :style="{ width: (m.cur / m.need) * 100 + '%' }" /></span><small>{{ m.cur }}/{{ m.need }}</small></span>
        </span>
        <span class="xp"><Art name="bolt" :size="28" />{{ m.xp }}</span>
      </component>
    </div>
  </div>
</template>

<style scoped>
.list { display: flex; flex-direction: column; gap: 12px; }
.quest { display: flex; align-items: center; gap: 14px; padding: 14px 16px; border-radius: 24px; text-decoration: none; }
/* xong rồi thì chỉ để đọc: không viền, không đáy */
.quest.done { padding: 16px 18px; background: var(--green-soft); }
.ico { position: relative; flex: none; }
.ok { position: absolute; right: -8px; bottom: -6px; }
.txt { flex: 1; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.txt b { color: var(--heading); font-size: calc(18px * var(--k)); font-weight: 800; line-height: 1.3; }
.bar { display: flex; align-items: center; gap: 10px; }
.track { flex: 1; height: 14px; border-radius: 99px; background: var(--locked); overflow: hidden; }
.fill { display: block; height: 100%; border-radius: 99px; background: var(--gold); transition: width 500ms var(--ease); }
.done .fill { background: var(--green); }
.bar small { color: var(--muted); font-size: calc(16px * var(--k)); font-weight: 800; font-variant-numeric: tabular-nums; }
.done .txt b, .done .bar small, .done .xp { color: var(--green-ink); }
.xp { flex: none; display: inline-flex; align-items: center; gap: 2px; font-weight: 900; font-size: calc(20px * var(--k)); color: var(--gold-ink); }
.bonus { margin-bottom: 18px; display: flex; align-items: center; gap: 14px; padding: 12px 18px 12px 14px; border-radius: 26px; background: var(--gold-soft); color: var(--gold-ink); box-shadow: var(--float); }
.btxt { flex: 1; min-width: 0; display: grid; gap: 10px; font-weight: 900; font-size: calc(19px * var(--k)); line-height: 1.25; }
.pips { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
.pips i { height: 14px; border-radius: 99px; background: color-mix(in srgb, var(--gold-ink) 24%, var(--gold-soft)); }
.pips .on { background: var(--gold); }
@media (min-width: 700px) and (min-height: 600px) {
  .list { gap: 14px; }
  .quest { gap: 22px; padding: 14px 24px 14px 18px; border-radius: 28px; }
  .quest.done { padding: 16px 26px 16px 20px; }
  .txt b { font-size: calc(21px * var(--k)); }
  .xp { font-size: calc(24px * var(--k)); }
  .bonus { gap: 22px; margin-bottom: 18px; padding: 12px 26px 12px 18px; }
  .btxt { font-size: calc(24px * var(--k)); }
}
</style>
