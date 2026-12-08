<script setup lang="ts">
useHead({ htmlAttrs: { class: 'lock' } }) // khung hình đứng yên khi chơi (main.css html.lock)
import { sectionsOf, LIKERT, type Phase, type Q, type Section } from '~/data/pretest'
import type { Mood } from '~/components/Vet.vue'
// Làm Pre-test (lần đầu), Mid-test (sau 7 ngày) hoặc Post-test (sau 14 ngày). Mỗi màn một câu (như bài học),
// đầu mỗi phần có màn chuyển cảnh ngắn, cuối có màn rà soát. Lưu tạm trên máy, nộp một lần. Không báo đúng/sai.
// Chữ câu hỏi giữ nguyên văn phiếu đo của đề tài.
const { user, ready } = useAccount()
const { status, refresh } = usePretest()
const { play } = useSound()
const phase = ref<Phase | null>(null)
const answers = ref<Record<string, any>>({})
const sending = ref(false), done = ref(false), err = ref(''), asking = ref(false)
const sections = computed(() => (phase.value ? sectionsOf(phase.value) : []))
const all = computed(() => sections.value.flatMap(s => s.items))
const has = (code: string) => { const v = answers.value[code]; return Array.isArray(v) ? v.length > 0 : v != null }
const answered = computed(() => all.value.filter(q => has(q.code)).length)

// Các màn theo thứ tự: mở đầu, rồi mỗi phần (màn chuyển cảnh + từng câu), cuối là rà soát.
type Screen = { t: 'intro' } | { t: 'sec'; s: Section; n: number } | { t: 'q'; q: Q; s: Section; n: number; k: number } | { t: 'review' }
const screens = computed<Screen[]>(() => [
  { t: 'intro' },
  ...sections.value.flatMap((s, n) => [{ t: 'sec', s, n } as Screen, ...s.items.map((q, k) => ({ t: 'q', q, s, n, k }) as Screen)]),
  { t: 'review' },
])
const idx = ref(0), dir = ref<1 | -1>(1)
const cur = computed(() => screens.value[idx.value]!)
const ICON: Record<string, string> = { TT: 'user', TX: 'phone', NT: 'eye', AWA: 'book', DET: 'target', RES: 'shield', PRE: 'lock', 'KT-A': 'star', 'KT-B': 'check', 'KT-C': 'trophy' }
const sectionName = (s: Section) => s.title.replace(/^[A-Z]\.\s*/, '')

// Post-test thêm hậu tố đề 2: bản nháp làm trên đề giữ chỗ cũ không được điền sang đề thật.
const draftKey = () => `tinhtao:pt:${user.value?.uid}:${phase.value}${phase.value === 'post' ? '-2' : ''}`
onMounted(async () => {
  if (!ready.value) await new Promise<void>(r => { const stop = watch(ready, v => { if (v) { stop(); r() } }) })
  if (!user.value) return navigateTo('/', { replace: true })
  const s = status.value?.need ? status.value : await refresh()
  if (!s?.need) return navigateTo('/', { replace: true })
  phase.value = s.need
  try { answers.value = JSON.parse(localStorage.getItem(draftKey()) || '{}') } catch { /* bản lưu hỏng thì làm lại */ }
  $fetch('/api/pretest/start', { method: 'POST' }).catch(() => {})
  addEventListener('keydown', onKey)
})
onBeforeUnmount(() => removeEventListener('keydown', onKey))
// Lưu tạm mỗi lần chọn: tải lại trang không mất câu đã làm, cũng không tự nộp.
watch(answers, v => { if (phase.value) localStorage.setItem(draftKey(), JSON.stringify(v)) }, { deep: true })

