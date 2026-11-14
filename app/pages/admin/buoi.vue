<script setup lang="ts">
// Host một buổi thực nghiệm trên màn chiếu: tạo buổi theo số học sinh (mỗi em một mã ngẫu nhiên), in phiếu mã,
// theo dõi từng em đang ở bước nào. Tự tải lại 10 giây một lần. Đăng nhập admin ở /admin trước.
type Person = { code: string; group?: 'game' | 'doc'; joined?: string; pre?: string; post1?: string; post2?: string; interMs?: number }
type Session = { id: string; name: string; created: string; codes: string[]; people: Person[] }
const sessions = ref<Session[]>([])
const sel = ref<string | null>(null)
const authed = ref(true), error = ref(''), busy = ref(false)
const form = reactive({ name: '', n: 30 }), more = ref(5)
const showGroup = ref(false), auto = ref(true)
const loadedAt = ref('')
const MIN_MIN = 15 // khớp trang /thuc-nghiem: phút can thiệp tối thiểu

async function load() {
  try {
    const r = await $fetch<{ sessions: Session[] }>('/api/admin/buoi')
    sessions.value = r.sessions; authed.value = true
    if (!sel.value || !r.sessions.some(s => s.id === sel.value)) sel.value = r.sessions[0]?.id ?? null
    loadedAt.value = new Date().toLocaleTimeString('vi-VN')
  } catch (e: any) { if (e?.statusCode === 401 || e?.status === 401) authed.value = false; else error.value = e?.data?.message || 'Không tải được' }
}
async function create(id?: string) {
  busy.value = true; error.value = ''
  try {
    const s = await $fetch<Session>('/api/admin/buoi', { method: 'POST', body: id ? { id, n: more.value } : { name: form.name, n: form.n } })
    form.name = ''; await load(); sel.value = s.id
  } catch (e: any) { error.value = e?.data?.message || 'Không tạo được' } finally { busy.value = false }
}
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => { load(); timer = setInterval(() => auto.value && document.visibilityState === 'visible' && load(), 10_000) })
onBeforeUnmount(() => clearInterval(timer))

const cur = computed(() => sessions.value.find(s => s.id === sel.value))
const stepOf = (p: Person) => p.post2 ? 4 : p.post1 ? 3 : p.pre ? 2 : p.group ? 1 : 0
const STEP = ['Chưa vào', 'Đang làm đo trước', 'Can thiệp', 'Chờ đo sau 2 tuần', 'Hoàn thành']
const label = (p: Person) => stepOf(p) === 2 ? `Can thiệp · ${Math.floor((p.interMs ?? 0) / 60000)}/${MIN_MIN} phút` : STEP[stepOf(p)]
const counts = computed(() => {
  const ps = cur.value?.people ?? []
  return { n: ps.length, joined: ps.filter(p => p.group).length, pre: ps.filter(p => p.pre).length, post1: ps.filter(p => p.post1).length, post2: ps.filter(p => p.post2).length,
    game: ps.filter(p => p.group === 'game').length, doc: ps.filter(p => p.group === 'doc').length }
})
const host = computed(() => import.meta.client ? location.host : '')
const joinUrl = computed(() => host.value + '/thuc-nghiem')
function csv() {
  const s = cur.value!, rows = [['STT', 'Mã', 'Nhóm', 'Đã vào', 'Xong đo trước', 'Phút can thiệp', 'Xong đo ngay sau', 'Xong đo sau 2 tuần'],
    ...s.people.map((p, i) => [i + 1, p.code, p.group === 'game' ? 'Trò chơi' : p.group === 'doc' ? 'Đọc tài liệu' : '', p.joined ?? '', p.pre ?? '', Math.floor((p.interMs ?? 0) / 60000), p.post1 ?? '', p.post2 ?? ''])]
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' }))
  a.download = `ma-thuc-nghiem-${s.name.replace(/[^\p{L}\p{N}]+/gu, '-')}.csv`; a.click()
}
</script>

