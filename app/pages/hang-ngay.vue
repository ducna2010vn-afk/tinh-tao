<script setup lang="ts">
// Nhiệm vụ ngày: 5 nhiệm vụ rút từ danh sách cố định, làm mới lúc 0 giờ (giờ Việt Nam). Xong là tự cộng KN.
import { QUESTS, QUEST_ALL_XP, questsOf, today } from '~/utils/reward'
const { state, now } = useStore()
// Xem trước không ghi vào tiến độ: lượt chơi đầu tiên trong ngày mới rút chính thức (cùng kết quả).
const q = computed(() => questsOf({ ...state.value }, today(now.value), state.value.account ?? state.value.player))
const list = computed(() => q.value.ids.map(id => {
  const d = QUESTS.find(x => x.id === id)!, cur = Math.min(q.value.prog[id] ?? 0, d.need)
  return { ...d, cur, done: q.value.done.includes(id) }
}))
const all = computed(() => list.value.every(x => x.done))
const GO: Record<string, string> = { thach: '/thu-thach', diem300: '/thu-thach', on3: '/choi?che-do=on-tap', nangluc: '/choi?che-do=thich-ung' }
// Giờ còn lại tới 0 giờ (giờ Việt Nam).
const reset = computed(() => {
  const s = Math.max(0, Math.floor((Date.parse(today(now.value)) + 864e5 - 7 * 3600e3 - now.value) / 1000))
  return `${Math.floor(s / 3600)} giờ ${Math.floor((s % 3600) / 60)} phút`
})
</script>

<template>
  <div class="page">
    <header class="head">
      <Vet :size="72" mood="happy" />
      <div>
        <h1>Hàng ngày</h1>
        <p>Nhiệm vụ mới sau {{ reset }}.</p>
      </div>
    </header>
    <div class="list stagger">
      <NuxtLink v-for="(m, i) in list" :key="m.id" :to="GO[m.id] ?? '/'" class="quest" :class="{ done: m.done }" :style="{ '--i': i }">
        <span class="ico"><Icon :name="m.done ? 'check' : 'target'" :size="26" /></span>
        <span class="txt">
          <b>{{ m.text }}</b>
          <span class="bar"><span class="track"><span class="fill" :style="{ width: (m.cur / m.need) * 100 + '%' }" /></span><small>{{ m.cur }}/{{ m.need }}</small></span>
        </span>
        <span class="xp"><Icon name="bolt" :size="18" />{{ m.xp }}</span>
      </NuxtLink>
    </div>
    <div class="bonus" :class="{ done: all }">
      <Icon name="chest" :size="28" />
      <span>{{ all ? 'Đã xong cả 5 nhiệm vụ hôm nay' : 'Xong cả 5 nhiệm vụ' }}</span>
      <b><Icon name="bolt" :size="18" />{{ QUEST_ALL_XP }}</b>
    </div>
  </div>
</template>

<style scoped>
.page { max-width: 640px; margin: 0 auto; padding: max(20px, env(safe-area-inset-top)) 16px calc(96px + env(safe-area-inset-bottom)); }
.head { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
.head h1 { font-size: calc(26px * var(--k)); }
.head p { margin: 4px 0 0; color: var(--muted); font-weight: 600; font-size: calc(15px * var(--k)); }
.list { display: flex; flex-direction: column; gap: 12px; }
.quest { display: flex; align-items: center; gap: 14px; padding: 14px 16px; background: var(--card); border: 2px solid var(--border); border-radius: 18px; box-shadow: 0 4px 0 var(--border); text-decoration: none; color: inherit; transition: transform 100ms var(--ease), box-shadow 100ms; }
.quest:active { transform: translateY(4px); box-shadow: none; }
.ico { flex: none; width: 48px; height: 48px; border-radius: 15px; display: grid; place-items: center; color: #fff; background: var(--brand); box-shadow: 0 4px 0 var(--brand-lip); }
.done .ico { background: var(--green); box-shadow: 0 4px 0 var(--green-lip); }
.txt { flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.txt b { color: var(--heading); font-size: calc(16px * var(--k)); }
.bar { display: flex; align-items: center; gap: 8px; }
.track { flex: 1; height: 12px; border-radius: 99px; background: var(--border); overflow: hidden; }
.fill { display: block; height: 100%; border-radius: 99px; background: var(--gold); transition: width 500ms var(--ease); }
.done .fill { background: var(--green); }
.bar small { color: var(--muted); font-weight: 800; font-variant-numeric: tabular-nums; }
.xp { flex: none; display: inline-flex; align-items: center; gap: 2px; font-weight: 900; color: var(--gold-ink); }
.done .txt b { color: var(--muted); }
.bonus { margin-top: 16px; display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: 18px; border: 2px dashed var(--gold); color: var(--gold-ink); font-weight: 900; }
.bonus span { flex: 1; }
.bonus b { display: inline-flex; align-items: center; gap: 2px; }
.bonus.done { border-style: solid; background: color-mix(in srgb, var(--gold) 14%, var(--card)); }
</style>