function go(i: number) {
  clearTimeout(timer) // bấm Quay lại ngay sau khi chọn: không để bước tự sang câu kế kéo đi tiếp
  i = Math.max(0, Math.min(screens.value.length - 1, i))
  dir.value = i >= idx.value ? 1 : -1; idx.value = i; err.value = ''
  vetMood.value = cur.value.t === 'sec' ? 'wave' : cur.value.t === 'review' ? 'happy' : 'think'
}
const next = () => go(idx.value + 1)
const back = () => go(idx.value - 1)
// Đang điền câu còn thiếu (vào từ màn rà soát / nút Nộp): xong câu nào thì nhảy thẳng tới câu thiếu kế tiếp, hết thì về màn nộp,
// không bắt bấm Tiếp qua từng câu đã làm.
const fixing = ref(false)
const firstMissing = () => screens.value.findIndex(x => x.t === 'q' && !has(x.q.code))
function advance() {
  if (!fixing.value) return next()
  const miss = (x: Screen) => x.t === 'q' && !has(x.q.code)
  const after = screens.value.findIndex((x, i) => i > idx.value && miss(x)) // câu thiếu kế sau câu vừa làm, hết thì vòng lại từ đầu
  const i = after >= 0 ? after : firstMissing()
  go(i < 0 ? screens.value.length - 1 : i)
}
function fix(i: number) { fixing.value = true; go(i) }
// Làm tiếp: tới câu đầu tiên chưa trả lời (hoặc màn rà soát nếu đã xong hết).
function resume() {
  fixing.value = false
  const i = firstMissing()
  go(i < 0 ? screens.value.length - 1 : answered.value ? i : 1)
}
const vetMood = ref<Mood>('wave')
let timer: ReturnType<typeof setTimeout> | undefined
// Chọn một đáp án: ghi rồi tự sang câu kế sau một nhịp ngắn (thấy được lựa chọn của mình). Chọn nhiều thì bấm Tiếp.
function pick(q: Q, v: any) {
  answers.value[q.code] = v
  play('tap'); vetMood.value = 'happy'
  clearTimeout(timer); timer = setTimeout(advance, 420)
}
function toggle(q: Q, v: any) {
  const c: any[] = answers.value[q.code] ?? []
  answers.value[q.code] = c.includes(v) ? c.filter(x => x !== v) : [...c, v]
}
function onKey(e: KeyboardEvent) {
  const t = e.target as Element | null
  if (asking.value || done.value || e.metaKey || e.ctrlKey || e.altKey || (t instanceof Element && t.closest('input, textarea, [contenteditable]'))) return
  const s = cur.value
  if (e.key === 'ArrowLeft' && idx.value > 0) return back()
  if (e.key === 'Enter' || e.key === 'ArrowRight') {
    if (s.t === 'intro') return resume()
    if (s.t === 'sec') return next()
    if (s.t === 'q' && has(s.q.code)) return advance()
    return
  }
  const n = Number(e.key)
  if (s.t !== 'q' || !(n >= 1)) return
  if (s.s.likert && n <= 5) pick(s.q, n)
  else if (s.q.options?.[n - 1]) s.q.multi ? toggle(s.q, s.q.options[n - 1]!.v) : pick(s.q, s.q.options[n - 1]!.v)
}

function ask() {
  const miss = firstMissing()
  if (miss >= 0) { fix(miss); err.value = 'Câu này chưa trả lời.'; return }
  asking.value = true
}
async function submit() {
  sending.value = true; err.value = ''
  try {
    await $fetch('/api/pretest/submit', { method: 'POST', body: { phase: phase.value, answers: answers.value } })
    localStorage.removeItem(draftKey())
    asking.value = false; done.value = true; play('done')
    await refresh()
    setTimeout(() => navigateTo('/', { replace: true }), 3200)
  } catch (e: any) {
    asking.value = false
    err.value = e?.data?.message ?? 'Chưa nộp được, thử lại nhé.'
    if (e?.statusCode === 409) { await refresh(); setTimeout(() => navigateTo('/', { replace: true }), 2500) }
  } finally { sending.value = false }
}
const TITLE: Record<Phase, string> = { pre: 'Khảo sát đầu vào', mid: 'Kiểm tra giữa kỳ', post: 'Kiểm tra cuối kỳ' }
const secDone = (s: Section) => s.items.filter(q => has(q.code)).length
// Likert: vòng to ở hai đầu, nhỏ ở giữa (thang đồng ý quen thuộc), nhãn đầy đủ hiện khi chọn.
const LSIZE = [58, 48, 40, 48, 58]
</script>