<template>
  <div class="host">
    <header class="top">
      <NuxtLink to="/admin" class="back"><Icon name="back" :size="20" />Admin</NuxtLink>
      <h1>Buổi thực nghiệm</h1>
      <label v-if="authed" class="auto"><input v-model="auto" type="checkbox"> Tự cập nhật <small>{{ loadedAt }}</small></label>
    </header>

    <div v-if="!authed" class="card center">
      <p>Cần đăng nhập admin trước.</p>
      <NuxtLink to="/admin" class="btn">Đăng nhập</NuxtLink>
    </div>

    <div v-else class="cols">
      <aside class="side">
        <form class="card new" @submit.prevent="create()">
          <h2>Tạo buổi mới</h2>
          <label>Tên buổi<input v-model="form.name" maxlength="60" placeholder="VD: Lớp 11E2 – tiết 3"></label>
          <label>Số học sinh<input v-model.number="form.n" type="number" min="1" max="200" required></label>
          <button class="btn" :disabled="busy">Tạo {{ form.n }} mã</button>
        </form>
        <p v-if="error" class="err" role="alert">{{ error }}</p>
        <nav class="list">
          <button v-for="s in sessions" :key="s.id" :class="{ on: s.id === sel }" @click="sel = s.id">
            <b>{{ s.name }}</b><small>{{ new Date(s.created).toLocaleDateString('vi-VN') }} · {{ s.people.filter(p => p.group).length }}/{{ s.codes.length }} đã vào</small>
          </button>
          <p v-if="!sessions.length" class="muted">Chưa có buổi nào.</p>
        </nav>
      </aside>

      <main v-if="cur" class="main">
        <section class="stage">
          <div class="how">
            <span>Mở</span><b class="url">{{ host }}<wbr>/thuc-nghiem</b><span>rồi nhập mã trên phiếu của em</span>
          </div>
          <div class="stats">
            <div><b>{{ counts.joined }}<small>/{{ counts.n }}</small></b><span>Đã vào</span></div>
            <div><b>{{ counts.pre }}</b><span>Xong đo trước</span></div>
            <div><b>{{ counts.post1 }}</b><span>Xong đo ngay sau</span></div>
            <div><b>{{ counts.post2 }}</b><span>Xong sau 2 tuần</span></div>
          </div>
        </section>

        <div class="tools">
          <h2>{{ cur.name }}</h2>
          <label class="auto"><input v-model="showGroup" type="checkbox"> Hiện nhóm <small v-if="showGroup">({{ counts.game }} trò chơi · {{ counts.doc }} đọc tài liệu)</small></label>
          <span class="grow" />
          <button class="btn ghost small" @click="csv">Tải danh sách</button>
          <button class="btn ghost small" onclick="print()">In phiếu mã</button>
          <form class="add" @submit.prevent="create(cur.id)"><input v-model.number="more" type="number" min="1" max="100" aria-label="Số mã thêm"><button class="btn ghost small" :disabled="busy">Thêm mã</button></form>
        </div>

        <ol class="grid">
          <li v-for="(p, i) in cur.people" :key="p.code" :class="'s' + stepOf(p)">
            <span class="no">{{ i + 1 }}</span>
            <b class="code">{{ p.code }}</b>
            <span class="st">{{ label(p) }}</span>
            <span v-if="stepOf(p) === 2" class="bar"><i :style="{ width: Math.min(100, ((p.interMs ?? 0) / 60000 / MIN_MIN) * 100) + '%' }" /></span>
            <span v-if="showGroup && p.group" class="grp" :class="p.group">{{ p.group === 'game' ? 'Trò chơi' : 'Tài liệu' }}</span>
          </li>
        </ol>

        <!-- Chỉ hiện khi in: mỗi em một phiếu, cắt theo đường nét đứt -->
        <div class="slips">
          <div v-for="(p, i) in cur.people" :key="p.code" class="slip">
            <small>{{ cur.name }} · Phiếu {{ i + 1 }}</small>
            <b>{{ p.code }}</b>
            <span>Vào <u>{{ joinUrl }}</u> và nhập mã này. Giữ phiếu cho lần đo sau 2 tuần.</span>
          </div>
        </div>
      </main>
      <main v-else class="main card center"><p class="muted">Tạo một buổi ở cột bên trái để bắt đầu.</p></main>
    </div>
  </div>
</template>

