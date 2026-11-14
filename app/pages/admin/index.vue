<script setup lang="ts">
import type { Item } from '~/utils/course'
import { buildPractice, allItems } from '~/utils/lessons'
// Trang admin cho nghiên cứu: đăng nhập, tổng quan, so sánh nhóm, phân tích câu, người chơi, xuất CSV / SPSS (.sav).
const stats = ref<any>(null)
const password = ref('')
const error = ref('')
const busy = ref(false)
const loadedAt = ref('')
async function load() {
  try { stats.value = await $fetch('/api/admin/stats'); loadedAt.value = new Date().toLocaleTimeString('vi-VN') }
  catch (e: any) { stats.value = null; if (e?.statusCode !== 401) error.value = e?.data?.message ?? 'Không tải được dữ liệu' }
}
async function login() {
  busy.value = true; error.value = ''
  try { await $fetch('/api/admin/login', { method: 'POST', body: { password: password.value } }); password.value = ''; await load() }
  catch (e: any) { error.value = e?.data?.message ?? 'Đăng nhập thất bại' } finally { busy.value = false }
}
async function logout() { await $fetch('/api/admin/logout', { method: 'POST' }); stats.value = null }
onMounted(load)

const pct = (v: number | null | undefined) => v == null ? '–' : Math.round(v * 100) + '%'
const dec = (v: number | null | undefined, k = 2) => v == null ? '–' : v.toFixed(k)
const sec = (ms: number | null | undefined) => ms == null ? '–' : (ms / 1000).toFixed(1) + ' s'
const AGE: Record<string, string> = { '<13': 'Dưới 12', '13-17': '12–17', '18-59': '18–54', '60+': 'Từ 55', 1: 'Dưới 12', 2: '12–17', 3: '18–54', 4: 'Từ 55' }

const TABS = [{ id: 'tong', t: 'Tổng quan' }, { id: 'nhom', t: 'So sánh nhóm' }, { id: 'cau', t: 'Câu hỏi' }, { id: 'nguoi', t: 'Người chơi' }, { id: 'tn', t: 'Thực nghiệm' }, { id: 'ks', t: 'Khảo sát' }, { id: 'mp', t: 'Mô phỏng' }, { id: 'xuat', t: 'Xuất dữ liệu' }]
const tab = ref('tong')

const s = computed(() => stats.value)
const tiles = computed(() => s.value && [
  { v: s.value.players, t: 'Người chơi', d: `${s.value.returning} người quay lại ≥ 2 ngày` },
  { v: s.value.decisions, t: 'Quyết định', d: `${dec(s.value.perPlayer, 1)} / người` },
  { v: s.value.sessions, t: 'Lượt chơi', d: `trung vị ${dec(s.value.sessionMin, 1)} phút` },
  { v: pct(s.value.overall.acc), t: 'Tỉ lệ đúng', d: `lần đầu ${pct(s.value.first.acc)} · làm lại ${pct(s.value.retry.acc)}` },
  { v: pct(s.value.overall.hitRate), t: 'Nhận ra lừa đảo (H)', d: `${s.value.overall.hits}/${s.value.overall.nScam} tình huống lừa` },
  { v: pct(s.value.overall.faRate), t: 'Nghi nhầm tin thật (F)', d: `${s.value.overall.fas}/${s.value.overall.nReal} tình huống thật` },
  { v: dec(s.value.overall.d), t: 'd′ – khả năng phân biệt', d: '0 = đoán mò; > 1 là tốt' },
  { v: dec(s.value.overall.c), t: 'c – xu hướng', d: 'âm: đa nghi · dương: dễ tin' },
  { v: sec(s.value.rtMed), t: 'Thời gian phản hồi', d: 'trung vị mỗi quyết định' },
  { v: pct(s.value.lessonWin), t: 'Hoàn thành bài', d: `bỏ dở ${pct(s.value.quitRate)} lượt` },
  { v: s.value.calls ? pct(s.value.timeouts / s.value.calls) : '–', t: 'Hết giờ ở cuộc gọi', d: `${s.value.timeouts} lần` },
  { v: s.value.help.n, t: 'Hỏi người thân', d: `đúng khi có lời khuyên ${pct(s.value.help.withAdvice.acc)}` },
])

// So sánh nhóm: chọn chiều so sánh, vẽ H và F cạnh nhau, bảng đầy đủ bên dưới.
const DIMS = [{ id: 'byAge', t: 'Nhóm tuổi' }, { id: 'byChapter', t: 'Chương' }, { id: 'byKind', t: 'Dạng câu' }, { id: 'byMode', t: 'Chế độ' }, { id: 'byDiff', t: 'Độ khó' }, { id: 'byScam', t: 'Loại tình huống' }, { id: 'byTactic', t: 'Nhóm thủ đoạn' }, { id: 'byChannel', t: 'Kênh tiếp xúc' }]
const dim = ref('byAge')
const groups = computed(() => (s.value?.[dim.value] ?? []).map((g: any) => ({ ...g, label: dim.value === 'byAge' ? AGE[g.key] ?? g.key : dim.value === 'byDiff' ? 'Mức ' + g.key : g.label })))

