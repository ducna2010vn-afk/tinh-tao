<script setup lang="ts">
import type { Item } from '~/utils/course'
import { AGE_CODE, AGE_LABEL, KIND_LABEL } from '~/utils/bkt.js'
import { sectionsOf, LIKERT, isKt, PHASES, PHASE_NAME, type Q } from '~/data/pretest'
useOldLook()
const s = ref<any>(null)
const password = ref('')
const error = ref('')
const busy = ref(false)
const loadedAt = ref('')
async function load() {
  try { s.value = await $fetch('/api/admin/stats'); loadedAt.value = new Date().toLocaleTimeString('vi-VN') }
  catch (e: any) { s.value = null; if (e?.statusCode !== 401) error.value = e?.data?.message ?? 'Không tải được dữ liệu' }
}
async function login() {
  busy.value = true; error.value = ''
  try { await $fetch('/api/admin/login', { method: 'POST', body: { password: password.value } }); password.value = ''; await load() }
  catch (e: any) { error.value = e?.data?.message ?? 'Đăng nhập thất bại' } finally { busy.value = false }
}
async function logout() { await $fetch('/api/admin/logout', { method: 'POST' }); s.value = null }
onMounted(load)

const pct = (v: number | null | undefined) => v == null ? '–' : Math.round(v * 100) + '%'
const dec = (v: number | null | undefined, k = 2) => v == null ? '–' : v.toFixed(k)
const sec = (ms: number | null | undefined) => ms == null ? '–' : (ms / 1000).toFixed(1) + ' s'
const ageName = (a: any): string | undefined => (AGE_LABEL as any)[(AGE_CODE as any)[a] ?? a]

const TABS = [{ id: 'tong', t: 'Tổng quan' }, { id: 'nhom', t: 'So sánh nhóm' }, { id: 'cau', t: 'Câu hỏi' }, { id: 'nguoi', t: 'Người chơi' }, { id: 'pt', t: 'Pre / Mid / Post' }, { id: 'sus', t: 'SUS' }, { id: 'mp', t: 'Mô phỏng' }, { id: 'xuat', t: 'Xuất dữ liệu' }, { id: 'gt', t: 'Giải thích' }]
const tab = ref('tong')

const tiles = computed(() => s.value && [
  { v: s.value.players, t: 'Người chơi', d: `${s.value.returning} người quay lại ≥ 2 ngày` },
  { v: s.value.decisions, t: 'Quyết định', d: `${dec(s.value.perPlayer, 1)} / người` },
  { v: s.value.sessions, t: 'Lượt chơi', d: `trung vị ${dec(s.value.sessionMin, 1)} phút` },
  { v: pct(s.value.overall.acc), t: 'Tỉ lệ đúng', d: `lần đầu ${pct(s.value.first.acc)}, làm lại ${pct(s.value.retry.acc)}` },
  { v: pct(s.value.overall.hitRate), t: 'Nhận ra lừa đảo (H)', d: `${s.value.overall.hits}/${s.value.overall.nScam} tình huống lừa` },
  { v: pct(s.value.overall.faRate), t: 'Nghi nhầm tin thật (F)', d: `${s.value.overall.fas}/${s.value.overall.nReal} tình huống thật` },
  { v: dec(s.value.overall.d), t: 'd′ – khả năng phân biệt', d: '0 = đoán mò; > 1 là tốt' },
  { v: dec(s.value.overall.c), t: 'c – xu hướng', d: 'âm: đa nghi; dương: dễ tin' },
  { v: sec(s.value.rtMed), t: 'Thời gian phản hồi', d: 'trung vị mỗi quyết định' },
  { v: pct(s.value.lessonWin), t: 'Hoàn thành bài', d: `bỏ dở ${pct(s.value.quitRate)} lượt` },
  { v: s.value.calls ? pct(s.value.timeouts / s.value.calls) : '–', t: 'Hết giờ ở cuộc gọi', d: `${s.value.timeouts} lần` },
  { v: s.value.help.n, t: 'Hỏi người thân', d: `đúng khi có lời khuyên ${pct(s.value.help.withAdvice.acc)}` },
])

const DIMS = [{ id: 'byAge', t: 'Nhóm tuổi' }, { id: 'byChapter', t: 'Chương' }, { id: 'byKind', t: 'Dạng câu' }, { id: 'byMode', t: 'Chế độ' }, { id: 'byDiff', t: 'Độ khó' }, { id: 'byScam', t: 'Loại tình huống' }, { id: 'byTactic', t: 'Nhóm thủ đoạn' }, { id: 'byChannel', t: 'Kênh tiếp xúc' }]
const dim = ref('byAge')
const groups = computed(() => (s.value?.[dim.value] ?? []).map((g: any) => ({ ...g, label: dim.value === 'byAge' ? ageName(g.key) ?? g.key : dim.value === 'byDiff' ? 'Mức ' + g.key : g.label })))

const sortKey = ref('p'), sortDir = ref(1)
const BANK_ALL = computed<any[]>(() => (s.value as any)?.bank ?? [])
const itemFilter = ref<'all' | 'played' | 'unplayed'>('all')
const mergedItems = computed(() => {
  const played = new Map((s.value?.items ?? []).map((i: any) => [i.item, i]))
  const rows = [...played.values(), ...BANK_ALL.value.filter(b => !played.has(b.item)).map(b => ({ ...b, n: 0, flag: '' }))]
  return itemFilter.value === 'all' ? rows : rows.filter((r: any) => itemFilter.value === 'played' ? r.n > 0 : !r.n)
})
const itemRows = computed(() => [...mergedItems.value].sort((a: any, b: any) => ((a[sortKey.value] ?? -1) > (b[sortKey.value] ?? -1) ? 1 : -1) * sortDir.value))
function sortBy(k: string) { if (sortKey.value === k) sortDir.value *= -1; else { sortKey.value = k; sortDir.value = 1 } }
const detail = ref<{ row: any; it: Item | null } | null>(null)
async function openItem(row: any) { detail.value = { row, it: await $fetch<any>('/api/admin/item', { query: { id: row.item } }).catch(() => null) } }
const isTemplate = (id: string) => !/^(Q\d|C\d|boss|nhanh-|kb)/.test(id) && !id.startsWith("domain:")
const scatter = computed(() => (s.value?.items ?? []).filter((i: any) => i.disc != null && i.n >= 5).map((i: any) => ({ x: i.p, y: i.disc, label: i.item })))

