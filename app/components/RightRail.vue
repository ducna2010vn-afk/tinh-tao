<script setup lang="ts">
import { CHAPTERS } from '~/utils/course'
import { today } from '~/utils/reward'
const { state } = useStore()
const { user } = useAccount()
const route = useRoute()
const TIPS = CHAPTERS.flatMap(c => [...c.tips])
const tip = computed(() => TIPS[Date.parse(today(Date.now())) / 864e5 % TIPS.length])
</script>

<template>
  <aside class="rail">
    <div class="stats">
      <StatChips />
    </div>
    <div v-if="!user && route.path !== '/ho-so'" class="card save-card" style="--i: 1">
      <div class="save-head">
        <div>
          <h3>Lưu tiến độ của bạn</h3>
          <p>Tạo tài khoản để lưu tiến độ trên mọi thiết bị và học theo lộ trình mở dần.</p>
        </div>
        <PathScene name="vault" :size="76" />
      </div>
      <NuxtLink class="btn" to="/ho-so">Tạo tài khoản</NuxtLink>
    </div>
    <div v-if="state.wrong.length > 0 && route.path !== '/thu-thach'" class="card" style="--i: 2">
      <h3>Ôn câu sai</h3>
      <p>Bạn có {{ state.wrong.length }} câu từng sai. Làm lại để nhớ lâu.</p>
      <NuxtLink class="btn ghost" :to="{ path: '/choi', query: { 'che-do': 'on-tap' } }">Ôn ngay</NuxtLink>
    </div>
    <div class="card tip-card" style="--i: 3">
      <Vet :size="56" mood="think" no-tap />
      <div>
        <h3>Mẹo hôm nay</h3>
        <p>{{ tip }}</p>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.rail { display: none; }
@media (min-width: 1200px) {
  .rail {
    display: flex; flex-direction: column; gap: 16px;
    position: fixed; right: 0; top: 0; bottom: 0; z-index: 7;
    width: 340px; padding: 24px; overflow-y: auto;
  }
  .stats { display: flex; align-items: center; gap: 14px; }
  .card {
    background: var(--card); border: 2px solid var(--border); border-radius: 18px;
    padding: 16px; box-shadow: 0 3px 0 var(--border);
    display: flex; flex-direction: column; gap: 8px; text-align: left;
  }
  .card, .card:active { cursor: default; transform: none; box-shadow: 0 3px 0 var(--border); }
  .card h3 { font-size: calc(16px * var(--k)); }
  .card p { margin: 0; color: var(--muted); font-size: calc(14px * var(--k)); line-height: 1.45; }
  .save-head { display: flex; align-items: center; gap: 8px; }
  .save-head .scene { flex: none; margin: -6px -6px -6px 0; }
  .tip-card { flex-direction: row; align-items: center; gap: 12px; }
  .tip-card h3 { font-size: calc(15px * var(--k)); }
  .stats, .card { animation: rise 420ms var(--ease) both; animation-delay: calc(var(--i, 0) * 70ms); }
  @keyframes rise { from { opacity: 0; transform: translateY(12px); } }
}
</style>
