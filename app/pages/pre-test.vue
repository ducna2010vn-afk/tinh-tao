<script setup lang="ts">
useHead({ htmlAttrs: { class: 'lock' } })
import { sectionsOf, LIKERT, type Phase, type Q, type Section } from '~/data/pretest'
import type { Mood } from '~/components/Vet.vue'
const { user, ready } = useAccount()
const { status, refresh } = usePretest()
const { play } = useSound()
const { lang } = useT()
const phase = ref<Phase | null>(null)
const answers = ref<Record<string, any>>({})
const sending = ref(false), done = ref(false), err = ref(''), asking = ref(false)
const sections = computed(() => (phase.value ? sectionsOf(phase.value) : []))
const all = computed(() => sections.value.flatMap(s => s.items))
const has = (code: string) => { const v = answers.value[code]; return Array.isArray(v) ? v.length > 0 : v != null }
const answered = computed(() => all.value.filter(q => has(q.code)).length)

type Screen = { t: 'intro' } | { t: 'sec'; s: Section; n: number } | { t: 'q'; q: Q; s: Section; n: number; k: number } | { t: 'review' }
const screens = computed<Screen[]>(() => [
  { t: 'intro' },
  ...sections.value.flatMap((s, n) => [{ t: 'sec', s, n } as Screen, ...s.items.map((q, k) => ({ t: 'q', q, s, n, k }) as Screen)]),
  { t: 'review' },
])
const idx = ref(0), dir = ref<1 | -1>(1)
const cur = computed(() => screens.value[idx.value]!)
// [icon, đảo] của từng phần
const ART: Record<string, [string, string]> = { TT: ['user', 'profile'], TX: ['dienthoai', 'chat'], NT: ['mat', 'tv'], AWA: ['book', 'laptop'], DET: ['kinhlup', 'mailbox'], RES: ['khien', 'videocall'], PRE: ['khoa', 'padlock'], 'KT-A': ['nv-bai3', 'school'], 'KT-B': ['nv-dung20', 'briefcase'], 'KT-C': ['dich', 'house'] }
const art = (s: Section) => ART[s.id] ?? ['sao', 'school']
const sectionName = (s: Section) => s.title.replace(/^[A-Z]\.\s*/, '')

const draftKey = () => `tinhtao:pt:${user.value?.uid}:${phase.value}${phase.value === 'post' ? '-2' : ''}`
onMounted(async () => {
  if (!ready.value) await new Promise<void>(r => { const stop = watch(ready, v => { if (v) { stop(); r() } }) })
  if (!user.value) return navigateTo('/', { replace: true })
  const s = status.value?.need ? status.value : await refresh()
  if (!s?.need) return navigateTo('/', { replace: true })
  phase.value = s.need
  try { answers.value = JSON.parse(localStorage.getItem(draftKey()) || '{}') } catch {  }
  $fetch('/api/pretest/start', { method: 'POST' }).catch(() => {})
  addEventListener('keydown', onKey)
})
forceLight.value = true
const sky = useState('sky', () => 1), sky0 = sky.value
const hue = computed(() => { const s = cur.value; return 'n' in s ? (s.n % 6) + 1 : 1 })
watch(hue, n => { sky.value = n }, { immediate: true })
onBeforeUnmount(() => { forceLight.value = false; sky.value = sky0; removeEventListener('keydown', onKey) })
watch(answers, v => { if (phase.value) localStorage.setItem(draftKey(), JSON.stringify(v)) }, { deep: true })

function go(i: number) {
  clearTimeout(timer)
  i = Math.max(0, Math.min(screens.value.length - 1, i))
  dir.value = i >= idx.value ? 1 : -1; idx.value = i; err.value = ''
  vetMood.value = cur.value.t === 'sec' ? 'wave' : cur.value.t === 'review' ? 'happy' : 'think'
}
const next = () => go(idx.value + 1)
const back = () => go(idx.value - 1)
const fixing = ref(false)
const missing = (x: Screen) => x.t === 'q' && !has(x.q.code)
const firstMissing = () => screens.value.findIndex(missing)
function advance() {
  if (!fixing.value) return next()
  const after = screens.value.findIndex((x, i) => i > idx.value && missing(x))
  const i = after >= 0 ? after : firstMissing()
  go(i < 0 ? screens.value.length - 1 : i)
}
function fix(i: number) { fixing.value = true; go(i) }
function resume() {
  fixing.value = false
  const i = firstMissing()
  go(i < 0 ? screens.value.length - 1 : answered.value ? i : 1)
}
const vetMood = ref<Mood>('wave')
let timer: ReturnType<typeof setTimeout> | undefined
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
const stage = ref<HTMLElement | null>(null)
const BITS = ['long-do', 'xoan-vang', 'long-xanh', 'xoan-luc', 'long-vang', 'xoan-do']
const big = useMedia('(min-width: 1160px) and (min-height: 600px)')
const secDone = (s: Section) => s.items.filter(q => has(q.code)).length
</script>