const sim = ref<any>(null), simN = ref(500), simBusy = ref(false)
async function runSim() {
  simBusy.value = true
  const { sensitivity, simulate, LEARNER, POLICY_LABEL } = await import('~/utils/simulate.js')
  await new Promise(r => setTimeout(r, 30))
  const rows = sensitivity({ n: simN.value })
  const p = s.value?.bktParams
  if (p?.fitted) {
    const near = (v: number) => [Math.max(0.01, v * 0.5), Math.min(0.95, v * 1.5)]
    rows.unshift({ id: 'fit', t: 'Theo tham số ước lượng từ dữ liệu thật', res: simulate({ n: simN.value, range: { ...LEARNER, L0: near(p.L0), T: near(p.T), S: near(p.S), G: near(p.G) }, sys: { mastered: 0.95, ...p } }) })
  }
  sim.value = { rows, label: POLICY_LABEL }
  simBusy.value = false
}

const pt = ref<{ rows: any[]; stats: any } | null>(null)
async function loadPt() { pt.value = await $fetch<any>('/api/admin/pretest').catch(() => null) }
watch(tab, t => { if (t === 'pt' && !pt.value) loadPt() })
const sus = ref<any>(null)
async function loadSus() { sus.value = await $fetch<any>('/api/admin/sus').catch(() => null) }
watch(tab, t => { if (t === 'sus' && !sus.value) loadSus() })
const SUS_SHORT = ['Muốn dùng thường xuyên', 'Phức tạp không cần thiết (nghịch)', 'Dễ sử dụng', 'Cần người hỗ trợ (nghịch)', 'Chức năng gắn kết', 'Không nhất quán (nghịch)', 'Mọi người học nhanh', 'Rườm rà (nghịch)', 'Tự tin khi dùng', 'Cần học nhiều trước (nghịch)']
const ptQ = ref(''), ptStatus = ref<'all' | 'done' | 'todo' | 'mid' | 'post'>('all'), ptDir = ref(-1), ptPage = ref(0)
const PT_PER = 50
const ptDone = computed(() => (pt.value?.rows ?? []).filter(r => r.pre))
const ptTiles = computed(() => {
  const st = pt.value?.stats, n = st?.n
  if (!n) return []
  const kt = (ph: string) => st.desc[0][ph]
  return [
    { t: 'Tài khoản', v: n.accounts, d: `${n.research} đang tham gia nghiên cứu` },
    { t: 'Đã làm Pre-test', v: n.pre, d: `điểm TB ${dec(kt('pre').mean, 1)} / 15` },
    { t: 'Đã làm Mid-test', v: n.mid, d: `tới hạn ${n.midDue}, đang trễ ${n.midLate}` },
    { t: 'Đã làm Post-test', v: n.post, d: `tới hạn ${n.postDue}, đang trễ ${n.postLate}` },
    { t: 'Đủ cả ba lần', v: n.all3, d: 'dùng cho ANOVA đo lặp' },
    { t: 'Pre → Mid', v: st.gaps.mid.n ? dec(st.gaps.mid.median, 1) + ' ngày' : '–', d: 'trung vị, hẹn 7 ngày' },
    { t: 'Pre → Post', v: st.gaps.post.n ? dec(st.gaps.post.median, 1) + ' ngày' : '–', d: 'trung vị, hẹn 14 ngày' },
  ]
})
const fp = (p: number | null | undefined) => p == null ? '–' : p < 0.001 ? '< 0.001' : p.toFixed(3)
const star = (p: number | null | undefined) => p == null ? '' : p < 0.001 ? '***' : p < 0.01 ? '**' : p < 0.05 ? '*' : ''
const ptMeans = computed(() => {
  const d = pt.value?.stats?.desc ?? []
  return { kt: d.slice(0, 1).map((x: any) => ({ name: 'Kiến thức', values: PHASES.map(ph => x[ph].mean) })), cap: d.slice(1).map((x: any) => ({ name: x.k, values: PHASES.map(ph => x[ph].mean) })) }
})
const ptDist = computed(() => PHASES.map(p => ({ name: PHASE_NAME[p], values: Array.from({ length: 16 }, (_, k) => ptDone.value.filter(r => r[p]?.correct === k).length) })))
const ptRows = computed(() => {
  const q = ptQ.value.trim().toLowerCase()
  return (pt.value?.rows ?? [])
    .filter(r => !q || [r.name, r.email, r.uid].some(x => String(x ?? '').toLowerCase().includes(q)))
    .filter(r => ptStatus.value === 'all' || (ptStatus.value === 'done' ? r.pre : ptStatus.value === 'todo' ? !r.pre : r[ptStatus.value]))
    .sort((a, b) => String(a.pre?.submittedAt ?? '').localeCompare(String(b.pre?.submittedAt ?? '')) * ptDir.value)
})
watch([ptQ, ptStatus], () => (ptPage.value = 0))
const ptPages = computed(() => Math.max(1, Math.ceil(ptRows.value.length / PT_PER)))
const ptShown = computed(() => ptRows.value.slice(ptPage.value * PT_PER, (ptPage.value + 1) * PT_PER))
const when = (iso?: string | null) => iso ? new Date(iso).toLocaleString('vi-VN') : '–'
const ptOne = ref<any>(null)
async function openPt(uid: string) { ptOne.value = await $fetch(`/api/admin/pretest/${encodeURIComponent(uid)}`).catch(() => null) }
const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') detail.value = ptOne.value = null }
onMounted(() => addEventListener('keydown', onEsc))
onUnmounted(() => removeEventListener('keydown', onEsc))
const ansText = (q: Q, likert: boolean | undefined, v: any) => v == null ? '–'
  : likert ? `${v}. ${LIKERT[v - 1]}` : (Array.isArray(v) ? v : [v]).map(x => `${x}. ${q.options?.find(o => o.v === x)?.t ?? ''}`).join(' | ')
