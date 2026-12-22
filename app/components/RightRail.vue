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
      <img class="obj" src="/art/thuong/pop-tai-khoan.webp" alt="" width="128" height="112">
      <h3>Lưu tiến độ của bạn</h3>
      <p>Tạo tài khoản để lưu tiến độ trên mọi thiết bị và học theo lộ trình mở dần.</p>
      <NuxtLink class="btn" to="/ho-so">Tạo tài khoản</NuxtLink>
    </section>
    <section v-if="state.wrong.length > 0 && route.path !== '/thu-thach'" class="box again" style="--i: 2">
      <span class="glass" aria-hidden="true"><Art name="kinhlup" :size="68" /><b>{{ state.wrong.length }}</b></span>
      <div>
        <h3>Ôn câu sai</h3>
        <p>Bạn có {{ state.wrong.length }} câu từng sai. Làm lại để nhớ lâu.</p>
      </div>
      <NuxtLink class="btn ghost" :to="{ path: '/choi', query: { 'che-do': 'on-tap' } }">Ôn ngay</NuxtLink>
    </section>
    <section class="box tip" style="--i: 3">
      <Art name="bulb" :size="66" />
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
    width: 372px; padding: 22px 20px 110px 12px; overflow-y: auto; scrollbar-width: none;
  }
  .stats { display: flex; align-items: center; min-height: 56px; }
  .box { position: relative; padding: 20px; border-radius: 28px; background: var(--card); box-shadow: var(--float); }
  .box h3 { text-wrap: wrap; font-size: calc(20px * var(--k)); }
  .box p { margin: 4px 0 0; color: var(--muted); font-size: calc(17px * var(--k)); line-height: 1.45; }
  .box .btn { margin-top: 16px; }
  .obj { float: right; margin: -14px -12px 0 6px; object-fit: contain; transition: transform 380ms var(--spring); }
  .box:hover .obj { transform: rotate(-4deg) scale(1.06); }
  .again { display: grid; grid-template-columns: auto 1fr; gap: 0 14px; align-items: center; }
  .again .btn { grid-column: 1 / -1; }
  .glass { position: relative; }
  .glass b { position: absolute; right: -8px; top: -6px; min-width: 32px; height: 32px; padding: 0 7px; display: grid; place-items: center; border-radius: 16px; background: var(--red); color: #fff; font-size: calc(17px * var(--k)); font-weight: 900; font-variant-numeric: tabular-nums; box-shadow: 0 0 0 3px var(--card); }
  .tip { display: flex; align-items: center; gap: 14px; background: var(--gold-soft); }
  .tip p { color: var(--text); }
  .tip .art { animation: glow 3.2s ease-in-out infinite; }
  @keyframes glow { 0%, 100% { filter: drop-shadow(0 0 0 rgba(255, 190, 40, 0)); } 50% { filter: drop-shadow(0 0 12px rgba(255, 190, 40, 0.75)); } }
  .stats, .box { animation: rise 420ms var(--ease) both; animation-delay: calc(var(--i, 0) * 60ms); }
  @keyframes rise { from { opacity: 0; transform: translateY(14px) scale(0.98); } }
}
</style>
