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
    <section v-if="!user && route.path !== '/ho-so'" class="box" style="--i: 1">
      <PathScene name="vault" :size="92" />
      <h3>Lưu tiến độ của bạn</h3>
      <p>Tạo tài khoản để lưu tiến độ trên mọi thiết bị và học theo lộ trình mở dần.</p>
      <NuxtLink class="btn" to="/ho-so">Tạo tài khoản</NuxtLink>
    </section>
    <section v-if="state.wrong.length > 0 && route.path !== '/thu-thach'" class="box again" style="--i: 2">
      <span class="count" aria-hidden="true">{{ state.wrong.length }}</span>
      <div>
        <h3>Ôn câu sai</h3>
        <p>Bạn có {{ state.wrong.length }} câu từng sai. Làm lại để nhớ lâu.</p>
      </div>
      <NuxtLink class="btn ghost" :to="{ path: '/choi', query: { 'che-do': 'on-tap' } }">Ôn ngay</NuxtLink>
    </section>
    <section class="box tip" style="--i: 3">
      <Art name="bulb" :size="52" />
      <div>
        <h3>Mẹo hôm nay</h3>
        <p>{{ tip }}</p>
      </div>
    </section>
  </aside>
</template>

<style scoped>
.rail { display: none; }
@media (min-width: 1200px) {
  .rail {
    display: flex; flex-direction: column; gap: 16px;
    position: fixed; right: 0; top: 0; bottom: 0; z-index: 7;
    width: 372px; padding: 24px 24px 24px 12px; overflow-y: auto;
  }
  .stats { display: flex; align-items: center; min-height: 52px; }
  .box { position: relative; padding: 18px; border: 2px solid var(--border); border-radius: 20px; }
  .box h3 { text-wrap: wrap; font-size: calc(20px * var(--k)); }
  .box p { margin: 4px 0 0; color: var(--muted); font-size: calc(17px * var(--k)); line-height: 1.45; }
  .box .btn { margin-top: 16px; }
  .box > .scene { float: right; margin: -6px -8px 0 4px; }
  .again { display: grid; grid-template-columns: auto 1fr; gap: 0 14px; align-items: start; }
  .again .btn { grid-column: 1 / -1; }
  .count { display: grid; place-items: center; min-width: 56px; height: 56px; padding: 0 8px; border-radius: 16px; background: var(--red-soft); color: var(--red-ink); font-size: calc(24px * var(--k)); font-weight: 900; font-variant-numeric: tabular-nums; }
  .tip { display: flex; align-items: center; gap: 14px; border-color: transparent; background: var(--gold-soft); }
  .tip p { color: var(--text); }
  .stats, .box { animation: rise 360ms var(--ease) both; animation-delay: calc(var(--i, 0) * 50ms); }
  @keyframes rise { from { opacity: 0; transform: translateY(10px); } }
}
</style>