const PT_GROUPS = ['TT', 'TX', 'NT', 'AWA', 'DET', 'RES', 'PRE', 'KT', 'choi']
const ptUrl = (fmt: string, extra = '') => `/api/admin/export?dang=pre-test&dinh-dang=${fmt}${extra}`
const EXPORTS = [
  { id: 'quyet-dinh', t: 'Từng quyết định', d: 'Mỗi dòng một câu trả lời: người chơi, tuổi, chương, dạng câu, lừa/thật, đúng/sai, mã SDT (Hit/Miss/FA/CR), thời gian, lần thử, tim, chuỗi đúng, hết giờ, lời khuyên. Cột correct là giá trị gốc; phân tích thì dùng correct_fix. Dùng cho hồi quy logistic, mô hình hỗn hợp.' },
  { id: 'nguoi-choi', t: 'Theo người chơi', d: 'Mỗi dòng một người: tỉ lệ đúng, H, F, d′, c, tiến bộ đầu–cuối, thời gian, số lượt, số ngày, độ chính xác theo chương và dạng câu. Dùng cho t-test, ANOVA theo tuổi, tương quan.' },
  { id: 'cau-hoi', t: 'Phân tích câu', d: 'Mỗi dòng một câu: độ khó p, độ phân biệt (tương quan câu–tổng), thời gian, cảnh báo câu quá dễ/khó.' },
  { id: 'pre-test', t: 'Pre-test và Post-test', d: 'Mỗi tài khoản một dòng: TT, TX, NT, AWA, DET, RES, PRE, KT1–KT15 (điểm 0/1 và phương án chọn), điểm kiến thức, điểm trung bình bốn nhóm năng lực; cột _mid cho Mid-test, _post cho Post-test; cột choi_ là số liệu chơi 14 ngày sau Pre-test. Dùng cho t-test cặp trước–sau. Lọc theo nhóm biến ở trang Pre-test.' },
  { id: 'sus', t: 'Khảo sát SUS', d: 'Mỗi người chơi một dòng: SUS1–SUS10 (1–5, có nhãn giá trị), ngôn ngữ, thời điểm nộp và điểm SUS 0–100. Câu chẵn là câu nghịch, điểm đã tính đảo sẵn.' },
  { id: 'ma-tran', t: 'Ma trận đáp án', d: 'Người × câu, 1 = đúng, 0 = sai, trống = chưa gặp (lần thử đầu). Dùng cho Cronbach α / KR-20 (Analyze › Scale › Reliability) và IRT.' },
]
</script>