// Câu hỏi: sắp xếp theo cột
const sortKey = ref('p'), sortDir = ref(1)
// Ghép câu đã có lượt chơi với toàn bộ ngân hàng câu: câu chưa ai chơi vẫn hiện, số lượt 0.
const BANK_ALL = allItems()
const itemFilter = ref<'all' | 'played' | 'unplayed'>('all')
const mergedItems = computed(() => {
  const played = new Map((s.value?.items ?? []).map((i: any) => [i.item, i]))
  const rows = [...played.values(), ...BANK_ALL.filter(b => !played.has(b.item)).map(b => ({ ...b, n: 0 }))]
  return itemFilter.value === 'all' ? rows : rows.filter((r: any) => itemFilter.value === 'played' ? r.n > 0 : !r.n)
})
const itemRows = computed(() => [...mergedItems.value].sort((a: any, b: any) => ((a[sortKey.value] ?? -1) > (b[sortKey.value] ?? -1) ? 1 : -1) * sortDir.value))
function sortBy(k: string) { if (sortKey.value === k) sortDir.value *= -1; else { sortKey.value = k; sortDir.value = 1 } }
// Bấm tên câu: dựng lại nội dung từ mã câu (bộ đề, khuôn tin nhắn/cuộc gọi, ải trùm) giống chế độ ôn tập.
const detail = ref<{ row: any; it: Item | null } | null>(null)
onMounted(() => addEventListener('keydown', e => { if (e.key === 'Escape') detail.value = null }))
function openItem(row: any) { detail.value = { row, it: buildPractice([row.item], 1)[0] ?? null } }
const isTemplate = (id: string) => !/^(Q\d|C\d|boss|nhanh-|kb)/.test(id) && !id.startsWith("domain:") // bộ đề: Q…, C…; trùm: boss…; rẽ nhánh: nhanh-…; kho bản án: kb-, kb7-
const KIND_NAME: Record<string, string> = { choice: 'Trắc nghiệm', order: 'Sắp xếp', hotspot: 'Soi màn hình', inbox: 'Lướt hộp thư', call: 'Cuộc gọi', branch: 'Tình huống rẽ nhánh', domain: 'Gác cổng tên miền' }
const scatter = computed(() => (s.value?.items ?? []).filter((i: any) => i.disc != null && i.n >= 5).map((i: any) => ({ x: i.p, y: i.disc, label: i.item })))

// Thực nghiệm (pha 2): bảng nhóm × lần đo, kiểm định t, danh sách người tham gia.
const PH: Record<string, string> = { pre: 'Đo trước', post1: 'Ngay sau', post2: 'Sau 2 tuần' }
const GR: Record<string, string> = { game: 'Trò chơi', doc: 'Đọc tài liệu' }
const x = computed(() => s.value?.experiment)
const pv = (p: number | null | undefined) => p == null ? '–' : p < 0.001 ? '< 0,001' : p.toFixed(3)
const tt = (r: any) => r ? `t(${r.df.toFixed(1)}) = ${r.t.toFixed(2)}, p ${pv(r.p).startsWith('<') ? '' : '= '}${pv(r.p)}, d = ${dec(r.d)}` : 'chưa đủ dữ liệu'
const dChart = computed(() => x.value && ['game', 'doc'].map(g => ({ name: GR[g]!, values: ['pre', 'post1', 'post2'].map(ph => x.value.cells.find((c: any) => c.group === g && c.phase === ph)?.d ?? null) })))
// Khảo sát
const sv = computed(() => s.value?.survey)
// Mô phỏng người học ảo: chạy ngay trên trình duyệt.
const sim = ref<any>(null), simN = ref(500), simBusy = ref(false)
async function runSim() {
  simBusy.value = true
  const { sensitivity, POLICY_LABEL } = await import('~/utils/simulate.js')
  await new Promise(r => setTimeout(r, 30))
  sim.value = { rows: sensitivity({ n: simN.value }), label: POLICY_LABEL }
  simBusy.value = false
}

const EXPORTS = [
  { id: 'quyet-dinh', t: 'Từng quyết định', d: 'Mỗi dòng một câu trả lời: người chơi, tuổi, chương, dạng câu, lừa/thật, đúng/sai, mã SDT (Hit/Miss/FA/CR), thời gian, lần thử, tim, chuỗi đúng, hết giờ, lời khuyên. Dùng cho hồi quy logistic, mô hình hỗn hợp.' },
  { id: 'nguoi-choi', t: 'Theo người chơi', d: 'Mỗi dòng một người: tỉ lệ đúng, H, F, d′, c, tiến bộ đầu–cuối, thời gian, số lượt, số ngày, độ chính xác theo chương và dạng câu. Dùng cho t-test, ANOVA theo tuổi, tương quan.' },
  { id: 'cau-hoi', t: 'Phân tích câu', d: 'Mỗi dòng một câu: độ khó p, độ phân biệt (tương quan câu–tổng), thời gian, cảnh báo câu quá dễ/khó.' },
  { id: 'thuc-nghiem', t: 'Thực nghiệm', d: 'Mỗi dòng một người tham gia: nhóm (trò chơi / đọc tài liệu), tuổi, H, F, d′, c, tỉ lệ đúng ở ba lần đo, phút can thiệp. Dùng cho ANOVA hỗn hợp Nhóm × Thời điểm (Analyze › General Linear Model › Repeated Measures).' },
  { id: 'khao-sat', t: 'Khảo sát', d: 'Mỗi dòng một phiếu: 3 câu thực trạng, 17 câu Likert (NT, AWA, DET, RES, PRE), điểm trung bình từng nhóm (đã đảo câu ngược), 3 câu hỏi mở.' },
  { id: 'ma-tran', t: 'Ma trận đáp án', d: 'Người × câu, 1 = đúng, 0 = sai, trống = chưa gặp (lần thử đầu). Dùng cho Cronbach α / KR-20 (Analyze › Scale › Reliability) và IRT.' },
]
</script>