<template>
  <div v-if="phase" class="pt">
    <div class="sea" aria-hidden="true"><i v-for="n in 6" :key="n" :style="{ '--n': n }" /></div>
    <header v-if="!done" class="top">
      <button v-if="idx > 0" class="iconbtn" aria-label="Quay lại" @click="back"><Icon name="back" :size="22" /></button>
      <span v-else class="iconbtn ghost" />
      <div class="bar" role="progressbar" :aria-valuenow="answered" :aria-valuemax="all.length" :aria-label="`Đã trả lời ${answered}/${all.length} câu`">
        <i :style="{ width: Math.max(3, (answered / all.length) * 100) + '%' }"><b /></i>
        <span v-for="(s, n) in sections" :key="s.id" class="tick" :class="{ on: secDone(s) === s.items.length }" :style="{ left: (sections.slice(0, n + 1).reduce((a, x) => a + x.items.length, 0) / all.length) * 100 + '%' }" />
      </div>
      <small class="count">{{ answered }}<span>/{{ all.length }}</span></small>
    </header>

    <main class="stage">
      <Transition :name="dir > 0 ? 'fwd' : 'bwd'" mode="out-in">
        <!-- Nộp xong -->
        <section v-if="done" key="done" class="pane center finish">
          <div class="confetti" aria-hidden="true"><i v-for="k in 30" :key="k" :style="{ '--x': `${(k * 37) % 100}%`, '--d': `${(k % 7) * 90}ms`, '--r': `${k * 47}deg`, '--c': ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--gold)', 'var(--c5)'][k % 5] }" /></div>
          <Vet mood="happy" :size="140" />
          <h1>Đã nộp bài!</h1>
          <p class="sub">Cảm ơn bạn. Vào chơi thôi.</p>
        </section>

        <!-- Mở đầu -->
        <section v-else-if="cur.t === 'intro'" key="intro" class="pane center intro">
          <Vet :mood="vetMood" :size="132" />
          <h1>{{ TITLE[phase] }}</h1>
          <p class="sub">{{ phase === 'pre' ? 'Vài câu ngắn trước khi vào chơi.' : `Đã ${phase === 'mid' ? 'một' : 'hai'} tuần rồi. Làm lại để xem bạn tiến bộ thế nào.` }}</p>
          <ul class="facts">
            <li style="--i: 0"><Icon name="book" :size="22" /><b>{{ all.length }}</b> câu</li>
            <li style="--i: 1"><Icon name="clock" :size="22" /><b>~10</b> phút</li>
            <li style="--i: 2"><Icon name="check" :size="22" />Tự lưu</li>
          </ul>
          <p class="hint">Không có đúng sai ở phần khảo sát, cứ trả lời thật lòng.</p>
          <button class="btn shine big" @click="resume">{{ answered ? `Làm tiếp (${answered}/${all.length})` : 'Bắt đầu' }}</button>
        </section>

        <!-- Đầu phần -->
        <section v-else-if="cur.t === 'sec'" :key="'s' + cur.n" class="pane center secard" @click="next">
          <div class="medal" :style="{ '--hue': `var(--c${(cur.n % 6) + 1})` }"><Icon :name="ICON[cur.s.id] ?? 'star'" :size="54" /></div>
          <p class="partno">Phần {{ cur.n + 1 }}<span>/{{ sections.length }}</span></p>
          <h1>{{ sectionName(cur.s) }}</h1>
          <p v-if="cur.s.likert" class="sub">Bạn đồng ý tới đâu?</p>
          <p v-else-if="cur.s.note" class="sub">{{ cur.s.note }}</p>
          <p class="sub muted">{{ cur.s.items.length }} câu</p>
          <button class="btn big" @click.stop="next">{{ secDone(cur.s) ? 'Làm tiếp' : 'Vào phần này' }}</button>
        </section>

        <!-- Một câu -->
        <section v-else-if="cur.t === 'q'" :key="cur.q.code" class="pane qcard">
          <div class="buddy" aria-hidden="true"><Vet :mood="vetMood" :size="120" no-tap /></div>
          <p class="crumb"><Icon :name="ICON[cur.s.id] ?? 'star'" :size="16" />{{ sectionName(cur.s) }} · {{ cur.k + 1 }}/{{ cur.s.items.length }}</p>
          <h2 class="qt">{{ cur.q.text }}</h2>
          <p v-if="cur.q.multi" class="multi">Chọn tất cả ý đúng</p>

          <div v-if="cur.s.likert" class="likert" role="radiogroup" :aria-label="cur.q.text">
            <button v-for="(t, i) in LIKERT" :key="i" type="button" role="radio" class="dot" :aria-checked="answers[cur.q.code] === i + 1" :aria-label="t" :style="{ '--sz': LSIZE[i] + 'px', '--i': i }" :class="{ on: answers[cur.q.code] === i + 1 }" @click="pick(cur.q, i + 1)"><span>{{ i + 1 }}</span></button>
            <div class="ends"><span>Không đồng ý</span><span>Đồng ý</span></div>
            <p class="picked" aria-live="polite">{{ answers[cur.q.code] ? LIKERT[answers[cur.q.code] - 1] : ' ' }}</p>
          </div>

          <div v-else class="opts" :class="{ grid: [2, 4].includes(cur.q.options?.length ?? 0) && (cur.q.options ?? []).every(o => o.t.length < 34) }">
            <button
              v-for="(o, i) in cur.q.options" :key="o.v" type="button" class="opt" :style="{ '--i': i }"
              :role="cur.q.multi ? 'checkbox' : 'radio'" :aria-checked="cur.q.multi ? (answers[cur.q.code] ?? []).includes(o.v) : answers[cur.q.code] === o.v"
              :class="{ on: cur.q.multi ? (answers[cur.q.code] ?? []).includes(o.v) : answers[cur.q.code] === o.v }"
              @click="cur.q.multi ? toggle(cur.q, o.v) : pick(cur.q, o.v)"
            >
              <span class="key">{{ cur.q.multi ? '' : o.v }}<Icon v-if="cur.q.multi && (answers[cur.q.code] ?? []).includes(o.v)" name="check" :size="18" /></span><span class="ot">{{ o.t }}</span>
            </button>
          </div>
          <p v-if="err" class="err" role="alert"><Icon name="warn" :size="18" />{{ err }}</p>
          <button v-if="cur.q.multi || has(cur.q.code)" class="btn big nextbtn" :disabled="!has(cur.q.code)" @click="advance">{{ fixing && firstMissing() < 0 ? 'Về trang nộp bài' : 'Tiếp' }}</button>
          <button v-if="fixing" class="linkbtn" type="button" @click="go(screens.length - 1)"><Icon name="back" :size="16" />Về trang nộp bài · còn {{ all.length - answered }} câu</button>
        </section>

        <!-- Rà soát -->
        <section v-else key="review" class="pane review">
          <div class="center"><Vet :mood="vetMood" :size="96" /><h1>{{ answered === all.length ? 'Xong hết rồi!' : 'Gần xong rồi' }}</h1>
            <p class="sub">{{ answered === all.length ? 'Xem lại nếu muốn, rồi nộp bài.' : `Còn ${all.length - answered} câu chưa trả lời.` }}</p></div>
          <div class="map">
            <div v-for="(s, n) in sections" :key="s.id" class="row" :style="{ '--i': n }">
              <span class="rlabel"><Icon :name="ICON[s.id] ?? 'star'" :size="16" />{{ n + 1 }}</span>
              <button v-for="(q, k) in s.items" :key="q.code" type="button" class="cell" :class="{ on: has(q.code) }" :aria-label="`${q.code}${has(q.code) ? ', đã trả lời' : ', chưa trả lời'}`" @click="fix(screens.findIndex(x => x.t === 'q' && x.q.code === q.code))">{{ k + 1 }}</button>
            </div>
          </div>
          <p v-if="err" class="err" role="alert"><Icon name="warn" :size="18" />{{ err }}</p>
          <button class="btn shine big" :disabled="sending" @click="ask">Nộp bài</button>
        </section>
      </Transition>
    </main>

    <!-- Hỏi lại trước khi nộp (thay hộp thoại của trình duyệt) -->
    <Transition name="sheet">
      <div v-if="asking" class="modal" @click.self="asking = false">
        <div class="sheet" role="dialog" aria-label="Nộp bài">
          <Vet mood="determined" :size="84" />
          <h2>Nộp bài nhé?</h2>
          <p class="sub">Nộp rồi thì không sửa được nữa.</p>
          <div class="acts"><button class="btn ghost" @click="asking = false">Xem lại</button><button class="btn shine" :disabled="sending" @click="submit">{{ sending ? 'Đang nộp…' : 'Nộp' }}</button></div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.pt { --e: cubic-bezier(0.22, 1, 0.36, 1); --spr: cubic-bezier(0.34, 1.5, 0.64, 1); position: relative; height: 100dvh; display: flex; flex-direction: column; overflow: hidden;
  background: radial-gradient(120% 60% at 50% 0%, var(--brand-soft), var(--bg) 60%); }