<template>
  <div class="admin" data-tr-dict>
    <form v-if="!s" class="login" @submit.prevent="login">
      <VetCu :size="90" />
      <h1>Quản trị CyberSafe</h1>
      <label>Mật khẩu<input v-model="password" type="password" autocomplete="current-password" required></label>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <button class="btn" :disabled="busy">Đăng nhập</button>
    </form>

    <template v-else>
      <header class="top">
        <div><h1>Dữ liệu nghiên cứu</h1><small>Cập nhật {{ loadedAt }}</small></div>
        <button class="btn ghost small" @click="load">Tải lại</button>
        <button class="btn ghost small" @click="logout">Đăng xuất</button>
      </header>
      <nav class="tabs" role="tablist">
        <button v-for="t in TABS" :key="t.id" role="tab" :aria-selected="tab === t.id" :class="{ on: tab === t.id }" @click="tab = t.id">{{ t.t }}</button>
      </nav>
      <p v-if="!s.decisions && !['mp', 'pt', 'gt', 'sus'].includes(tab)" class="empty">Chưa có dữ liệu chơi game. Chỉ người chơi từ 12 tuổi đã đồng ý ở màn chào mới gửi dữ liệu về.</p>

      <section v-show="tab === 'tong'">
        <div class="tiles">
          <div v-for="k in tiles" :key="k.t" class="tile"><small>{{ k.t }}</small><b>{{ k.v }}</b><span>{{ k.d }}</span></div>
        </div>
        <p v-if="s.notifyFix.fixed || s.notifyFix.excluded" class="sub">Trò Lướt thông báo bản cũ chấm ngược khi chạm: đã tính lại {{ s.notifyFix.fixed }} câu, loại {{ s.notifyFix.excluded }} câu không chắc. Dữ liệu gốc giữ nguyên.</p>
        <div class="cards">
          <div class="card2"><h2>Quyết định mỗi ngày</h2><p class="sub">30 ngày gần nhất</p>
            <AdminChart type="bar" :labels="s.days.map((d: any) => d.day.slice(5))" :series="[{ name: 'Quyết định', values: s.days.map((d: any) => d.n) }]" /></div>
          <div class="card2"><h2>Đường cong học</h2><p class="sub">Tỉ lệ đúng theo thứ tự quyết định của mỗi người (đường đứt: 50%)</p>
            <AdminChart type="line" :labels="s.learning.map((b: any) => `${b.from}–${b.to}`)" :series="[{ name: 'Tỉ lệ đúng', values: s.learning.map((b: any) => b.acc) }]" :y-min="0" :y-max="1" :ref0="0.5" :fmt="pct" x-title="Quyết định thứ" /></div>
          <div class="card2"><h2>d′ theo thứ tự quyết định</h2><p class="sub">Khả năng phân biệt lừa/thật có tăng khi chơi nhiều hơn? (đường đứt: 0 = đoán mò)</p>
            <AdminChart type="line" :labels="s.learning.map((b: any) => `${b.from}–${b.to}`)" :series="[{ name: 'd′', values: s.learning.map((b: any) => b.d) }]" :ref0="0" :fmt="(v: number) => v.toFixed(1)" x-title="Quyết định thứ" /></div>
          <div class="card2"><h2>Phân bố thời gian phản hồi</h2><p class="sub">Số quyết định theo khoảng giây</p>
            <AdminChart type="bar" :labels="s.rtHist.map((b: any) => b.hi == null ? `≥${b.lo}` : `${b.lo}–${b.hi}`)" :series="[{ name: 'Số quyết định', values: s.rtHist.map((b: any) => b.n) }]" x-title="giây" /></div>
        </div>
      </section>

      <section v-show="tab === 'nhom'">
        <div class="seg"><button v-for="d in DIMS" :key="d.id" :class="{ on: dim === d.id }" @click="dim = d.id">{{ d.t }}</button></div>
        <div class="card2">
          <h2>Nhận ra lừa đảo (H) và nghi nhầm tin thật (F)</h2><p class="sub">Cột xanh cao, cột cam thấp là tốt</p>
          <AdminChart type="bar" :labels="groups.map((g: any) => g.label)" :series="[{ name: 'Nhận ra lừa đảo (H)', values: groups.map((g: any) => g.hitRate) }, { name: 'Nghi nhầm tin thật (F)', values: groups.map((g: any) => g.faRate) }]" :y-min="0" :y-max="1" :fmt="pct" />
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

      <section v-show="tab === 'cau'">
        <div class="card2"><h2>Độ khó × độ phân biệt</h2><p class="sub">Mỗi chấm là một câu (≥ 5 lượt). Câu tốt nằm giữa trục ngang và cao trên trục dọc.</p>
          <AdminChart type="scatter" :points="scatter" :x-min="0" :x-max="1" :y-min="-1" :y-max="1" :ref0="0" x-title="Độ khó p (tỉ lệ đúng)" y-title="Độ phân biệt" :xfmt="pct" :fmt="(v: number) => v.toFixed(2)" /></div>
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

      <section v-show="tab === 'nguoi'">
        <p class="sub">Mã ẩn danh, không có tên hay số điện thoại. Hiện tối đa 300 người chơi nhiều nhất; đủ danh sách trong file xuất.</p>
        <div class="scroll">
          <table>
            <thead><tr><th>Mã</th><th>Tuổi</th><th>Số câu</th><th>Đúng</th><th>H</th><th>F</th><th>d′</th><th>c</th><th>Tiến bộ</th><th>Thời gian</th><th>Lượt</th><th>Ngày</th></tr></thead>
            <tbody><tr v-for="p in s.people" :key="p.player"><td class="mono">{{ p.player }}</td><td>{{ ageName(p.age) ?? '–' }}</td><td>{{ p.n }}</td><td>{{ pct(p.acc) }}</td><td>{{ pct(p.hitRate) }}</td><td>{{ pct(p.faRate) }}</td><td>{{ dec(p.dprime) }}</td><td>{{ dec(p.c) }}</td><td>{{ p.learnGain == null ? '–' : (p.learnGain > 0 ? '+' : '') + pct(p.learnGain) }}</td><td>{{ sec(p.rtMed) }}</td><td>{{ p.sessions }}</td><td>{{ p.days }}</td></tr></tbody>
          </table>
        </div>
      </section>

      <section v-show="tab === 'pt'">
        <div class="top"><div><h1>Pre-test, Mid-test, Post-test</h1><small>Mid-test mở sau 7 ngày, Post-test sau 14 ngày kể từ lúc nộp Pre-test, chỉ với tài khoản đang tham gia nghiên cứu. Thống kê chỉ tính những tài khoản này. Ba đề KT khác nhau nên chênh điểm kiến thức gồm cả chênh độ khó giữa các đề. Ý nghĩa từng số: tab Giải thích.</small></div><button class="btn ghost small" @click="loadPt">Tải lại</button></div>
        <p v-if="!pt" class="empty">Đang tải…</p>
        <template v-else>
          <div class="tiles"><div v-for="k in ptTiles" :key="k.t" class="tile"><small>{{ k.t }}</small><b>{{ k.v }}</b><span>{{ k.d }}</span></div></div>
          <div class="cards">
            <div class="card2"><h2>Phân bố điểm kiến thức (0–15)</h2>
              <AdminChart type="bar" :labels="Array.from({ length: 16 }, (_, k) => String(k))" :series="ptDist" x-title="Số câu đúng" /></div>
            <div class="card2"><h2>Điểm kiến thức trung bình qua ba lần đo</h2>
              <AdminChart type="line" :labels="PHASES.map(p => PHASE_NAME[p])" :series="ptMeans.kt" :y-min="0" :y-max="15" :fmt="(v: number) => v.toFixed(1)" /></div>
            <div class="card2"><h2>Bốn nhóm năng lực qua ba lần đo</h2>
              <AdminChart type="line" :labels="PHASES.map(p => PHASE_NAME[p])" :series="ptMeans.cap" :y-min="1" :y-max="5" :fmt="(v: number) => v.toFixed(2)" /></div>
          </div>
          <template v-if="pt.stats">
            <div class="card2"><h2>Thống kê mô tả</h2><p class="sub">n: số người làm bài đó; M: trung bình; SD: độ lệch chuẩn; Mdn: trung vị.</p>
              <div class="scroll"><table>
                <thead><tr><th>Chỉ số</th><th>Lần đo</th><th>n</th><th>M</th><th>SD</th><th>Mdn</th><th>Min–Max</th></tr></thead>
                <tbody v-for="x in pt.stats.desc" :key="x.k"><tr v-for="(ph, i) in PHASES" :key="ph"><td>{{ i ? '' : x.t }}</td><td>{{ PHASE_NAME[ph] }}</td><td>{{ x[ph].n }}</td><td>{{ dec(x[ph].mean) }}</td><td>{{ dec(x[ph].sd) }}</td><td>{{ dec(x[ph].median) }}</td><td>{{ x[ph].n ? `${dec(x[ph].min)}–${dec(x[ph].max)}` : '–' }}</td></tr></tbody>
              </table></div></div>
            <div class="card2"><h2>ANOVA đo lặp ba thời điểm</h2><p class="sub">Trên người làm đủ cả ba bài. Báo cáo p Greenhouse–Geisser khi ε &lt; 0,75 (vi phạm giả định cầu).</p>
              <div class="scroll"><table>
                <thead><tr><th>Chỉ số</th><th>n</th><th>M Pre / Mid / Post</th><th>F</th><th>p</th><th>ε (GG)</th><th>p (GG)</th><th>η²p</th></tr></thead>
                <tbody><tr v-for="a in pt.stats.anova" :key="a.k"><td>{{ a.t }}</td><template v-if="a.r"><td>{{ a.r.n }}</td><td>{{ a.r.means.map((v: number) => dec(v)).join(' / ') }}</td><td>F({{ a.r.df1 }}, {{ a.r.df2 }}) = {{ dec(a.r.F) }}</td><td>{{ fp(a.r.p) }}{{ star(a.r.p) }}</td><td>{{ dec(a.r.eps, 3) }}</td><td>{{ fp(a.r.pGG) }}{{ star(a.r.pGG) }}</td><td>{{ dec(a.r.eta, 3) }}</td></template><td v-else colspan="7" class="sub">chưa đủ dữ liệu (cần ≥ 3 người làm đủ ba bài và điểm có dao động)</td></tr></tbody>
              </table></div></div>
            <div class="card2"><h2>So sánh từng cặp lần đo</h2><p class="sub">t-test cặp và Wilcoxon có dấu trên người làm đủ hai bài. Hiệu = sau − trước. p hiệu chỉnh Bonferroni (× 3). * p &lt; 0,05; ** p &lt; 0,01; *** p &lt; 0,001 (theo p hiệu chỉnh).</p>
              <div class="scroll"><table>
                <thead><tr><th>Chỉ số</th><th>Cặp</th><th>n</th><th>M trước</th><th>M sau</th><th>Hiệu</th><th>KTC 95%</th><th>t (df)</th><th>p</th><th>p Bonf.</th><th>d</th><th>Wilcoxon z</th><th>p Bonf.</th><th>r</th></tr></thead>
                <tbody><tr v-for="c in pt.stats.pairs" :key="c.k + c.a + c.b"><td>{{ c.a === 'pre' && c.b === 'mid' ? c.t : '' }}</td><td>{{ PHASE_NAME[c.a as 'pre'] }} → {{ PHASE_NAME[c.b as 'pre'] }}</td><td>{{ c.n }}</td><td>{{ dec(c.meanA) }}</td><td>{{ dec(c.meanB) }}</td>
                  <template v-if="c.tt"><td>{{ dec(c.tt.gain) }}</td><td>[{{ dec(c.tt.ci[0]) }}; {{ dec(c.tt.ci[1]) }}]</td><td>{{ dec(c.tt.t) }} ({{ c.tt.df }})</td><td>{{ fp(c.tt.p) }}</td><td>{{ fp(c.pAdj) }}{{ star(c.pAdj) }}</td><td>{{ dec(c.tt.d) }}</td></template><td v-else colspan="6" class="sub">chưa đủ dữ liệu</td>
                  <template v-if="c.w"><td>{{ dec(c.w.z) }}</td><td>{{ fp(c.wAdj) }}{{ star(c.wAdj) }}</td><td>{{ dec(c.w.r) }}</td></template><td v-else colspan="3" class="sub">–</td></tr></tbody>
              </table></div></div>
            <div class="cards">
              <div class="card2"><h2>Độ tin cậy thang đo</h2><p class="sub">≥ 0,7 chấp nhận được, ≥ 0,8 tốt. Cần ≥ 3 người.</p>
                <div class="scroll"><table>
                  <thead><tr><th>Thang đo</th><th v-for="ph in PHASES" :key="ph">{{ PHASE_NAME[ph] }}</th></tr></thead>
                  <tbody><tr v-for="r in pt.stats.rel" :key="r.k"><td>{{ r.t }}</td><td v-for="ph in PHASES" :key="ph">{{ dec(r[ph], 3) }}</td></tr></tbody>
                </table></div></div>
              <div class="card2"><h2>Phân tích câu kiến thức</h2><p class="sub">p: tỉ lệ làm đúng; D: tương quan câu với tổng các câu còn lại. Đề mỗi lần đo khác nhau nên chỉ so trong cùng một cột.</p>
                <div class="scroll"><table>
                  <thead><tr><th>Câu</th><template v-for="ph in PHASES" :key="ph"><th>p {{ ph }}</th><th>D {{ ph }}</th></template></tr></thead>
                  <tbody><tr v-for="it in pt.stats.items" :key="it.code"><td class="mono">{{ it.code }}</td><template v-for="ph in PHASES" :key="ph"><td :class="{ no: it[ph] && (it[ph].p > 0.95 || it[ph].p < 0.2) }">{{ it[ph] ? pct(it[ph].p) : '–' }}</td><td :class="{ no: it[ph]?.disc != null && it[ph].disc < 0.2 }">{{ dec(it[ph]?.disc) }}</td></template></tr></tbody>
                </table></div></div>
            </div>
          </template>
          <div class="pt-tools">
            <input v-model="ptQ" type="search" placeholder="Tìm tên, email, mã tài khoản" aria-label="Tìm người dùng">
            <div class="seg"><button v-for="o in [['all', 'Tất cả'], ['done', 'Đã làm'], ['todo', 'Chưa làm'], ['mid', 'Có Mid-test'], ['post', 'Có Post-test']]" :key="o[0]" :class="{ on: ptStatus === o[0] }" @click="ptStatus = o[0] as any">{{ o[1] }}</button></div>
          </div>
          <div class="scroll">
            <table>
              <thead><tr><th>STT</th><th>Người dùng</th><th>Email</th><th class="sortable" @click="ptDir *= -1">Thời gian hoàn thành {{ ptDir < 0 ? '↓' : '↑' }}</th><th>Điểm</th><th>Số câu đúng</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
              <tbody><tr v-for="(r, i) in ptShown" :key="r.uid">
                <td>{{ ptPage * PT_PER + i + 1 }}</td><td>{{ r.name }}</td><td>{{ r.email }}</td><td>{{ when(r.pre?.submittedAt) }}</td>
                <td>{{ r.pre ? pct(r.pre.pct) : '–' }}</td><td>{{ r.pre ? `${r.pre.correct}/${r.pre.total}` : '–' }}</td>
                <td>{{ r.post ? 'Đã làm Post-test' : r.mid ? 'Đã làm Mid-test' : r.pre ? 'Đã làm Pre-test' : 'Chưa làm' }}<template v-if="!r.research">, không nghiên cứu</template></td>
                <td><button class="ilink" @click="openPt(r.uid)">Xem</button><template v-if="r.pre">&ensp;<a class="ilink" :href="ptUrl('xlsx', `&uid=${encodeURIComponent(r.uid)}`)">Excel</a></template></td>
              </tr></tbody>
            </table>
          </div>
          <div v-if="ptPages > 1" class="row"><button class="btn ghost small" :disabled="ptPage === 0" @click="ptPage--">Trước</button><span class="sub">Trang {{ ptPage + 1 }} / {{ ptPages }}</span><button class="btn ghost small" :disabled="ptPage + 1 >= ptPages" @click="ptPage++">Sau</button></div>
          <div class="card2"><h2>Xuất dữ liệu</h2><p class="sub">Mỗi tài khoản một dòng, mỗi biến một cột, tên cột giữ mã biến (Mid-test thêm _mid, Post-test thêm _post). NT2, NT4 là câu đảo, dữ liệu gốc không đổi. File Excel có trang BienSo ghi nhãn.</p>
            <div class="row"><a class="btn small" :href="ptUrl('xlsx')">Tất cả (.xlsx)</a><a class="btn ghost small" :href="ptUrl('sav')">SPSS (.sav)</a><a class="btn ghost small" :href="ptUrl('csv')">CSV</a></div>
            <p class="sub">Theo nhóm biến:</p>
            <div class="seg"><a v-for="g in PT_GROUPS" :key="g" class="btn ghost small" :href="ptUrl('xlsx', `&nhom=${g}`)">{{ g === 'choi' ? 'Chơi game' : g }}</a></div>
          </div>
        </template>
      </section>

      <section v-show="tab === 'gt'"><AdminGlossary /></section>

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

      <section v-show="tab === 'sus'">
        <div class="top"><div><h1>Khảo sát SUS</h1><small>Thang SUS (Brooke, 1996), 10 câu 1–5. Điểm = (tổng câu lẻ (điểm − 1) + câu chẵn (5 − điểm)) × 2,5, từ 0 đến 100; 68 là mức trung bình thường gặp. Mỗi người chơi làm một lần, không cần đăng nhập. Người chơi không thấy điểm.</small></div><button class="btn ghost small" @click="loadSus">Tải lại</button></div>
        <p v-if="!sus" class="empty">Đang tải…</p>
        <p v-else-if="!sus.n" class="empty">Chưa có ai làm khảo sát.</p>
        <template v-else>
          <div class="card2"><h2>Điểm SUS</h2><p class="sub">n = {{ sus.n }}; M = {{ dec(sus.mean, 1) }}; SD = {{ sus.sd == null ? '–' : dec(sus.sd, 1) }}</p>
            <div class="scroll"><table><thead><tr><th>Câu</th><th>Nội dung</th><th>TB (1–5)</th></tr></thead>
              <tbody><tr v-for="(m, i) in sus.items" :key="i"><td>SUS{{ i + 1 }}</td><td>{{ SUS_SHORT[i] }}</td><td>{{ dec(m, 2) }}</td></tr></tbody></table></div></div>
          <div class="card2"><h2>Từng phiếu</h2><p class="sub">Tải file ở tab Xuất dữ liệu, mục Khảo sát SUS.</p>
            <div class="scroll"><table><thead><tr><th>Người chơi</th><th>Thời điểm</th><th>Ngôn ngữ</th><th v-for="i in 10" :key="i">{{ i }}</th><th>Điểm</th></tr></thead>
              <tbody><tr v-for="r in sus.rows" :key="r.player"><td>{{ r.player }}</td><td>{{ new Date(r.t).toLocaleString('vi-VN') }}</td><td>{{ r.lang }}</td><td v-for="(v, i) in r.answers" :key="i">{{ v }}</td><td><b>{{ dec(r.score, 1) }}</b></td></tr></tbody></table></div></div>
        </template>
      </section>

      <section v-show="tab === 'xuat'">
        <div class="exports">
          <div v-for="e in EXPORTS" :key="e.id" class="card2 ex">
            <h2>{{ e.t }}</h2><p class="sub">{{ e.d }}</p>
            <div class="row"><a class="btn small" :href="`/api/admin/export?dang=${e.id}&dinh-dang=sav`">SPSS (.sav)</a><a class="btn ghost small" :href="`/api/admin/export?dang=${e.id}&dinh-dang=xlsx`">Excel (.xlsx)</a><a class="btn ghost small" :href="`/api/admin/export?dang=${e.id}&dinh-dang=csv`">CSV</a></div>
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
      <div v-if="ptOne" class="overlay" @click.self="ptOne = null">
        <article class="sheet" role="dialog" aria-modal="true" :aria-label="`Kết quả của ${ptOne.user.name}`">
          <header class="sh-head">
            <div><b>{{ ptOne.user.name }}</b><small>{{ ptOne.user.email }}, <span class="mono">{{ ptOne.user.uid }}</span>, {{ ptOne.research ? 'Đang tham gia nghiên cứu' : 'Không tham gia nghiên cứu' }}</small></div>
            <button class="btn ghost small" @click="ptOne = null">Đóng</button>
          </header>
          <p v-if="!ptOne.pre" class="empty">Chưa làm Pre-test.</p>
          <template v-for="ph in PHASES" :key="ph">
            <template v-if="ptOne[ph]">
              <h2>{{ PHASE_NAME[ph] }}</h2>
              <p class="sub">Bắt đầu {{ when(ptOne[ph].startedAt) }}, Nộp {{ when(ptOne[ph].submittedAt) }}, Kiến thức {{ ptOne[ph].correct }}/{{ ptOne[ph].total }} ({{ pct(ptOne[ph].pct) }}), AWA {{ dec(ptOne[ph].means.AWA) }}, DET {{ dec(ptOne[ph].means.DET) }}, RES {{ dec(ptOne[ph].means.RES) }}, PRE {{ dec(ptOne[ph].means.PRE) }}</p>
              <div class="scroll"><table>
                <thead><tr><th>Mã</th><th>Câu hỏi</th><th>Trả lời</th><th>Đáp án</th><th>Kết quả</th><th>Điểm</th></tr></thead>
                <tbody v-for="sec in sectionsOf(ph)" :key="sec.id">
                  <tr><td colspan="6"><b>{{ sec.title }}</b></td></tr>
                  <tr v-for="q in sec.items" :key="q.code">
                    <td class="mono">{{ q.code }}{{ q.reverse ? '*' : '' }}</td><td class="wrap">{{ q.text.split('\n')[0] }}</td>
                    <template v-if="isKt(q.code)"><td>{{ ptOne[ph].kt[q.code]?.chon }}</td><td>{{ ptOne[ph].kt[q.code]?.dung }}</td>
                      <td :class="ptOne[ph].kt[q.code]?.ok ? 'ok' : 'no'">{{ ptOne[ph].kt[q.code]?.ok ? 'Đúng' : 'Sai' }}</td><td>{{ ptOne[ph].kt[q.code]?.ok ? 1 : 0 }}</td></template>
                    <template v-else><td class="wrap" colspan="4">{{ ansText(q, sec.likert, ptOne[ph].answers[q.code]) }}</td></template>
                  </tr>
                </tbody>
              </table></div>
            </template>
          </template>
          <template v-if="ptOne.play">
            <h2>Chơi trong 14 ngày sau Pre-test{{ ptOne.play.xong ? '' : ' (chưa đủ 14 ngày)' }}</h2>
            <p class="sub">{{ ptOne.play.luot }} lượt, {{ dec(ptOne.play.phut, 1) }} phút, {{ ptOne.play.n }} quyết định, đúng {{ pct(ptOne.play.acc) }}, H {{ pct(ptOne.play.H) }}, F {{ pct(ptOne.play.F) }}, d′ {{ dec(ptOne.play.d) }}, c {{ dec(ptOne.play.c) }}</p>
          </template>
          <p class="sub">* NT2, NT4: câu phát biểu đảo.</p>
        </article>
      </div>
    </Transition>
    <Transition name="sheet-up">
      <div v-if="detail" class="overlay" @click.self="detail = null">
        <article class="sheet" role="dialog" aria-modal="true" :aria-label="`Nội dung câu ${detail.row.item}`">
          <header class="sh-head">
            <div><b class="mono">{{ detail.row.item }}</b><small>{{ KIND_LABEL[detail.row.kind as 'call'] ?? detail.row.kind }}<template v-if="detail.it?.cat">, {{ detail.it.cat }}</template><template v-if="(detail.it as any)?.src">, bản án {{ (detail.it as any).src }}</template></small></div>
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
              <small>{{ [detail.it.channel, detail.it.sender ?? detail.it.from, detail.it.subject].filter(Boolean).join(', ') }}</small>
              <p>{{ detail.it.message }}</p>
            </div>
            <ul v-if="detail.it.cues?.length" class="cues"><li v-for="(c, k) in detail.it.cues" :key="k"><b>“{{ detail.it.message?.slice(c.start, c.end) }}”</b> {{ c.why }}</li></ul>
            <ol v-if="detail.it.kind === 'choice' && detail.it.options" class="opts"><li v-for="(o, k) in detail.it.options" :key="k" :class="{ right: k === detail.it.answer }">{{ o }}</li></ol>
            <ol v-if="detail.it.kind === 'order' && detail.it.steps" class="opts"><li v-for="k in (detail.it.answer as number[])" :key="k">{{ detail.it.steps[k] }}</li></ol>
            <p v-if="detail.it.intro" class="sub">{{ detail.it.intro }}</p>
            <div v-if="(detail.it.kind === 'call' || detail.it.kind === 'branch') && detail.it.steps" class="turns">
              <div v-for="(st, k) in detail.it.steps" :key="k" class="turn">
                <small>{{ detail.it.kind === 'branch' ? `Bước ${k}` : `Lượt ${k + 1}` }}<template v-if="st.sender || detail.it.caller">: {{ st.sender ?? detail.it.caller?.name }}</template></small>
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
.admin { --series-1: #2a78d6; --series-2: #eb6834; --series-3: #1a9e77; --series-4: #8e5bd6; max-width: 1080px; margin: 0 auto; padding: 24px 16px 60px; }
.login { max-width: 340px; margin: 12vh auto 0; display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; }
.login label { align-self: stretch; text-align: left; display: flex; flex-direction: column; gap: 6px; font-weight: 800; }
.login input { padding: 12px 14px; border-radius: 14px; border: 2px solid var(--border); font: inherit; background: var(--card); }
.err { margin: 0; color: var(--red-ink); }
.top { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.top div { flex: 1; } .top h1 { font-size: calc(24px * var(--k)); margin: 0; } .top small { color: var(--muted); }
.small { width: auto; min-height: 40px; padding: 0 14px; white-space: nowrap; font-size: calc(13px * var(--k)); text-decoration: none; display: inline-flex; align-items: center; }
.tabs { display: flex; gap: 6px; overflow-x: auto; margin-bottom: 16px; padding-bottom: 2px; }
.tabs button, .seg button { flex: none; border: 2px solid var(--border); background: var(--card); border-radius: 12px; padding: 8px 14px; font-weight: 800; cursor: pointer; color: var(--muted); }
.tabs button.on, .seg button.on { border-color: var(--brand); background: var(--brand-soft); color: var(--brand-ink); }
td.wrap { white-space: normal; min-width: 280px; }
.simn { display: inline-flex; align-items: center; gap: 8px; margin-right: 12px; font-weight: 700; }
.simn input { width: 90px; padding: 6px 8px; border-radius: 10px; border: 2px solid var(--border); background: var(--surface); color: var(--text); font: inherit; }
tr.best td { background: var(--brand-soft); }
.seg { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.empty { padding: 14px; border-radius: 14px; background: var(--brand-soft); color: var(--brand-ink); }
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

.pt-tools { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 10px; }
.pt-tools input { flex: 1; min-width: 200px; padding: 8px 12px; border-radius: 12px; border: 2px solid var(--border); background: var(--card); color: var(--text); font: inherit; }
.pt-tools .seg { margin: 0; }
.ok { color: var(--green); font-weight: 800; } .no { color: var(--red-ink); font-weight: 800; }
.ilink { border: 0; background: none; padding: 0; color: var(--brand-ink); cursor: pointer; text-decoration: underline; text-underline-offset: 3px; text-align: left; }
.overlay { position: fixed; inset: 0; z-index: 40; background: rgba(5, 15, 18, 0.55); display: flex; align-items: flex-end; justify-content: center; }
.sheet { width: min(720px, 100%); max-height: 86vh; overflow-y: auto; background: var(--card); border-radius: 22px 22px 0 0; padding: 18px 18px max(22px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; }
@media (min-width: 760px) { .overlay { align-items: center; } .sheet { border-radius: 22px; } }
.sh-head { display: flex; align-items: flex-start; gap: 10px; } .sh-head div { flex: 1; display: flex; flex-direction: column; gap: 2px; } .sh-head small { color: var(--muted); }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip2 { padding: 3px 10px; border-radius: 999px; background: var(--surface); color: var(--muted); font-size: 12px; font-weight: 800; }
.chip2.bad { background: var(--red-soft); color: var(--red-ink); } .chip2.ok { background: var(--brand-soft); color: var(--brand-ink); }
.note { margin: 0; padding: 8px 12px; border-radius: 12px; background: var(--surface); color: var(--text); font-size: 13px; font-weight: 600; }
.q { margin: 0; color: var(--heading); font-weight: 800; }
.msg { border: 2px solid var(--border); border-radius: 14px; padding: 10px 12px; background: var(--surface); } .msg small { color: var(--muted); } .msg p { margin: 4px 0 0; white-space: pre-line; font-weight: 600; }
.cues { margin: 0; padding-left: 18px; font-size: 14px; } .cues li { margin: 4px 0; font-weight: 600; } .cues b { color: var(--red-ink); }
.opts { margin: 0; padding-left: 22px; font-size: 14px; font-weight: 600; } .opts li { margin: 4px 0; }
.opts li.right { color: var(--green); font-weight: 900; } .opts li.right::after { content: ' ✓'; } .opts li.wrong { color: var(--red-ink); } .opts em { color: var(--muted); font-style: normal; font-weight: 600; }
.turns { display: flex; flex-direction: column; gap: 10px; } .turn { border-left: 3px solid var(--border); padding-left: 10px; } .turn small { color: var(--muted); }
.fbk { margin: 0; font-weight: 600; }
.sheet-up-enter-active, .sheet-up-leave-active { transition: opacity 240ms var(--ease); }
.sheet-up-enter-active .sheet, .sheet-up-leave-active .sheet { transition: transform 320ms var(--ease); }
.sheet-up-enter-from, .sheet-up-leave-to { opacity: 0; }
.sheet-up-enter-from .sheet, .sheet-up-leave-to .sheet { transform: translateY(40px); }
</style>
