<script setup lang="ts">
// Thực nghiệm (đề cương pha 2): nhập mã giáo viên phát → chia nhóm ngẫu nhiên → đo trước → can thiệp (chơi game / đọc tài liệu)
// → đo ngay sau → đo lại sau khoảng hai tuần. Nhóm và tiến độ lưu theo mã trên máy chủ nên đổi máy vẫn tiếp tục được.
const { state } = useStore()
const route = useRoute()
const code = ref(typeof route.query.ma === 'string' ? route.query.ma : state.value.exp?.code ?? '')
const busy = ref(false), error = ref('')
const exp = computed(() => state.value.exp)
const tooYoung = computed(() => state.value.profile?.age === '<13')
const locked = computed(() => expLocked(state.value.exp))

async function join() {
  error.value = ''; busy.value = true
  try {
    const r = await $fetch<any>('/api/exp/join', { method: 'POST', body: { code: code.value } })
    state.value.exp = { ...r, readMs: state.value.exp?.code === r.code ? state.value.exp.readMs : 0 }
    if (state.value.profile) state.value.profile.consent = true // người tham gia đã có phiếu đồng ý (phụ huynh ký với học sinh dưới 18)
  } catch (e: any) { error.value = e?.data?.message || 'Không kết nối được, thử lại nhé' } finally { busy.value = false }
}
// Đồng bộ lại tiến độ từ máy chủ (làm dở ở máy khác).
onMounted(() => { if (exp.value?.code) $fetch<any>('/api/exp/join', { method: 'POST', body: { code: exp.value.code } }).then(r => (state.value.exp = { ...state.value.exp!, ...r })).catch(() => {}) })

const steps = useExpSteps()
function go(k: string) {
  if (k === 'mid') return navigateTo(exp.value?.group === 'game' ? '/' : '/thuc-nghiem/tai-lieu')
  navigateTo({ path: '/thuc-nghiem/bai-do', query: { lan: k } })
}
</script>

<template>
  <div class="page">
    <header class="head">
      <NuxtLink v-if="!locked" to="/" class="back" aria-label="Về trang chủ"><Icon name="back" :size="22" /></NuxtLink>
      <h1>Thực nghiệm</h1>
    </header>

    <p v-if="tooYoung" class="note">Thực nghiệm dành cho người từ 12 tuổi.</p>

    <form v-else-if="!exp" class="card join" @submit.prevent="join">
      <Vet mood="wave" :size="96" no-tap />
      <h2>Nhập mã tham gia</h2>
      <p>Mã do thầy cô phát, ghi trên phiếu đồng ý.</p>
      <input v-model="code" required minlength="3" maxlength="24" pattern="[A-Za-z0-9_\-]+" autocapitalize="characters" autocomplete="off" placeholder="VD: 11E2-07" aria-label="Mã tham gia">
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <button class="btn shine" :disabled="busy">{{ busy ? 'Đang vào…' : 'Bắt đầu' }}</button>
    </form>

    <template v-else>
      <div class="card who">
        <span>Mã <b>{{ exp.code }}</b></span>
        <span class="tag" :class="exp.group">{{ exp.group === 'game' ? 'Nhóm trò chơi' : 'Nhóm đọc tài liệu' }}</span>
      </div>
      <ol class="steps">
        <li v-for="(s, i) in steps" :key="s.k" :class="{ done: s.done, open: s.open }">
          <span class="num"><Icon v-if="s.done" name="check" :size="18" /><template v-else>{{ i + 1 }}</template></span>
          <span class="txt"><b>{{ s.t }}</b><small>{{ s.d }}</small></span>
          <button v-if="s.open" class="btn small" @click="go(s.k)">{{ s.k === 'mid' ? 'Mở' : 'Làm bài' }}</button>
        </li>
      </ol>
      <p v-if="locked" class="note">{{ exp.group === 'doc' ? 'Bạn chơi CyberSafe được sau bài đo cuối.' : 'Làm bài đo trước rồi mới chơi nhé.' }}</p>
      <p v-if="exp.post2" class="note">Bạn đã hoàn thành thực nghiệm. Cảm ơn bạn!</p>
    </template>
  </div>
</template>

<style scoped>
.page { max-width: 560px; margin: 0 auto; padding: max(20px, env(safe-area-inset-top)) 16px calc(40px + env(safe-area-inset-bottom)); }
.head { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.head h1 { font-size: 24px; }
.back { color: var(--muted); display: grid; place-items: center; width: 40px; height: 40px; }
.card { background: var(--card); border: 2px solid var(--border); border-radius: 20px; box-shadow: 0 4px 0 var(--border); padding: 20px; }
.join { display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; }
.join p { margin: 0; color: var(--muted); }
.join input { width: 100%; min-height: 56px; border: 2px solid var(--border); border-radius: 14px; background: var(--surface); color: var(--text); font: inherit; font-size: 22px; font-weight: 900; text-align: center; letter-spacing: 2px; text-transform: uppercase; }
.join input:focus { outline: none; border-color: var(--brand); }
.err { color: var(--red-ink) !important; font-weight: 700; }
.who { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 14px 18px; }
.tag { padding: 4px 12px; border-radius: 999px; font-weight: 900; font-size: 14px; background: var(--brand-soft); color: var(--brand); }
.tag.doc { background: var(--surface); color: var(--muted); }
.steps { list-style: none; padding: 0; margin: 20px 0; display: grid; gap: 10px; }
.steps li { display: flex; align-items: center; gap: 14px; padding: 14px 16px; border-radius: 18px; border: 2px solid var(--border); background: var(--card); opacity: 0.6; }
.steps li.open { opacity: 1; border-color: var(--brand); box-shadow: 0 4px 0 var(--brand-lip); }
.steps li.done { opacity: 1; }
.num { flex: none; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; font-weight: 900; background: var(--locked); color: var(--locked-ink); }
.done .num { background: var(--green); color: #fff; }
.open .num { background: var(--brand); color: #fff; }
.txt { flex: 1; display: grid; }
.txt small { color: var(--muted); }
.btn.small { width: auto; min-height: 42px; padding: 0 16px; font-size: 13px; }
.note { text-align: center; color: var(--muted); font-weight: 700; }
</style>