/* sóng mờ trôi chậm ở đáy: nền sống động mà không giành chú ý */
.sea { position: fixed; inset: auto 0 0; height: 30vh; pointer-events: none; z-index: 0; }
.sea i { position: absolute; left: -10%; right: -10%; bottom: calc(var(--n) * -18px); height: 120px; border-radius: 50% 50% 0 0 / 60% 60% 0 0;
  background: color-mix(in srgb, var(--brand) calc(4% + var(--n) * 1.5%), transparent); animation: drift calc(9s + var(--n) * 2s) ease-in-out infinite alternate; }
@keyframes drift { from { transform: translateX(-4%) scaleY(0.9); } to { transform: translateX(4%) scaleY(1.1); } }

/* đầu trang đứng yên (không sticky trên nền trong suốt: nội dung từng trượt xuống dưới thanh tiến độ); chỉ .stage cuộn */
.top { flex: none; position: relative; z-index: 5; display: flex; align-items: center; gap: 14px; width: min(880px, 100%); margin: 0 auto; padding: max(14px, env(safe-area-inset-top)) 18px 10px; }
.iconbtn { flex: none; width: 44px; height: 44px; display: grid; place-items: center; border: 0; border-radius: 14px; background: none; color: var(--muted); cursor: pointer; transition: background-color 140ms, transform 140ms var(--e); }
.iconbtn:hover { background: var(--surface); } .iconbtn:active { transform: scale(0.92); }
.iconbtn.ghost { pointer-events: none; }
.bar { position: relative; flex: 1; height: 16px; border-radius: 8px; background: var(--locked); }
.bar i { position: relative; display: block; height: 100%; border-radius: 8px; background: var(--green); box-shadow: inset 0 -4px 0 var(--green-lip); transition: width 520ms var(--spr); }
.bar i b { position: absolute; left: 8px; right: 8px; top: 4px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.35); }
.tick { position: absolute; top: 50%; width: 4px; height: 4px; margin-left: -2px; translate: 0 -50%; border-radius: 50%; background: color-mix(in srgb, var(--muted) 50%, transparent); }
.tick.on { background: #fff; }
.count { flex: none; min-width: 56px; text-align: right; font-weight: 900; font-size: calc(17px * var(--k)); color: var(--green-ink); font-variant-numeric: tabular-nums; }
.count span { color: var(--faint); font-size: 0.8em; }

.stage { position: relative; z-index: 1; flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; align-items: center; width: min(880px, 100%); margin: 0 auto; padding: 8px 18px var(--pad-b); }
.stage > .pane { margin-block: auto; } /* ngắn thì nằm giữa, dài thì cuộn từ đầu (không bị cắt mất phần trên như place-items: center) */
.pane { width: 100%; display: flex; flex-direction: column; gap: 14px; }
.center { align-items: center; text-align: center; }
h1 { margin: 6px 0 0; font-size: clamp(26px, 4vw, 38px); letter-spacing: -0.02em; }
.sub { margin: 0; font-size: calc(18px * var(--k)); color: var(--text); max-width: 46ch; }
.muted { color: var(--muted); font-size: calc(15px * var(--k)); }
.big { max-width: 420px; margin-top: 8px; }

/* màn mở đầu */
.facts { list-style: none; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin: 8px 0 0; padding: 0; }
.facts li { display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 16px; background: var(--card); border: 2px solid var(--border); box-shadow: 0 3px 0 var(--border); font-size: calc(16px * var(--k)); color: var(--brand); animation: pop 460ms var(--spr) calc(300ms + var(--i) * 110ms) both; }
.facts b { color: var(--heading); }
.hint { margin: 4px 0 0; color: var(--muted); font-size: calc(15px * var(--k)); }
@keyframes pop { from { opacity: 0; transform: translateY(10px) scale(0.95); } }

/* đầu phần: huy hiệu nảy vào, số phần, tên phần */
.secard { cursor: pointer; }
.medal { width: 120px; height: 120px; border-radius: 34px; display: grid; place-items: center; color: #fff; background: var(--hue); box-shadow: 0 8px 0 color-mix(in srgb, var(--hue) 65%, #000), 0 18px 36px -12px color-mix(in srgb, var(--hue) 70%, transparent);
  animation: medal 640ms var(--spr) 80ms both; }
@keyframes medal { from { transform: translateY(-30px) rotate(-14deg) scale(0.95); opacity: 0; } 60% { opacity: 1; } }
.partno { margin: 10px 0 0; font-weight: 900; color: var(--brand); font-size: calc(18px * var(--k)); animation: pop 420ms var(--spr) 260ms both; }
.partno span { color: var(--faint); }
.secard h1 { animation: pop 440ms var(--e) 340ms both; }
.secard .sub { animation: pop 440ms var(--e) 420ms both; }
.secard .btn { animation: pop 440ms var(--e) 520ms both; }

/* một câu */
.qcard { max-width: 760px; position: relative; }
/* máy tính: vẹt Ớt đứng cạnh câu hỏi, nghĩ khi đọc, cười khi chọn */
.buddy { display: none; }
@media (min-width: 1100px) { .buddy { display: block; position: absolute; right: calc(100% + 28px); top: 0; animation: pop 500ms var(--spr) both; } }
.crumb { display: inline-flex; align-items: center; gap: 6px; margin: 0; color: var(--brand); font-weight: 900; font-size: calc(14px * var(--k)); }
.qt { margin: 0; font-size: clamp(21px, 2.6vw, 28px); line-height: 1.35; white-space: pre-line; text-wrap: pretty; }
.multi { align-self: flex-start; margin: -4px 0 0; padding: 4px 12px; border-radius: 999px; background: color-mix(in srgb, var(--gold) 22%, var(--card)); color: var(--gold-ink); font-weight: 800; font-size: calc(14px * var(--k)); }
.opts { display: flex; flex-direction: column; gap: 12px; margin-top: 6px; }
.opts.grid { display: grid; grid-template-columns: 1fr 1fr; }
.opt { display: flex; align-items: center; gap: 14px; min-height: 64px; padding: 14px 16px; border: 2px solid var(--border); border-radius: 18px; background: var(--card); box-shadow: 0 4px 0 var(--border); color: var(--text); font: inherit; font-size: calc(17px * var(--k)); text-align: left; cursor: pointer;
  transition: transform 140ms var(--e), border-color 140ms, background-color 140ms, box-shadow 140ms; animation: pop 420ms var(--e) calc(80ms + var(--i) * 60ms) both; }
.opt:hover { border-color: color-mix(in srgb, var(--brand) 40%, var(--border)); }
.opt:active { transform: translateY(3px); box-shadow: 0 1px 0 var(--border); }
.opt.on { border-color: var(--brand); background: var(--brand-soft); box-shadow: 0 4px 0 var(--brand); animation: chosen 360ms var(--spr); }
@keyframes chosen { 40% { transform: scale(1.03); } }
.key { flex: none; width: 34px; height: 34px; display: grid; place-items: center; border: 2px solid var(--border); border-radius: 10px; color: var(--muted); font-weight: 900; font-size: calc(15px * var(--k)); }
.opt.on .key { border-color: var(--brand); background: var(--brand); color: #fff; }
.ot { flex: 1; line-height: 1.35; }

.likert { position: relative; display: grid; grid-template-columns: repeat(5, 1fr); align-items: center; justify-items: center; gap: 6px; margin-top: 18px; }
.dot { width: var(--sz); height: var(--sz); display: grid; place-items: center; border-radius: 50%; border: 3px solid color-mix(in srgb, var(--brand) 45%, var(--border)); background: var(--card); color: var(--muted); font: inherit; font-weight: 900; cursor: pointer;
  transition: transform 160ms var(--spr), background-color 160ms, border-color 160ms, color 160ms; animation: pop 420ms var(--spr) calc(80ms + var(--i) * 60ms) both; }
.dot:hover { transform: scale(1.08); }
.dot.on { background: var(--brand); border-color: var(--brand); color: #fff; transform: scale(1.12); box-shadow: 0 0 0 6px color-mix(in srgb, var(--brand) 18%, transparent); }
.ends { grid-column: 1 / -1; width: 100%; display: flex; justify-content: space-between; color: var(--muted); font-weight: 800; font-size: calc(14px * var(--k)); }
.picked { grid-column: 1 / -1; min-height: 1.5em; margin: 4px 0 0; color: var(--brand); font-weight: 900; font-size: calc(18px * var(--k)); }
.nextbtn { align-self: center; }
.linkbtn { align-self: center; display: inline-flex; align-items: center; gap: 6px; padding: 8px 12px; border: 0; border-radius: 12px; background: none; color: var(--brand); font: inherit; font-weight: 800; font-size: calc(15px * var(--k)); cursor: pointer; }
.linkbtn:hover { background: var(--surface); }
.err { display: flex; align-items: center; gap: 8px; margin: 0; padding: 10px 14px; border-radius: 14px; background: var(--red-soft); color: var(--red-ink); font-weight: 800; }

/* rà soát */
.review { max-width: 760px; align-items: stretch; }
.review > .center { display: flex; flex-direction: column; gap: 6px; }
.map { display: grid; gap: 8px 28px; margin-top: 4px; }
@media (min-width: 760px) { .map { grid-template-columns: 1fr 1fr; } }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; animation: pop 360ms var(--e) calc(var(--i) * 50ms) both; }
.rlabel { display: inline-flex; align-items: center; gap: 4px; width: 52px; color: var(--muted); font-weight: 900; }
.cell { width: 38px; height: 38px; border-radius: 12px; border: 2px dashed var(--border); background: none; color: var(--faint); font: inherit; font-weight: 900; cursor: pointer; transition: transform 140ms var(--e); }
.cell.on { border: 2px solid var(--green); background: var(--green-soft); color: var(--green-ink); }
.cell:hover { transform: translateY(-2px); }
.review > .btn { align-self: center; }

/* nộp xong */
.finish { position: relative; }
.finish h1 { color: var(--green-ink); }
.confetti { position: fixed; inset: 0; pointer-events: none; overflow: hidden; }
.confetti i { position: absolute; top: -20px; left: var(--x); width: 10px; height: 16px; border-radius: 3px; background: var(--c); animation: fall 2.4s cubic-bezier(0.3, 0.6, 0.6, 1) var(--d) both; }
@keyframes fall { to { transform: translateY(105vh) rotate(var(--r)); } }

/* chuyển màn: đi tới thì trượt sang trái, quay lại thì ngược lại */
.fwd-enter-active, .fwd-leave-active, .bwd-enter-active, .bwd-leave-active { transition: transform 300ms var(--e), opacity 220ms; }
.fwd-enter-from, .bwd-leave-to { transform: translateX(40px); opacity: 0; }
.fwd-leave-to, .bwd-enter-from { transform: translateX(-40px); opacity: 0; }

.modal { position: fixed; inset: 0; z-index: 30; display: flex; align-items: flex-end; justify-content: center; background: rgba(1, 30, 45, 0.45); }
.sheet { width: min(480px, 100%); display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 22px 20px max(20px, env(safe-area-inset-bottom)); border-radius: 26px 26px 0 0; background: var(--card); text-align: center; }
.sheet h2 { margin: 0; font-size: calc(24px * var(--k)); }
.acts { display: flex; gap: 10px; width: 100%; margin-top: 8px; }
.acts .btn { flex: 1; }
.sheet-enter-active, .sheet-leave-active { transition: opacity 240ms; }
.sheet-enter-active .sheet, .sheet-leave-active .sheet { transition: transform 320ms var(--e); }
.sheet-enter-from, .sheet-leave-to { opacity: 0; }
.sheet-enter-from .sheet, .sheet-leave-to .sheet { transform: translateY(100%); }
@media (min-width: 700px) { .modal { align-items: center; } .sheet { border-radius: 26px; } }

@media (max-width: 560px) {
  .opts.grid { grid-template-columns: 1fr; }
  .opt { min-height: 56px; padding: 12px 14px; }
  .likert { gap: 2px; }
  .dot { width: calc(var(--sz) * 0.85); height: calc(var(--sz) * 0.85); }
}
@media (prefers-reduced-motion: reduce) { .sea i { animation: none; } .confetti { display: none; } }
</style>