<template>
  <div v-if="phase" class="pt" :style="{ '--hue': `var(--c${hue})` }" data-tr-dict>
    <SkyBg />
    <header v-if="!done" class="top">
      <button v-if="idx > 0" class="x" aria-label="Quay lại" @click="back"><Icon name="back" :size="24" /></button>
      <div class="track" role="progressbar" :aria-valuenow="answered" :aria-valuemax="all.length" :aria-label="`Đã trả lời ${answered}/${all.length} câu`">
        <i class="fill" :style="{ width: Math.max(3, (answered / all.length) * 100) + '%' }" />
        <template v-for="(s, n) in sections" :key="s.id"><span v-if="n < sections.length - 1" class="tick" :class="{ on: secDone(s) === s.items.length }" :style="{ left: (sections.slice(0, n + 1).reduce((a, x) => a + x.items.length, 0) / all.length) * 100 + '%' }" /></template>
      </div>
      <small class="count">{{ answered }}<span>/{{ all.length }}</span></small>
    </header>

    <main v-if="!done" ref="stage" class="stage">
      <Transition :name="dir > 0 ? 'fwd' : 'bwd'" mode="out-in" @before-enter="stage?.scrollTo(0, 0)">
        <section v-if="cur.t === 'intro'" key="intro" class="pane cover">
          <div class="scene" aria-hidden="true">
            <img class="land" src="/art/san/1.webp" alt=""><img class="board" src="/art/thuong/pop-khao-sat.webp" alt="">
            <Vet class="host" :mood="vetMood" :size="200" no-tap />
          </div>
          <div class="words">
            <h1>{{ TITLE[phase] }}</h1>
            <p class="sub">{{ phase === 'pre' ? 'Vài câu ngắn trước khi vào chơi.' : `Đã ${phase === 'mid' ? 'một' : 'hai'} tuần rồi. Làm lại để xem bạn tiến bộ thế nào.` }}</p>
            <ul class="facts">
              <li style="--i: 0"><Art name="book" :size="38" /><span><b>{{ all.length }}</b> câu</span></li>
              <li style="--i: 1"><Art name="dongho" :size="38" /><span><b>~10</b> phút</span></li>
              <li style="--i: 2"><Art name="dung" :size="38" /><span>Tự lưu</span></li>
            </ul>
            <p class="hint">Không có đúng sai ở phần khảo sát, cứ trả lời thật lòng.</p>
          </div>
          <div class="foot"><button class="btn" @click="resume">{{ answered ? `Làm tiếp (${answered}/${all.length})` : 'Bắt đầu' }}</button></div>
        </section>

        <section v-else-if="cur.t === 'sec'" :key="'s' + cur.n" class="pane cover sec" @click="next">
          <div class="scene" aria-hidden="true"><img class="isle" :src="`/art/dao/${art(cur.s)[1]}.webp`" alt=""></div>
          <div class="words">
            <p class="partno">Phần {{ cur.n + 1 }}<span>/{{ sections.length }}</span></p>
            <h1>{{ sectionName(cur.s) }}</h1>
            <p v-if="cur.s.likert" class="sub">Bạn đồng ý tới đâu?</p>
            <p v-else-if="cur.s.note" class="sub">{{ cur.s.note }}</p>
            <p class="hint">{{ cur.s.items.length }} câu</p>
          </div>
          <div class="foot"><button class="btn" @click.stop="next">{{ secDone(cur.s) ? 'Làm tiếp' : 'Vào phần này' }}</button></div>
        </section>

        <section v-else-if="cur.t === 'q'" :key="cur.q.code" class="pane qcard">
          <div class="ask">
            <span class="who" aria-hidden="true"><img class="be" :src="`/art/be/${hue}.webp`" alt=""><Vet :mood="vetMood" :size="big ? 148 : 92" no-tap no-shadow /></span>
            <p class="crumb"><Art :name="art(cur.s)[0]" :size="30" /><span>{{ sectionName(cur.s) }}</span><b>{{ cur.k + 1 }}/{{ cur.s.items.length }}</b></p>
            <div class="say">
              <h2 class="qt">{{ cur.q.text }}</h2>
              <p v-if="cur.q.multi" class="multi">Chọn tất cả ý đúng</p>
            </div>
          </div>

          <div v-if="cur.s.likert" class="likert" role="radiogroup" :aria-label="cur.q.text">
            <button v-for="(t, i) in LIKERT" :key="i" type="button" role="radio" class="card dot" :aria-checked="answers[cur.q.code] === i + 1" :aria-label="t" :style="{ '--i': i }" :class="{ on: answers[cur.q.code] === i + 1 }" @click="pick(cur.q, i + 1)"><span>{{ i + 1 }}</span></button>
            <div class="ends"><span>Không đồng ý</span><span>Đồng ý</span></div>
            <p class="picked" aria-live="polite">{{ answers[cur.q.code] ? LIKERT[answers[cur.q.code] - 1] : ' ' }}</p>
          </div>

          <div v-else class="opts" :class="{ grid: [2, 4].includes(cur.q.options?.length ?? 0) && (cur.q.options ?? []).every(o => o.t.length < 34) }">
            <button
              v-for="(o, i) in cur.q.options" :key="o.v" type="button" class="card opt" :style="{ '--i': i }"
              :role="cur.q.multi ? 'checkbox' : 'radio'" :aria-checked="cur.q.multi ? (answers[cur.q.code] ?? []).includes(o.v) : answers[cur.q.code] === o.v"
              :class="{ on: cur.q.multi ? (answers[cur.q.code] ?? []).includes(o.v) : answers[cur.q.code] === o.v }"
              @click="cur.q.multi ? toggle(cur.q, o.v) : pick(cur.q, o.v)"
            >
              <span class="num" :class="{ box: cur.q.multi }">{{ cur.q.multi ? '' : o.v }}<Icon v-if="cur.q.multi && (answers[cur.q.code] ?? []).includes(o.v)" name="check" :size="24" /></span><span class="ot">{{ lang === 'en' && o.t === 'Nam' ? 'Male' : o.t }}</span>
            </button>
          </div>
          <p v-if="err" class="err" role="alert"><Icon name="warn" :size="20" />{{ err }}</p>
          <div class="foot">
            <button v-if="cur.q.multi || has(cur.q.code)" class="btn" :disabled="!has(cur.q.code)" @click="advance">{{ fixing && firstMissing() < 0 ? 'Về trang nộp bài' : 'Tiếp' }}</button>
            <button v-if="fixing" class="linkbtn" type="button" @click="go(screens.length - 1)"><Icon name="back" :size="18" />Về trang nộp bài (còn {{ all.length - answered }} câu)</button>
          </div>
        </section>

        <section v-else key="review" class="pane review">
          <div class="rhead">
            <span class="who" aria-hidden="true"><img class="be" src="/art/be/1.webp" alt=""><Vet :mood="vetMood" :size="big ? 148 : 104" no-tap no-shadow /></span>
            <div class="say"><h1>{{ answered === all.length ? 'Xong hết rồi!' : 'Gần xong rồi' }}</h1>
              <p class="sub">{{ answered === all.length ? 'Xem lại nếu muốn, rồi nộp bài.' : `Còn ${all.length - answered} câu chưa trả lời.` }}</p></div>
          </div>
          <div class="map">
            <div v-for="(s, n) in sections" :key="s.id" class="row panel-3d" :style="{ '--i': n }">
              <p class="rlabel"><Art :name="art(s)[0]" :size="32" /><span>{{ n + 1 }}. {{ sectionName(s) }}</span></p>
              <div class="cells"><button v-for="(q, k) in s.items" :key="q.code" type="button" class="cell" :class="{ on: has(q.code) }" :aria-label="`${q.code}${has(q.code) ? ', đã trả lời' : ', chưa trả lời'}`" @click="fix(screens.findIndex(x => x.t === 'q' && x.q.code === q.code))">{{ k + 1 }}</button></div>
            </div>
          </div>
          <div class="foot">
            <p v-if="err" class="err" role="alert"><Icon name="warn" :size="20" />{{ err }}</p>
            <button class="btn" :disabled="sending" @click="ask">Nộp bài</button>
          </div>
        </section>
      </Transition>
    </main>

    <RewardStage v-if="done" tone="rang" label="Đã nộp bài" :fit="0.92">
      <template #hero>
        <img class="d-land" src="/art/san/1.webp" alt=""><img class="d-board" src="/art/thuong/pop-khao-sat.webp" alt="">
        <Vet class="d-vet" mood="cheer" :size="220" no-tap no-shadow />
      </template>
      <template #front><img v-for="k in 18" :key="k" class="bit" :src="`/art/giay/${BITS[k % BITS.length]}.webp`" alt="" :style="{ '--x': `${(k * 37) % 100}%`, '--d': `${600 + (k % 7) * 110}ms`, '--r': `${k * 47}deg` }"></template>
      <h1>Đã nộp bài!</h1>
      <p>Cảm ơn bạn. Vào chơi thôi.</p>
    </RewardStage>

    <Transition name="pop">
      <Pop v-if="asking" label="Nộp bài" art="thuong/pop-khao-sat" mood="determined" @close="asking = false">
        <h2>Nộp bài nhé?</h2>
        <p>Nộp rồi thì không sửa được nữa.</p>
        <div class="acts"><button class="btn ghost" @click="asking = false">Xem lại</button><button class="btn" :disabled="sending" @click="submit">{{ sending ? 'Đang nộp…' : 'Nộp' }}</button></div>
      </Pop>
    </Transition>
  </div>