<style scoped>
.host { min-height: 100dvh; padding: 20px clamp(16px, 3vw, 40px) 40px; background: var(--bg); }
.top { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; }
.top h1 { font-size: 26px; }
.back { display: inline-flex; align-items: center; gap: 4px; color: var(--muted); font-weight: 800; text-decoration: none; }
.auto { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; color: var(--muted); margin-left: auto; }
.tools .auto { margin-left: 0; }
.auto small { font-weight: 400; }
.card { background: var(--card); border: 2px solid var(--border); border-radius: 20px; padding: 18px; }
.center { display: grid; place-items: center; gap: 12px; text-align: center; padding: 40px; }
.cols { display: grid; grid-template-columns: 280px 1fr; gap: 24px; align-items: start; }
.side { display: grid; gap: 14px; position: sticky; top: 20px; }
.new { display: grid; gap: 10px; }
.new h2 { font-size: 18px; margin: 0; }
.new label { display: grid; gap: 4px; font-weight: 800; font-size: 14px; color: var(--muted); }
input[type=number], .new input { font: inherit; padding: 9px 12px; border-radius: 12px; border: 2px solid var(--border); background: var(--surface); color: var(--text); }
.list { display: grid; gap: 8px; }
.list button { display: grid; text-align: left; gap: 2px; padding: 12px 14px; border-radius: 14px; border: 2px solid var(--border); background: var(--card); color: var(--text); font: inherit; cursor: pointer; }
.list button.on { border-color: var(--brand); box-shadow: 0 4px 0 var(--brand-lip); }
.list small, .muted { color: var(--muted); }
.err { color: var(--red-ink); font-weight: 700; }
.main { min-width: 0; }
.stage { display: grid; grid-template-columns: 1.5fr 1fr; gap: 16px; padding: 22px; border-radius: 24px; background: color-mix(in srgb, var(--brand) 62%, #04121a); color: #fff; margin-bottom: 18px; }
.how { display: flex; flex-direction: column; justify-content: center; gap: 4px; font-size: 18px; }
.url { font-size: clamp(22px, 3vw, 40px); font-weight: 900; letter-spacing: -0.5px; color: var(--gold); overflow-wrap: normal; word-break: normal; }
.stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
.stats div { background: rgba(255, 255, 255, 0.1); border-radius: 16px; padding: 12px 14px; display: grid; }
.stats b { font-size: clamp(26px, 3vw, 40px); line-height: 1.1; font-variant-numeric: tabular-nums; }
.stats b small { font-size: 0.5em; opacity: 0.7; }
.stats span { font-size: 13px; opacity: 0.8; font-weight: 700; }
.tools { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 14px; }
.tools h2 { font-size: 20px; margin: 0; }
.grow { flex: 1; }
.btn.small { width: auto; min-height: 40px; padding: 0 14px; font-size: 13px; }
.add { display: flex; gap: 6px; }
.add input { width: 64px; }
.grid { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 10px; }
.grid li { --c: var(--border); position: relative; display: grid; gap: 4px; padding: 12px 14px 12px 44px; border-radius: 16px; background: var(--card); border: 2px solid var(--c); box-shadow: 0 4px 0 var(--c); transition: border-color 300ms, box-shadow 300ms; }
.no { position: absolute; left: 12px; top: 12px; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; font-size: 12px; font-weight: 900; background: var(--surface); color: var(--muted); }
.code { font-size: 20px; letter-spacing: 1px; font-variant-numeric: tabular-nums; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.st { font-size: 13px; font-weight: 800; color: var(--muted); }
.s1 { --c: var(--gold); } .s2 { --c: var(--brand); } .s3 { --c: color-mix(in srgb, var(--green) 60%, var(--border)); } .s4 { --c: var(--green); }
.s4 .st { color: var(--green-ink); }
.bar { height: 6px; border-radius: 999px; background: var(--border); overflow: hidden; }
.bar i { display: block; height: 100%; background: var(--brand); }
.grp { justify-self: start; font-size: 11px; font-weight: 900; padding: 2px 8px; border-radius: 999px; background: var(--brand-soft); color: var(--brand); }
.grp.doc { background: var(--surface); color: var(--muted); }
.slips { display: none; }
@media (max-width: 860px) { .cols { grid-template-columns: 1fr; } .side { position: static; } .stage { grid-template-columns: 1fr; } }
@media print {
  .host { padding: 0; background: #fff; }
  .top, .side, .stage, .tools, .grid { display: none !important; }
  .cols { display: block; }
  .slips { display: grid; grid-template-columns: repeat(3, 1fr); }
  .slip { display: grid; gap: 4px; padding: 14px; border: 1px dashed #999; break-inside: avoid; color: #000; }
  .slip b { font-size: 26px; letter-spacing: 2px; font-family: ui-monospace, Menlo, monospace; }
  .slip span, .slip small { font-size: 11px; }
}
</style>
