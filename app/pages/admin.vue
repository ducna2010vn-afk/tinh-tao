<script setup lang="ts">
// Trang admin: đăng nhập bằng mật khẩu, xem thống kê từ nhật ký quyết định, xuất CSV.
const stats = ref<any>(null)
const password = ref('')
const error = ref('')
const busy = ref(false)
async function load() {
  try { stats.value = await $fetch('/api/admin/stats') } catch (e: any) { stats.value = null; if (e?.statusCode !== 401) error.value = e?.statusMessage ?? 'Không tải được dữ liệu' }
}
async function login() {
  busy.value = true; error.value = ''
  try { await $fetch('/api/admin/login', { method: 'POST', body: { password: password.value } }); password.value = ''; await load() }
  catch (e: any) { error.value = e?.statusMessage ?? 'Đăng nhập thất bại' } finally { busy.value = false }
}
async function logout() { await $fetch('/api/admin/logout', { method: 'POST' }); stats.value = null }
onMounted(load)
const pct = (v: number | null) => v == null ? '–' : Math.round(v * 100) + '%'
const num = (v: number | null) => v == null ? '–' : v.toFixed(2)
const CH = ['', 'Ở nhà', 'Ngân hàng', 'Mua sắm', 'Gia đình', 'Mạng xã hội', 'Kiếm tiền']
const KIND: Record<string, string> = { choice: 'Trắc nghiệm', order: 'Sắp xếp', hotspot: 'Soi màn hình', inbox: 'Lướt hộp thư', call: 'Cuộc gọi' }
const MODE: Record<string, string> = { bai: 'Bài học', 'on-tap': 'Ôn câu sai', 'mot-mang': 'Một mạng', 'ba-mang': 'Ba mạng', 'vi-tien': 'Ví tiền và Uy tín' }
const tables = computed(() => stats.value && [
  { title: 'Theo nhóm tuổi', rows: stats.value.byAge, name: (k: string) => k },
  { title: 'Theo chương', rows: stats.value.byChapter, name: (k: string) => CH[+k] ?? k },
  { title: 'Theo dạng câu', rows: stats.value.byKind, name: (k: string) => KIND[k] ?? k },
  { title: 'Theo chế độ chơi', rows: stats.value.byMode, name: (k: string) => MODE[k] ?? k },
])
const maxDay = computed(() => Math.max(1, ...(stats.value?.days ?? []).map((d: any) => d.n)))
</script>

<template>
  <div class="admin">
    <form v-if="!stats" class="login" @submit.prevent="login">
      <Owl :size="90" />
      <h1>Quản trị Tỉnh Táo</h1>
      <label>Mật khẩu<input v-model="password" type="password" autocomplete="current-password" required></label>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <button class="btn" :disabled="busy">Đăng nhập</button>
    </form>

    <template v-else>
      <header><h1>Thống kê</h1><a class="btn small" href="/api/admin/export">Xuất CSV</a><button class="btn ghost small" @click="logout">Đăng xuất</button></header>
      <p v-if="!stats.decisions" class="empty">Chưa có dữ liệu. Dữ liệu chỉ được gửi về từ người chơi từ 18 tuổi đã bấm đồng ý ở màn chào.</p>
      <div class="tiles">
        <div><b>{{ stats.players }}</b><small>Người chơi</small></div>
        <div><b>{{ stats.decisions }}</b><small>Quyết định</small></div>
        <div><b>{{ pct(stats.overall.hitRate) }}</b><small>Nhận đúng lừa đảo</small></div>
        <div><b>{{ pct(stats.overall.faRate) }}</b><small>Nghi ngờ nhầm tin thật</small></div>
        <div><b>{{ num(stats.overall.d) }}</b><small>d′ (khả năng phân biệt)</small></div>
        <div><b>{{ num(stats.overall.c) }}</b><small>c (âm: đa nghi, dương: dễ tin)</small></div>
      </div>

      <h2>Quyết định theo ngày (14 ngày gần nhất)</h2>
      <div class="days"><span v-for="d in stats.days" :key="d.day" :title="`${d.day}: ${d.n}`"><i :style="{ height: (d.n / maxDay) * 100 + '%' }" /><small>{{ d.day.slice(5) }}</small></span></div>

      <section v-for="t in tables" :key="t.title">
        <h2>{{ t.title }}</h2>
        <div class="scroll"><table>
          <thead><tr><th>Nhóm</th><th>Số câu</th><th>Đúng</th><th>Nhận đúng lừa</th><th>Nghi nhầm</th><th>d′</th><th>c</th><th>Thời gian (giây)</th></tr></thead>
          <tbody><tr v-for="r in t.rows" :key="r.key"><td>{{ t.name(r.key) }}</td><td>{{ r.n }}</td><td><span class="bar"><i :style="{ width: pct(r.acc) }" /></span>{{ pct(r.acc) }}</td><td>{{ pct(r.hitRate) }}</td><td>{{ pct(r.faRate) }}</td><td>{{ num(r.d) }}</td><td>{{ num(r.c) }}</td><td>{{ r.rt == null ? '–' : (r.rt / 1000).toFixed(1) }}</td></tr></tbody>
        </table></div>
      </section>

      <h2>Từng câu hỏi / khuôn (khó nhất trước)</h2>
      <div class="scroll"><table>
        <thead><tr><th>Mã</th><th>Số lượt</th><th>Tỉ lệ đúng</th><th>Thời gian (giây)</th><th>Ghi chú</th></tr></thead>
        <tbody><tr v-for="r in stats.items" :key="r.key"><td>{{ r.key }}</td><td>{{ r.n }}</td><td><span class="bar"><i :style="{ width: pct(r.acc) }" /></span>{{ pct(r.acc) }}</td><td>{{ r.rt == null ? '–' : (r.rt / 1000).toFixed(1) }}</td><td>{{ r.n >= 10 && r.acc > 0.95 ? 'Quá dễ, nên xem lại' : r.n >= 10 && r.acc < 0.2 ? 'Quá khó, nên xem lại' : '' }}</td></tr></tbody>
      </table></div>

      <h2>Gọi người thân</h2>
      <p>Đã dùng {{ stats.help.n }} lần. <span v-for="a in stats.help.advice" :key="a.key" class="chip">{{ a.key }}: {{ a.n }}</span></p>
    </template>
  </div>