</template>

<style scoped>
.pt { position: relative; isolation: isolate; height: 100dvh; display: flex; flex-direction: column; overflow: hidden; }
.top { flex: none; position: relative; z-index: 5; display: flex; align-items: center; gap: 14px; width: min(1000px, 100%); min-height: 76px; margin: 0 auto; padding: max(12px, env(safe-area-inset-top)) 16px 8px; }
.x { flex: none; width: 50px; height: 50px; display: grid; place-items: center; margin-bottom: 5px; padding: 0; border: 0; border-radius: 18px; background: var(--card); color: var(--muted); cursor: pointer; box-shadow: inset 0 1.5px 0 var(--lit), 0 5px 0 var(--edge), 0 12px 16px -10px var(--sh); transition: background-color 120ms, transform 90ms var(--ease), box-shadow 90ms var(--ease); }
.x:hover { background: var(--surface); } .x:active { transform: translateY(5px); box-shadow: 0 0 0 var(--edge); }
.track { position: relative; flex: 1; height: 26px; border-radius: 13px; background: color-mix(in srgb, var(--card) 72%, var(--edge)); box-shadow: inset 0 3px 5px var(--sh), 0 1.5px 0 var(--lit); overflow: hidden; }
.fill { position: absolute; inset: 4px auto 4px 4px; min-width: 18px; max-width: calc(100% - 8px); border-radius: 9px; background: var(--hue); box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.13); transition: width 700ms var(--spring), background-color 600ms; }
.fill::before { content: ''; position: absolute; left: 7px; right: 7px; top: 3px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.5); }
.tick { position: absolute; top: 50%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: var(--faint); opacity: 0.6; }
.tick.on { background: #fff; opacity: 1; }
.count { flex: none; min-width: 58px; text-align: right; font-weight: 900; font-size: calc(20px * var(--k)); color: var(--heading); font-variant-numeric: tabular-nums; }
.count span { color: var(--muted); font-size: 0.82em; }

.stage { position: relative; z-index: 1; flex: 1; min-height: 0; overflow: hidden auto; overscroll-behavior: contain; display: flex; flex-direction: column; align-items: center; padding: 4px 16px 0; }
.pane { flex: 1 0 auto; width: 100%; display: flex; flex-direction: column; gap: 16px; }
h1 { font-size: calc(33px * var(--k)); line-height: 1.12; letter-spacing: -0.02em; }
.sub { margin: 0; font-size: calc(20px * var(--k)); line-height: 1.4; font-weight: 700; color: var(--text); text-wrap: balance; }
.hint { margin: 0; color: var(--muted); font-size: calc(17px * var(--k)); line-height: 1.4; text-wrap: balance; }
/* nút chính dính mép dưới; phần trống trên nút giữ chỗ sẵn nên chọn đáp án không làm trang nhảy */
.foot { position: sticky; bottom: 0; z-index: 3; margin: auto -16px 0; padding: 14px 16px max(20px, env(safe-area-inset-bottom)); min-height: 98px; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.foot::before { content: ''; position: absolute; z-index: -1; inset: 0 -50vw; background: linear-gradient(transparent, var(--sb) 16px); }
.foot .btn { max-width: 460px; }
.foot:empty { position: static; } .foot:empty::before { display: none; }

/* bìa và đầu phần: điện thoại cảnh trên, lời dưới; máy tính lời trái, cảnh phải */
.cover { gap: 0; text-align: center; }
.cover .words { display: flex; flex-direction: column; align-items: center; gap: 12px; padding-bottom: 14px; }
.scene { --s: min(92vw, 44dvh, 420px); position: relative; flex: none; width: var(--s); height: calc(var(--s) * 0.86); margin: auto; }
.land { position: absolute; left: -9%; bottom: -3%; width: 118%; animation: bob 7s ease-in-out infinite alternate; }
.board { position: absolute; left: 4%; bottom: 35%; width: 42%; animation: drop 620ms var(--spring) 160ms both; }
.host { position: absolute; right: 2%; bottom: 34%; width: 52% !important; height: auto !important; aspect-ratio: 1; animation: drop 620ms var(--spring) 260ms both; }
.isle { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; animation: drop 640ms var(--spring) both, bob 7s ease-in-out 640ms infinite alternate; }
@keyframes bob { from { translate: 0 -4px; } to { translate: 0 6px; } }
@keyframes drop { from { transform: translateY(-40px) scale(0.94); opacity: 0; } }
.facts { list-style: none; display: grid; grid-template-columns: repeat(3, auto); justify-content: center; gap: 10px; margin: 6px 0 2px; padding: 0; }
.facts li { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 100px; padding: 12px 10px; border-radius: 22px; background: var(--card); box-shadow: var(--float); font-size: calc(17px * var(--k)); font-weight: 700; line-height: 1.2; animation: rise 420ms var(--ease) calc(200ms + var(--i) * 80ms) both; }
.facts b { color: var(--heading); font-weight: 900; }
.sec { cursor: pointer; }
.partno { margin: 0; padding: 5px 18px; border-radius: 999px; background: var(--hue); color: #fff; font-weight: 900; font-size: calc(19px * var(--k)); line-height: 1.4; }
.words > * { animation: rise 420ms var(--ease) both; } .words > :nth-child(2) { animation-delay: 60ms; } .words > :nth-child(3) { animation-delay: 110ms; } .words > :nth-child(4) { animation-delay: 160ms; }

/* câu hỏi: Ớt đứng sau tấm chữ (điện thoại), đứng cạnh trên mỏm đất (máy tính) */
.qcard, .review { max-width: 760px; }
.ask { position: relative; padding-top: 6px; }
.who { position: relative; display: grid; justify-items: center; } .who > * { grid-area: 1 / 1; }
.be { display: none; }
.ask .who { position: absolute; right: 10px; top: -8px; }
.crumb { display: flex; align-items: center; gap: 8px; min-height: 56px; margin: 0; padding-right: 100px; color: var(--heading); font-weight: 800; font-size: calc(16px * var(--k)); line-height: 1.2; }
.crumb b { flex: none; padding: 2px 10px; border-radius: 999px; background: var(--hue); color: #fff; font-weight: 900; font-size: calc(19px * var(--k)); font-variant-numeric: tabular-nums; }
.say { position: relative; padding: 18px 16px; border-radius: 24px; background: var(--card); box-shadow: var(--float); }
.qt { font-size: calc(21px * var(--k)); font-weight: 800; line-height: 1.4; white-space: pre-line; overflow-wrap: anywhere; text-wrap: pretty; }
.multi { display: inline-block; margin: 12px 0 0; padding: 4px 14px; border-radius: 999px; background: var(--gold-soft); color: var(--gold-ink); font-weight: 800; font-size: calc(17px * var(--k)); }
.opts { display: flex; flex-direction: column; gap: 10px; }
.opt { min-height: 62px; padding: 10px 14px; font: inherit; font-weight: 700; font-size: calc(18px * var(--k)); line-height: 1.35; animation: rise 380ms var(--ease) calc(60ms + var(--i) * 50ms) backwards; }
.num { flex: none; width: 42px; height: 42px; display: grid; place-items: center; border-radius: 14px; background: var(--surface); color: var(--muted); font-weight: 900; font-size: calc(18px * var(--k)); transition: background-color 140ms, color 140ms; }
.num.box { border: 2.5px solid var(--faint); background: var(--card); }
.on .num { border-color: var(--brand); background: var(--brand); color: #fff; animation: pop 320ms var(--spring); }
.ot { flex: 1; }
.likert { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-top: 6px; }
.dot { justify-content: center; min-height: 64px; padding: 0; color: var(--heading); font: inherit; font-weight: 900; font-size: calc(24px * var(--k)); animation: rise 380ms var(--ease) calc(60ms + var(--i) * 50ms) backwards; }
.dot.on { background: var(--brand); color: #fff; }
.ends { grid-column: 1 / -1; display: flex; justify-content: space-between; gap: 16px; color: var(--text); font-weight: 800; font-size: calc(17px * var(--k)); }
.picked { grid-column: 1 / -1; min-height: 1.5em; margin: 6px 0 0; text-align: center; color: var(--brand-ink); font-weight: 900; font-size: calc(21px * var(--k)); }
.linkbtn { display: inline-flex; align-items: center; gap: 6px; min-height: 48px; padding: 4px 16px; border: 0; border-radius: 16px; background: none; color: var(--brand-ink); font: inherit; font-weight: 800; font-size: calc(17px * var(--k)); cursor: pointer; }
.linkbtn:hover { background: var(--card); }
.err { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 0; padding: 12px 18px; border-radius: 18px; background: var(--red-soft); color: var(--red-ink); font-weight: 800; }
.foot .err { width: 100%; max-width: 460px; margin-bottom: 8px; }

.rhead { display: flex; align-items: center; gap: 12px; padding-top: 10px; }
.rhead .who { flex: none; } .rhead .say { flex: 1; min-width: 0; }
.rhead h1 { font-size: calc(26px * var(--k)); } .rhead .sub { margin-top: 4px; font-size: calc(18px * var(--k)); font-weight: 500; color: var(--muted); }
.map { display: grid; gap: 12px; }
.row { padding: 14px 14px 16px; border-radius: 22px; animation: rise 360ms var(--ease) calc(var(--i) * 40ms) both; }
.rlabel { display: flex; align-items: center; gap: 10px; margin: 0 0 10px; color: var(--heading); font-weight: 800; font-size: calc(18px * var(--k)); line-height: 1.25; }
.cells { display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); gap: 9px 6px; }
.cell { height: 44px; margin-bottom: 4px; padding: 0; border: 2px dashed var(--faint); border-radius: 14px; background: var(--card); color: var(--muted); font: inherit; font-weight: 900; font-size: calc(18px * var(--k)); cursor: pointer; box-shadow: 0 4px 0 var(--edge); transition: transform 90ms var(--ease), box-shadow 90ms var(--ease); }
.cell.on { border: 2px solid var(--green); background: var(--green-soft); color: var(--green-ink); box-shadow: 0 4px 0 var(--green-lip); }
.cell:active { transform: translateY(4px); box-shadow: 0 0 0 var(--edge); }

.acts { display: flex; gap: 12px; width: 100%; margin-top: 8px; } .acts .btn { flex: 1; }
.d-land { position: absolute; left: -4%; bottom: 2%; width: 108%; animation: bob 7s ease-in-out infinite alternate; }
.d-board { position: absolute; left: 8%; bottom: 37%; width: 40%; animation: drop 620ms var(--spring) 380ms both; }
.d-vet { position: absolute; right: 6%; bottom: 35%; width: 50% !important; height: auto !important; aspect-ratio: 1; animation: drop 620ms var(--spring) 500ms both; }
.bit { position: absolute; top: -40px; left: var(--x); width: 26px; animation: fall 2.6s cubic-bezier(0.3, 0.6, 0.6, 1) var(--d) both; }
@keyframes fall { to { transform: translateY(110vh) rotate(var(--r)); } }

/* nhịp chuyển câu giữ đúng như v1.1 để thời gian làm bài so được giữa các lần đo */
.fwd-enter-active, .fwd-leave-active, .bwd-enter-active, .bwd-leave-active { transition: transform 300ms var(--ease), opacity 220ms; }
.fwd-enter-from, .bwd-leave-to { transform: translateX(32px); opacity: 0; }
.fwd-leave-to, .bwd-enter-from { transform: translateX(-32px); opacity: 0; }

@media (min-width: 700px) {
  .opts.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 14px; }
  .opts { gap: 12px; } .map { grid-template-columns: 1fr 1fr; gap: 14px; }
  .qt { font-size: calc(25px * var(--k)); } .say { padding: 22px 26px; }
  .likert { gap: 14px; } .dot { min-height: 76px; }
}
@media (min-width: 900px), (orientation: landscape) and (max-height: 500px) and (min-width: 640px) {
  .cover { display: grid; grid-template: '. scene' 1fr 'words scene' auto 'foot scene' auto '. scene' 1.2fr / minmax(0, 1fr) minmax(0, 1.1fr); column-gap: 48px; max-width: 1120px; text-align: left; }
  .cover .scene { grid-area: scene; --s: min(46vw, 74dvh, 600px); } .cover .words { grid-area: words; align-items: flex-start; }
  .cover .foot { grid-area: foot; position: static; margin: 0; padding: 14px 0; align-items: flex-start; } .cover .foot::before { display: none; } .cover .foot .btn { max-width: 360px; }
  .cover h1 { font-size: calc(min(56px, 13dvh) * var(--k)); } .cover .sub { font-size: calc(22px * var(--k)); }
}
@media (min-width: 900px) and (min-height: 600px) {
  .qcard, .review { max-width: 820px; } .qcard > .ask { margin-top: auto; }
  .foot { padding-bottom: 28px; } .qcard .foot { position: static; margin-top: 0; margin-bottom: auto; } .qcard .foot::before { display: none; }
}
/* đủ chỗ hai bên thì Ớt ra đứng cạnh tấm câu hỏi */
@media (min-width: 1160px) and (min-height: 600px) {
  .qcard { max-width: 1000px; padding-left: 190px; } .qcard .foot { margin-left: 0; }
  .ask .who { right: calc(100% + 26px); top: 30px; } .crumb { padding-right: 0; }
  .be { display: block; width: 178px; align-self: end; margin: 0 -14px -66px; } .who :deep(.vet) { z-index: 1; align-self: end; }
  .ask .say::before { content: ''; position: absolute; left: -11px; top: 50%; width: 14px; height: 24px; background: var(--card); clip-path: polygon(100% 0, 100% 100%, 0 50%); translate: 0 -50%; }
  .rhead { gap: 30px; margin-bottom: 50px; }
}
@media (min-width: 900px) and (max-width: 1159px) { .cover { padding-inline: 20px; } .cover .scene { --s: 42vw; } }
@media (orientation: landscape) and (max-height: 500px) {
  .cover .words { gap: 8px; padding-bottom: 4px; } .cover h1 { font-size: calc(28px * var(--k)); } .cover .sub { font-size: calc(18px * var(--k)); }
  .facts { grid-template-columns: repeat(3, max-content); margin: 0; } .facts li { flex-direction: row; min-width: 0; padding: 4px 14px 4px 8px; white-space: nowrap; } .foot { padding-bottom: max(8px, env(safe-area-inset-bottom)); } .cover .foot { padding: 4px 0; min-height: 0; }
  .pane { gap: 10px; } .cover { gap: 0 32px; } .say { padding: 12px 18px; } .qt { font-size: calc(19px * var(--k)); } .dot { min-height: 54px; }
  .qcard .foot { position: static; } .qcard .foot::before { display: none; }
}
/* màn thấp: nhường chỗ cho câu hỏi */
@media (max-height: 600px) { .ask .who { display: none; } .crumb { min-height: 40px; padding-right: 0; } .foot { min-height: 84px; padding-top: 8px; } }
@media (max-width: 359px) { .facts { gap: 6px; } .facts li { min-width: 88px; padding-inline: 6px; } .likert { gap: 6px; } .say { padding: 14px 16px; } }
@media (prefers-reduced-motion: reduce) { .bit { display: none; } }
</style>