<template>
  <div class="admin">
    <form v-if="!stats" class="login" @submit.prevent="login">
      <Vet :size="90" />
      <h1>Quản trị CyberSafe</h1>
      <label>Mật khẩu<input v-model="password" type="password" autocomplete="current-password" required></label>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <button class="btn" :disabled="busy">Đăng nhập</button>
    </form>

    <template v-else>
      <header class="top">
        <div><h1>Dữ liệu nghiên cứu</h1><small>Cập nhật {{ loadedAt }}</small></div>
        <NuxtLink to="/admin/buoi" class="btn small">Buổi thực nghiệm</NuxtLink>
        <button class="btn ghost small" @click="load">Tải lại</button>
        <button class="btn ghost small" @click="logout">Đăng xuất</button>
      </header>
      <nav class="tabs" role="tablist">
        <button v-for="t in TABS" :key="t.id" role="tab" :aria-selected="tab === t.id" :class="{ on: tab === t.id }" @click="tab = t.id">{{ t.t }}</button>
      </nav>
      <p v-if="!s.decisions && !['tn', 'ks', 'mp'].includes(tab)" class="empty">Chưa có dữ liệu chơi game. Chỉ người chơi từ 12 tuổi đã đồng ý ở màn chào mới gửi dữ liệu về.</p>

      <!-- Tổng quan -->
      <section v-show="tab === 'tong'">
        <div class="tiles">
          <div v-for="k in tiles" :key="k.t" class="tile"><small>{{ k.t }}</small><b>{{ k.v }}</b><span>{{ k.d }}</span></div>
        </div>
        <div class="cards">
          <div class="card2"><h2>Quyết định mỗi ngày</h2><p class="sub">30 ngày gần nhất</p>
            <AdminChart type="bar" :labels="s.days.map((d: any) => d.day.slice(5))" :series="[{ name: 'Quyết định', values: s.days.map((d: any) => d.n) }]" /></div>
          <div class="card2"><h2>Đường cong học</h2><p class="sub">Tỉ lệ đúng theo thứ tự quyết định của mỗi người (đường đứt: 50%)</p>
            <AdminChart type="line" :labels="s.learning.map((b: any) => `${b.from}–${b.to}`)" :series="[{ name: 'Tỉ lệ đúng', values: s.learning.map((b: any) => b.acc) }]" :y-min="0" :y-max="1" :ref0="0.5" :fmt="(v: number) => Math.round(v * 100) + '%'" x-title="Quyết định thứ" /></div>
          <div class="card2"><h2>d′ theo thứ tự quyết định</h2><p class="sub">Khả năng phân biệt lừa/thật có tăng khi chơi nhiều hơn? (đường đứt: 0 = đoán mò)</p>
            <AdminChart type="line" :labels="s.learning.map((b: any) => `${b.from}–${b.to}`)" :series="[{ name: 'd′', values: s.learning.map((b: any) => b.d) }]" :ref0="0" :fmt="(v: number) => v.toFixed(1)" x-title="Quyết định thứ" /></div>
          <div class="card2"><h2>Phân bố thời gian phản hồi</h2><p class="sub">Số quyết định theo khoảng giây</p>
            <AdminChart type="bar" :labels="s.rtHist.map((b: any) => b.hi == null ? `≥${b.lo}` : `${b.lo}–${b.hi}`)" :series="[{ name: 'Số quyết định', values: s.rtHist.map((b: any) => b.n) }]" x-title="giây" /></div>
        </div>
      </section>

      <!-- So sánh nhóm -->
      <section v-show="tab === 'nhom'">
        <div class="seg"><button v-for="d in DIMS" :key="d.id" :class="{ on: dim === d.id }" @click="dim = d.id">{{ d.t }}</button></div>
        <div class="card2">
          <h2>Nhận ra lừa đảo (H) và nghi nhầm tin thật (F)</h2><p class="sub">Cột xanh cao, cột cam thấp là tốt</p>
          <AdminChart type="bar" :labels="groups.map((g: any) => g.label)" :series="[{ name: 'Nhận ra lừa đảo (H)', values: groups.map((g: any) => g.hitRate) }, { name: 'Nghi nhầm tin thật (F)', values: groups.map((g: any) => g.faRate) }]" :y-min="0" :y-max="1" :fmt="(v: number) => Math.round(v * 100) + '%'" />
        </div>
        <div class="scroll">
          <table>
            <thead><tr><th>Nhóm</th><th>Số câu</th><th>Đúng</th><th>H</th><th>F</th><th>d′</th><th>c</th><th>Thời gian</th></tr></thead>
            <tbody><tr v-for="g in groups" :key="g.key"><td>{{ g.label }}</td><td>{{ g.n }}</td><td><span class="bar"><i :style="{ width: pct(g.acc) }" /></span>{{ pct(g.acc) }}</td><td>{{ pct(g.hitRate) }}</td><td>{{ pct(g.faRate) }}</td><td>{{ dec(g.d) }}</td><td>{{ dec(g.c) }}</td><td>{{ sec(g.rt) }}</td></tr></tbody>
          </table>
        </div>
        <div v-if="dim === 'byTactic' && s?.bkt" class="card2">
          <h2>Mức thành thạo theo mô hình BKT</h2>
          <p class="sub">P(L): xác suất người chơi đã nắm vững nhóm thủ đoạn, cập nhật sau mỗi câu. Đạt thành thạo khi P(L) ≥ 95%.</p>
          <p v-if="s.bktParams" class="sub params">
            Tham số đang dùng: P(L0) = {{ dec(s.bktParams.L0) }}, P(T) = {{ dec(s.bktParams.T) }}, P(S) = {{ dec(s.bktParams.S) }}, P(G) = {{ dec(s.bktParams.G) }}.
            <template v-if="s.bktParams.fitted">Ước lượng từ {{ s.bktParams.answers }} câu trả lời ({{ s.bktParams.seqs }} chuỗi người × nhóm) bằng cực đại hóa likelihood; log-likelihood {{ dec(s.bktParams.ll, 1) }} so với {{ dec(s.bktParams.llDefault, 1) }} của bộ khởi đầu. Game tự dùng bộ này.</template>
            <template v-else>Chưa đủ dữ liệu để ước lượng (cần ít nhất 300 câu và 20 chuỗi, hiện có {{ s.bktParams.answers }} câu, {{ s.bktParams.seqs }} chuỗi), đang dùng bộ khởi đầu.</template>
          </p>
          <div class="scroll">
            <table>
              <thead><tr><th>Nhóm thủ đoạn</th><th>Người đã luyện</th><th>Số câu</th><th>P(L) trung bình</th><th>Đạt thành thạo</th><th>Số câu để thành thạo (trung vị)</th></tr></thead>
              <tbody><tr v-for="b in s.bkt" :key="b.tactic"><td>{{ b.label }}</td><td>{{ b.players }}</td><td>{{ b.answers }}</td><td><span class="bar"><i :style="{ width: pct(b.meanL) }" /></span>{{ pct(b.meanL) }}</td><td>{{ b.mastered }} / {{ b.players }}</td><td>{{ b.toMaster ?? '–' }}</td></tr></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Câu hỏi -->
      <section v-show="tab === 'cau'">
        <div class="card2"><h2>Độ khó × độ phân biệt</h2><p class="sub">Mỗi chấm là một câu (≥ 5 lượt). Câu tốt nằm giữa trục ngang và cao trên trục dọc.</p>
          <AdminChart type="scatter" :points="scatter" :x-min="0" :x-max="1" :y-min="-1" :y-max="1" :ref0="0" x-title="Độ khó p (tỉ lệ đúng)" y-title="Độ phân biệt" :xfmt="(v: number) => Math.round(v * 100) + '%'" :fmt="(v: number) => v.toFixed(2)" /></div>
        <p class="sub">Ngân hàng có {{ BANK_ALL.length }} câu, {{ (s?.items ?? []).length }} câu đã có lượt chơi.
          <select v-model="itemFilter"><option value="all">Tất cả</option><option value="played">Đã có lượt chơi</option><option value="unplayed">Chưa ai chơi</option></select></p>
        <div class="scroll">
          <table>
            <thead><tr>
              <th v-for="c in [['item', 'Câu'], ['kind', 'Dạng'], ['n', 'Lượt'], ['p', 'Độ khó p'], ['disc', 'Phân biệt'], ['rt', 'Thời gian'], ['flag', 'Cảnh báo']]" :key="c[0]" class="sortable" @click="sortBy(c[0]!)">{{ c[1] }}<span v-if="sortKey === c[0]">{{ sortDir > 0 ? ' ▲' : ' ▼' }}</span></th>
            </tr></thead>
            <tbody><tr v-for="i in itemRows" :key="i.item"><td><button class="ilink mono" @click="openItem(i)">{{ i.item }}</button></td><td>{{ i.kind }}</td><td>{{ i.n }}</td><td>{{ pct(i.p) }}</td><td>{{ dec(i.disc) }}</td><td>{{ sec(i.rt) }}</td><td><span v-if="i.flag" class="chip">{{ i.flag }}</span></td></tr></tbody>
          </table>
        </div>
      </section>

      <!-- Người chơi -->
      <section v-show="tab === 'nguoi'">
        <p class="sub">Mã ẩn danh, không có tên hay số điện thoại. Hiện tối đa 300 người chơi nhiều nhất; đủ danh sách trong file xuất.</p>
        <div class="scroll">
          <table>
            <thead><tr><th>Mã</th><th>Tuổi</th><th>Số câu</th><th>Đúng</th><th>H</th><th>F</th><th>d′</th><th>c</th><th>Tiến bộ</th><th>Thời gian</th><th>Lượt</th><th>Ngày</th></tr></thead>
            <tbody><tr v-for="p in s.people" :key="p.player"><td class="mono">{{ p.player }}</td><td>{{ AGE[p.age] ?? '–' }}</td><td>{{ p.n }}</td><td>{{ pct(p.acc) }}</td><td>{{ pct(p.hitRate) }}</td><td>{{ pct(p.faRate) }}</td><td>{{ dec(p.dprime) }}</td><td>{{ dec(p.c) }}</td><td>{{ p.learnGain == null ? '–' : (p.learnGain > 0 ? '+' : '') + pct(p.learnGain) }}</td><td>{{ sec(p.rtMed) }}</td><td>{{ p.sessions }}</td><td>{{ p.days }}</td></tr></tbody>
          </table>
        </div>
      </section>

      <!-- Thực nghiệm -->
      <section v-show="tab === 'tn'">
        <p v-if="!x?.counts.joined" class="empty">Chưa có người tham gia. Tạo buổi và in mã ở trang Buổi thực nghiệm, học sinh mở /thuc-nghiem và nhập mã.</p>
        <template v-else>
          <div class="tiles">
            <div class="tile"><small>Đã vào</small><b>{{ x.counts.joined }}</b><span>{{ x.counts.game }} trò chơi · {{ x.counts.doc }} đọc tài liệu</span></div>
            <div v-for="ph in ['pre', 'post1', 'post2']" :key="ph" class="tile"><small>{{ PH[ph] }}</small><b>{{ x.counts[ph] }}</b><span>người đã làm</span></div>
          </div>
          <div class="card2"><h2>d′ trung bình theo lần đo</h2><p class="sub">Khả năng phân biệt lừa/thật của hai nhóm (cao hơn là tốt)</p>
            <AdminChart type="line" :labels="['Đo trước', 'Ngay sau', 'Sau 2 tuần']" :series="dChart" />
          </div>
          <div class="scroll"><table>
            <thead><tr><th>Nhóm</th><th>Lần đo</th><th>n</th><th>d′ (SD)</th><th>c (SD)</th><th>Đúng</th><th>H</th><th>F</th></tr></thead>
            <tbody><tr v-for="c in x.cells" :key="c.group + c.phase"><td>{{ GR[c.group] }}</td><td>{{ PH[c.phase] }}</td><td>{{ c.n }}</td><td>{{ dec(c.d) }} ({{ dec(c.dSd) }})</td><td>{{ dec(c.c) }} ({{ dec(c.cSd) }})</td><td>{{ pct(c.acc) }}</td><td>{{ pct(c.hit) }}</td><td>{{ pct(c.fa) }}</td></tr></tbody>
          </table></div>
          <div class="card2"><h2>Kiểm định</h2><p class="sub">Welch t-test giữa hai nhóm, t-test cặp trong từng nhóm so với đo trước. d: hệ số ảnh hưởng Cohen. Phân tích chính (ANOVA hỗn hợp) chạy trong SPSS bằng file xuất "Thực nghiệm".</p>
            <ul class="tests">
              <li v-for="b in x.between" :key="'b' + b.phase"><b>{{ PH[b.phase] }}, trò chơi so với đọc tài liệu.</b> d′: {{ tt(b.d) }}. c: {{ tt(b.c) }}.</li>
              <li v-for="g in x.gain" :key="'g' + g.phase"><b>Mức tăng d′ (từ đo trước tới {{ PH[g.phase].toLowerCase() }}), so hai nhóm.</b> {{ tt(g.d) }}.</li>
              <li v-for="w in x.within" :key="'w' + w.group + w.phase"><b>{{ GR[w.group] }}: đo trước → {{ PH[w.phase].toLowerCase() }}.</b> d′ tăng {{ dec(w.d?.gain) }}: {{ tt(w.d) }}. c: {{ tt(w.c) }}.</li>
            </ul>
          </div>
          <div class="scroll"><table>
            <thead><tr><th>Mã</th><th>Nhóm</th><th>Tuổi</th><th>d′ trước</th><th>d′ ngay sau</th><th>d′ 2 tuần</th><th>c trước</th><th>c ngay sau</th><th>Phút can thiệp</th></tr></thead>
            <tbody><tr v-for="p in x.people" :key="p.code"><td>{{ p.code }}</td><td>{{ GR[p.group] ?? '–' }}</td><td>{{ AGE[p.age] ?? '–' }}</td><td>{{ dec(p.d_pre) }}</td><td>{{ dec(p.d_post1) }}</td><td>{{ dec(p.d_post2) }}</td><td>{{ dec(p.c_pre) }}</td><td>{{ dec(p.c_post1) }}</td><td>{{ dec(p.group === 'doc' ? p.readMin : p.playMin, 0) }}</td></tr></tbody>
          </table></div>
        </template>
      </section>

      <!-- Khảo sát -->
      <section v-show="tab === 'ks'">
        <p v-if="!sv?.n" class="empty">Chưa có phiếu nào. Link phiếu: /khao-sat</p>
        <template v-else>
          <div class="tiles"><div class="tile"><small>Số phiếu</small><b>{{ sv.n }}</b><span>ẩn danh</span></div>
            <div v-for="sc in sv.scales" :key="sc.id" class="tile"><small>{{ sc.id }}: {{ sc.t }}</small><b>{{ dec(sc.mean) }}</b><span>SD {{ dec(sc.sd) }} · α {{ dec(sc.alpha) }}</span></div></div>
          <div v-for="f in sv.freq" :key="f.id" class="card2"><h2>{{ f.t }}</h2>
            <table><tbody><tr v-for="o in f.rows" :key="o.label"><td>{{ o.label }}</td><td>{{ o.n }}</td><td><span class="bar"><i :style="{ width: pct(o.n / sv.n) }" /></span>{{ pct(o.n / sv.n) }}</td></tr></tbody></table>
          </div>
          <div class="scroll"><table>
            <thead><tr><th>Câu</th><th>Nội dung</th><th>Trung bình</th><th>SD</th></tr></thead>
            <tbody><tr v-for="it in sv.items" :key="it.id"><td>{{ it.id }}</td><td class="wrap">{{ it.t }}</td><td>{{ dec(it.mean) }}</td><td>{{ dec(it.sd) }}</td></tr></tbody>
          </table></div>
          <div class="card2"><h2>Tương quan Pearson giữa các nhóm</h2>
            <table><thead><tr><th /><th v-for="i in sv.corr.ids" :key="i">{{ i }}</th></tr></thead>
              <tbody><tr v-for="(row, a) in sv.corr.m" :key="a"><th>{{ sv.corr.ids[a] }}</th><td v-for="(v, b) in row" :key="b">{{ dec(v) }}</td></tr></tbody></table>
          </div>
          <div v-for="o in sv.open" :key="o.id" class="card2"><h2>{{ o.id }}: {{ o.t }}</h2><p class="sub">{{ o.answers.length }} câu trả lời gần nhất</p>
            <ul class="answers"><li v-for="(a, i) in o.answers" :key="i">{{ a }}</li></ul>
          </div>
        </template>
      </section>

      <!-- Mô phỏng -->
      <section v-show="tab === 'mp'">
        <div class="card2"><h2>Mô phỏng người học ảo</h2>
          <p class="sub">So sánh ba cách chọn tình huống (cố định, ngẫu nhiên, thích ứng theo BKT) trên cùng một nhóm người học ảo, với nhiều kịch bản để phân tích độ nhạy. Bản chính thức: <code>npm run mo-phong</code> (2.000 người, ghi docs/mo-phong/ket-qua.csv).</p>
          <label class="simn">Số người học ảo <input v-model.number="simN" type="number" min="50" max="5000" step="50"></label>
          <button class="btn small" :disabled="simBusy" @click="runSim">{{ simBusy ? 'Đang chạy…' : 'Chạy mô phỏng' }}</button>
        </div>
        <div v-if="sim" class="scroll"><table>
          <thead><tr><th>Kịch bản</th><th>Cách chọn</th><th>Số câu tới khi nắm đủ (TB)</th><th>Trung vị</th><th>BKT báo thành thạo sau</th><th>Đã nắm sau 30 câu</th><th>d′ sau 30 câu</th><th>F sau 30 câu</th></tr></thead>
          <tbody><template v-for="row in sim.rows" :key="row.id"><tr v-for="(v, p) in row.res" :key="row.id + p" :class="{ best: p === 'adaptive' }"><td>{{ p === 'fixed' ? row.t : '' }}</td><td>{{ sim.label[p] }}</td><td>{{ dec(v.toTrueMean, 1) }}</td><td>{{ v.toTrueMedian }}</td><td>{{ dec(v.toEstMean, 1) }}</td><td>{{ pct(v.knownAtBudget) }}</td><td>{{ dec(v.dAtBudget) }}</td><td>{{ pct(v.faAtBudget) }}</td></tr></template></tbody>
        </table></div>
      </section>

      <!-- Xuất -->
      <section v-show="tab === 'xuat'">
        <div class="exports">
          <div v-for="e in EXPORTS" :key="e.id" class="card2 ex">
            <h2>{{ e.t }}</h2><p class="sub">{{ e.d }}</p>
            <div class="row"><a class="btn small" :href="`/api/admin/export?dang=${e.id}&dinh-dang=sav`">SPSS (.sav)</a><a class="btn ghost small" :href="`/api/admin/export?dang=${e.id}&dinh-dang=csv`">CSV</a></div>
          </div>
        </div>
        <div class="card2 howto">
          <h2>Mở trong SPSS 27</h2>
          <p class="sub">File › Open › Data… chọn file .sav. Tên biến, nhãn tiếng Việt, nhãn giá trị (vd. Nhóm tuổi 3 = 18–59) và thang đo (định danh / thứ bậc / tỉ lệ) đã có sẵn, không cần khai báo lại. Ô trống là giá trị thiếu (system-missing).</p>
          <p class="sub">d′ và c dùng hiệu chỉnh log-linear (Hautus, 1995): H = (hit + 0,5) / (số lừa + 1), F = (FA + 0,5) / (số thật + 1).</p>
        </div>
      </section>
    </template>

    <Transition name="sheet-up">
      <div v-if="detail" class="overlay" @click.self="detail = null">
        <article class="sheet" role="dialog" aria-modal="true" :aria-label="`Nội dung câu ${detail.row.item}`">
          <header class="sh-head">
            <div><b class="mono">{{ detail.row.item }}</b><small>{{ KIND_NAME[detail.row.kind] ?? detail.row.kind }}<template v-if="detail.it?.cat"> · {{ detail.it.cat }}</template><template v-if="(detail.it as any)?.src"> · Bản án {{ (detail.it as any).src }}</template></small></div>
            <button class="btn ghost small" @click="detail = null">Đóng</button>
          </header>
          <div class="chips">
            <span v-if="typeof (detail.it?.scam ?? detail.row.scam) === 'boolean'" class="chip2" :class="(detail.it?.scam ?? detail.row.scam) ? 'bad' : 'ok'">{{ (detail.it?.scam ?? detail.row.scam) ? 'Lừa đảo' : 'Tình huống thật' }}</span>
            <span class="chip2">Độ khó p {{ pct(detail.row.p) }}</span><span class="chip2">Phân biệt {{ dec(detail.row.disc) }}</span><span class="chip2">{{ detail.row.n }} lượt</span>
          </div>
          <p v-if="detail.row.item.startsWith('domain:')" class="sub">Mini game Gác cổng: người chơi xem tên miền <b class="mono">{{ detail.row.item.slice(7) }}</b> và chọn mở cổng hoặc chặn.</p>
          <template v-else-if="detail.it">
            <p v-if="isTemplate(detail.row.item)" class="note">Câu sinh từ khuôn: tên, số tiền, đường link thay đổi theo từng người chơi. Dưới đây là một biến thể mẫu.</p>
            <p v-if="detail.it.ctx" class="sub">{{ detail.it.ctx }}</p>
            <p v-if="detail.it.prompt" class="q">{{ detail.it.prompt }}</p>
            <div v-if="detail.it.message" class="msg">
              <small>{{ [detail.it.channel, detail.it.sender ?? detail.it.from, detail.it.subject].filter(Boolean).join(' · ') }}</small>
              <p>{{ detail.it.message }}</p>
            </div>
            <ul v-if="detail.it.cues?.length" class="cues"><li v-for="(c, k) in detail.it.cues" :key="k"><b>“{{ detail.it.message?.slice(c.start, c.end) }}”</b> {{ c.why }}</li></ul>
            <ol v-if="detail.it.kind === 'choice' && detail.it.options" class="opts"><li v-for="(o, k) in detail.it.options" :key="k" :class="{ right: k === detail.it.answer }">{{ o }}</li></ol>
            <ol v-if="detail.it.kind === 'order' && detail.it.steps" class="opts"><li v-for="k in (detail.it.answer as number[])" :key="k">{{ detail.it.steps[k] }}</li></ol>
            <p v-if="detail.it.intro" class="sub">{{ detail.it.intro }}</p>
            <div v-if="(detail.it.kind === 'call' || detail.it.kind === 'branch') && detail.it.steps" class="turns">
              <div v-for="(st, k) in detail.it.steps" :key="k" class="turn">
                <small>{{ detail.it.kind === 'branch' ? `Bước ${k}` : `Lượt ${k + 1}` }}<template v-if="st.sender || detail.it.caller"> · {{ st.sender ?? detail.it.caller?.name }}</template></small>
                <p class="q">“{{ st.say }}”</p>
                <ul class="opts"><li v-for="(c, j) in st.choices" :key="j" :class="{ right: c.good === true, wrong: c.good === false }">{{ c.t }}<template v-if="c.to != null"> → bước {{ c.to }}</template><em v-if="c.fb"> — {{ c.fb }}</em></li></ul>
              </div>
            </div>
            <p v-if="detail.it.feedback" class="fbk"><b>Giải thích:</b> {{ detail.it.feedback }}</p>
            <p v-if="detail.it.source" class="sub">Nguồn: {{ detail.it.source }}</p>
          </template>
          <p v-else class="sub">Không tìm thấy nội dung cho mã này (câu cũ đã bị đổi mã hoặc xóa khỏi bộ đề).</p>
        </article>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.admin { --series-1: #2a78d6; --series-2: #eb6834; max-width: 1080px; margin: 0 auto; padding: 24px 16px 60px; }
.login { max-width: 340px; margin: 12vh auto 0; display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; }
.login label { align-self: stretch; text-align: left; display: flex; flex-direction: column; gap: 6px; font-weight: 800; }
.login input { padding: 12px 14px; border-radius: 14px; border: 2px solid var(--border); font: inherit; background: var(--card); }
.err { margin: 0; color: var(--red-ink); }
.top { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.top div { flex: 1; } .top h1 { font-size: calc(24px * var(--k)); margin: 0; } .top small { color: var(--muted); }
.small { width: auto; min-height: 40px; padding: 0 14px; white-space: nowrap; font-size: calc(13px * var(--k)); text-decoration: none; display: inline-flex; align-items: center; }
.tabs { display: flex; gap: 6px; overflow-x: auto; margin-bottom: 16px; padding-bottom: 2px; }
.tabs button, .seg button { flex: none; border: 2px solid var(--border); background: var(--card); border-radius: 12px; padding: 8px 14px; font-weight: 800; cursor: pointer; color: var(--muted); }
.tabs button.on, .seg button.on { border-color: var(--brand); background: var(--brand-soft); color: var(--brand); }
.tests { margin: 0; padding-left: 1.2em; display: grid; gap: 8px; font-size: calc(14px * var(--k)); }
.answers { margin: 0; padding-left: 1.2em; display: grid; gap: 6px; max-height: 320px; overflow-y: auto; }
td.wrap { white-space: normal; min-width: 280px; }
.simn { display: inline-flex; align-items: center; gap: 8px; margin-right: 12px; font-weight: 700; }
.simn input { width: 90px; padding: 6px 8px; border-radius: 10px; border: 2px solid var(--border); background: var(--surface); color: var(--text); font: inherit; }
tr.best td { background: var(--brand-soft); }
.seg { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.empty { padding: 14px; border-radius: 14px; background: var(--brand-soft); color: var(--brand); }
.tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; margin-bottom: 16px; }
.tile { background: var(--card); border: 2px solid var(--border); border-radius: 16px; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px; }
.tile small { color: var(--muted); font-weight: 800; font-size: calc(12px * var(--k)); }
.tile b { font-size: calc(26px * var(--k)); color: var(--heading); font-variant-numeric: tabular-nums; }
.tile span { color: var(--muted); font-size: calc(12px * var(--k)); }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 12px; }
@media (max-width: 520px) { .cards { grid-template-columns: 1fr; } }
.card2 { background: var(--card); border: 2px solid var(--border); border-radius: 16px; padding: 14px 16px; margin-bottom: 12px; min-width: 0; }
.card2 h2 { font-size: calc(17px * var(--k)); margin: 0; }
.sub { color: var(--muted); font-size: calc(13px * var(--k)); margin: 4px 0 10px; }
.scroll { overflow-x: auto; background: var(--card); border: 2px solid var(--border); border-radius: 16px; margin-bottom: 12px; }
table { width: 100%; border-collapse: collapse; font-size: calc(13px * var(--k)); font-variant-numeric: tabular-nums; }
th, td { padding: 9px 12px; text-align: left; white-space: nowrap; border-bottom: 1px solid var(--border); }
th { color: var(--muted); font-size: calc(12px * var(--k)); text-transform: uppercase; letter-spacing: 0.3px; position: sticky; top: 0; background: var(--card); }
.sortable { cursor: pointer; user-select: none; }
.mono { font-family: ui-monospace, Menlo, monospace; font-size: 12px; }
.bar { display: inline-block; width: 60px; height: 8px; border-radius: 4px; background: var(--locked); margin-right: 8px; vertical-align: middle; overflow: hidden; }
.bar i { display: block; height: 100%; background: var(--series-1); border-radius: 4px; }
.chip { display: inline-block; padding: 2px 10px; border-radius: 999px; background: var(--red-soft); color: var(--red-ink); font-weight: 800; font-size: 12px; }
.exports { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
.ex { display: flex; flex-direction: column; } .ex .sub { flex: 1; }
.row { display: flex; gap: 8px; }
.howto .sub { margin-bottom: 6px; }

.ilink { border: 0; background: none; padding: 0; color: var(--brand); cursor: pointer; text-decoration: underline; text-underline-offset: 3px; text-align: left; }
.overlay { position: fixed; inset: 0; z-index: 40; background: rgba(5, 15, 18, 0.55); display: flex; align-items: flex-end; justify-content: center; }
.sheet { width: min(720px, 100%); max-height: 86vh; overflow-y: auto; background: var(--card); border-radius: 22px 22px 0 0; padding: 18px 18px max(22px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; }
@media (min-width: 760px) { .overlay { align-items: center; } .sheet { border-radius: 22px; } }
.sh-head { display: flex; align-items: flex-start; gap: 10px; } .sh-head div { flex: 1; display: flex; flex-direction: column; gap: 2px; } .sh-head small { color: var(--muted); }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip2 { padding: 3px 10px; border-radius: 999px; background: var(--surface); color: var(--muted); font-size: 12px; font-weight: 800; }
.chip2.bad { background: var(--red-soft); color: var(--red-ink); } .chip2.ok { background: var(--brand-soft); color: var(--brand); }
.note { margin: 0; padding: 8px 12px; border-radius: 12px; background: var(--surface); color: var(--text); font-size: 13px; font-weight: 600; }
.q { margin: 0; color: var(--heading); font-weight: 800; }
.msg { border: 2px solid var(--border); border-radius: 14px; padding: 10px 12px; background: var(--surface); } .msg small { color: var(--muted); } .msg p { margin: 4px 0 0; white-space: pre-line; font-weight: 600; }
.cues { margin: 0; padding-left: 18px; font-size: 14px; } .cues li { margin: 4px 0; font-weight: 600; } .cues b { color: var(--red-ink); }
.opts { margin: 0; padding-left: 22px; font-size: 14px; font-weight: 600; } .opts li { margin: 4px 0; }
.opts li.right { color: var(--green); font-weight: 900; } .opts li.right::after { content: ' ✓'; } .opts li.wrong { color: var(--red-ink); } .opts em { color: var(--muted); font-style: normal; font-weight: 600; }
.turns { display: flex; flex-direction: column; gap: 10px; } .turn { border-left: 3px solid var(--border); padding-left: 10px; } .turn small { color: var(--muted); }
.fbk { margin: 0; font-weight: 600; }
.sheet-up-enter-active, .sheet-up-leave-active { transition: opacity 240ms cubic-bezier(0.22, 1, 0.36, 1); }
.sheet-up-enter-active .sheet, .sheet-up-leave-active .sheet { transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1); }
.sheet-up-enter-from, .sheet-up-leave-to { opacity: 0; }
.sheet-up-enter-from .sheet, .sheet-up-leave-to .sheet { transform: translateY(40px); }
</style>
