<script setup lang="ts">
// Cột thông tin phải (>= 1200px): thống kê, tài khoản, ôn câu sai, mẹo theo ngày.
import { CHAPTERS } from '~/utils/course'
const { state, streakNow } = useStore()
const { user } = useAccount()
// Mẹo đổi theo ngày: cùng một mẹo cho cả ngày, sang ngày thì thay.
const TIPS = CHAPTERS.flatMap(c => [...c.tips])
const tip = computed(() => TIPS[Math.floor(Date.now() / 86400000) % TIPS.length])
</script>

<template>
  <aside class="rail">
    <!-- Hàng thống kê: không phải thẻ, chỉ là một hàng -->
    <div class="stats">
      <span class="stat"><Icon name="flame" :size="24" class="flame" /><b>{{ streakNow }}</b></span>
      <span class="stat"><Icon name="bolt" :size="24" class="xp" /><b>{{ state.xp }}</b></span>
      <BoostChip />
    </div>
    <!-- Thẻ tài khoản: kêu gọi đăng nhập hoặc chào người dùng -->
    <div class="card" style="--i: 1">
      <template v-if="!user">
        <h3>Lưu tiến độ của bạn</h3>
        <p>Tạo tài khoản để lưu tiến độ trên mọi thiết bị và học theo lộ trình mở dần.</p>
        <NuxtLink class="btn" to="/ho-so">Tạo tài khoản</NuxtLink>
      </template>
      <template v-else>
        <h3>Xin chào, {{ user.name }}</h3>
        <p>Tiến độ đã được lưu trên máy chủ.</p>
      </template>
    </div>
    <!-- Ôn lại các câu từng sai (chỉ hiện khi có) -->
    <div v-if="state.wrong.length > 0" class="card" style="--i: 2">
      <h3>Ôn câu sai</h3>
      <p>Bạn có {{ state.wrong.length }} câu từng sai. Làm lại để nhớ lâu.</p>
      <NuxtLink class="btn ghost" :to="{ path: '/choi', query: { 'che-do': 'on-tap' } }">Ôn ngay</NuxtLink>
    </div>
    <!-- Mẹo hôm nay, kèm Ớt đang suy nghĩ -->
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
/* Dưới 1200px: không tồn tại (màn hẹp hơn thì thiếu chỗ cho cột phải). */
.rail { display: none; }
@media (min-width: 1200px) {
  .rail {
    display: flex; flex-direction: column; gap: 16px;
    position: fixed; right: 0; top: 0; bottom: 0; z-index: 7;
    width: 340px; padding: 24px; overflow-y: auto;
  }
  .stats { display: flex; align-items: center; gap: 14px; }
  .stat { display: inline-flex; align-items: center; gap: 6px; font-size: calc(17px * var(--k)); }
  .stat b { font-weight: 900; font-variant-numeric: tabular-nums; }
  .flame { color: #f97316; }
  .xp { color: var(--gold-ink); }
  .card {
    background: var(--card); border: 2px solid var(--border); border-radius: 18px;
    padding: 16px; box-shadow: 0 3px 0 var(--border);
    display: flex; flex-direction: column; gap: 8px; text-align: left;
  }
  .card .btn { text-decoration: none; }
  .card h3 { font-size: calc(16px * var(--k)); }
  .card p { margin: 0; color: var(--muted); font-size: calc(14px * var(--k)); line-height: 1.45; }
  .tip-card { flex-direction: row; align-items: center; gap: 12px; }
  .tip-card h3 { font-size: calc(15px * var(--k)); }
  /* Thẻ lần lượt trồi lên khi cột hiện ra (không phóng to, chỉ mờ + dịch xuống); --i đặt độ trễ so le. */
  .stats, .card { animation: rise 420ms cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: calc(var(--i, 0) * 70ms); }
  @keyframes rise { from { opacity: 0; transform: translateY(12px); } }
}
</style>