</template>

<style scoped>
.admin { max-width: 980px; margin: 0 auto; padding: 24px 16px 60px; }
.login { max-width: 340px; margin: 12vh auto 0; display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; }
.login label { align-self: stretch; text-align: left; display: flex; flex-direction: column; gap: 6px; }
input { font: inherit; padding: 12px 14px; border: 2px solid var(--border); border-radius: 14px; background: var(--card); color: var(--text); }
input:focus-visible { outline: 3px solid var(--brand); outline-offset: 2px; }
.err { margin: 0; color: var(--red-ink); }
header { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; } header h1 { flex: 1; white-space: nowrap; }
.small { width: auto; min-height: 40px; padding: 0 12px; white-space: nowrap; font-size: calc(13px * var(--k)); text-decoration: none; }
h2 { font-size: calc(18px * var(--k)); margin: 28px 0 10px; }
.empty { padding: 14px; border-radius: 14px; background: var(--brand-soft); color: var(--brand); }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
.tiles div { background: var(--card); border: 2px solid var(--border); border-radius: 16px; padding: 12px 14px; display: flex; flex-direction: column; }
.tiles b { font-size: calc(26px * var(--k)); color: var(--brand); font-variant-numeric: tabular-nums; } .tiles small { color: var(--muted); font-size: calc(13px * var(--k)); }
.days { display: flex; align-items: flex-end; gap: 6px; height: 120px; padding: 10px; background: var(--card); border: 2px solid var(--border); border-radius: 16px; }
.days span { flex: 1; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 4px; }
.days i { width: 100%; max-width: 34px; min-height: 2px; border-radius: 6px 6px 0 0; background: var(--brand); } .days small { font-size: 11px; color: var(--muted); }
.scroll { overflow-x: auto; background: var(--card); border: 2px solid var(--border); border-radius: 16px; }
table { width: 100%; border-collapse: collapse; font-size: calc(14px * var(--k)); font-variant-numeric: tabular-nums; }
th, td { padding: 9px 12px; text-align: left; white-space: nowrap; } th { color: var(--muted); font-size: calc(12px * var(--k)); text-transform: uppercase; letter-spacing: 0.4px; }
tbody tr { border-top: 1px solid var(--border); }
.bar { display: inline-block; width: 70px; height: 8px; border-radius: 4px; background: var(--locked); margin-right: 8px; vertical-align: middle; overflow: hidden; } .bar i { display: block; height: 100%; background: var(--brand); }
.chip { display: inline-block; margin-left: 8px; padding: 2px 10px; border-radius: 999px; background: var(--surface); }
</style>
