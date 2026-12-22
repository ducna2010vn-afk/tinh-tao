<script setup lang="ts">
import { hasVi, trAsync, useT } from '~/composables/useT'
import { BEAT_IDS, MARK_MS, MS_PER_WORD, beatLen, phoneAt, words, type Film } from '~/utils/film'
import { CHAPTERS, type Item } from '~/utils/course'
import { NGUOI_POSES } from '~/components/FilmActor.vue'
import type { LensRect } from '~/components/FilmLens.vue'
import { SPEEDS, useFilm } from '~/composables/useFilm'

const props = defineProps<{ film: Film; next?: string }>()
const emit = defineEmits<{ end: []; done: []; skip: [sec: number, pct: number] }>()
const { t, lang } = useT()
const film = computed(() => props.film)
const sub = ref('')
const F = useFilm(film, k => (k === F.i.value ? sub.value : t(props.film.beats[k]?.say ?? '')))
const still = useMedia('(prefers-reduced-motion: reduce)')
const fine = useMedia('(hover: hover) and (pointer: fine)')
const root = ref<HTMLElement | null>(null)
const cam = ref<HTMLElement | null>(null)
const wrap = ref<HTMLElement | null>(null)
const phoneRef = ref<any>(null)
const segs = ref<HTMLElement[]>([])
const narrow = ref(false)

const id = computed(() => BEAT_IDS[F.i.value] ?? 'mo')
const playing = computed(() => F.state.value === 'playing')
const paused = computed(() => F.state.value === 'paused')
const ended = computed(() => F.state.value === 'ended')
const ph = computed(() => phoneAt(props.film, F.i.value))
const showPhone = computed(() => !!ph.value && (id.value === 'toi' || id.value === 'soi'))
const soi = computed(() => props.film.beats.find(b => b.id === 'soi'))
const soiAt = computed(() => F.tl.value[BEAT_IDS.indexOf('soi')]?.start ?? 0)
const chapter = computed(() => CHAPTERS[props.film.chapter - 1]?.title ?? '')
const item = computed<Item | null>(() => {
  const p = ph.value
  if (!p || (p.type === 'call' && id.value !== 'soi')) return null
  return {
    id: `phim-${props.film.id}`, kind: 'hotspot', chapter: props.film.chapter, diff: 1,
    channel: p.type === 'msg' ? p.channel : 'Cuộc gọi vừa nhận', sender: p.type === 'msg' ? p.sender : p.name,
    message: p.say, cues: id.value === 'soi' ? soi.value?.marks ?? [] : [],
  } as Item
})
const pose = computed(() => NGUOI_POSES[F.beat.value?.pose ?? (id.value === 'toi' ? 1 : 0)] ?? 'idle')
const sayLen = computed(() => words(F.beat.value?.say ?? '') * MS_PER_WORD)
const talking = computed(() => playing.value && !F.muted.value && F.beatT.value < sayLen.value)
const callAt = computed(() => (ph.value?.type === 'call' && id.value === 'toi' ? Math.floor(F.beatT.value / 250) * 250 : 0))
const callSpan = computed(() => (F.beat.value ? beatLen(F.beat.value) : 1))

watch(() => [F.beat.value?.say ?? '', lang.value] as const, ([v, l]) => {
  sub.value = t(v)
  if (l === 'en' && sub.value === v && hasVi(v)) trAsync(v).then(o => { if ((F.beat.value?.say ?? '') === v && lang.value === 'en') sub.value = o })
}, { immediate: true })
const subWords = computed(() => sub.value.split(/\s+/).filter(Boolean))
const wi = computed(() => (ended.value || still.value ? 999 : Math.floor(F.beatT.value / (sayLen.value / Math.max(1, subWords.value.length))) + 1))

const rects = ref<LensRect[]>([])
const floor = ref(0)
const lensAt = computed(() => Math.max(0, Math.min(rects.value.length - 1, Math.floor((F.beatT.value - 500) / MARK_MS))))
function measure() {
  if (id.value !== 'soi' || !wrap.value || !phoneRef.value) { rects.value = []; return }
  const busy = wrap.value.querySelector('.base')?.getAnimations?.({ subtree: true }).filter(a => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity) ?? []
  if (busy.length) { Promise.all(busy.map(a => a.finished.catch(() => null))).then(() => { if (id.value === 'soi') measure() }); return }
  const box = wrap.value.getBoundingClientRect()
  floor.value = Math.max(0, ...[...wrap.value.querySelectorAll<HTMLElement>('.base [data-region]')].map(e => (e.parentElement ?? e).getBoundingClientRect().bottom - box.top))
  const regs = (phoneRef.value.regions?.value ?? phoneRef.value.regions ?? []).filter((r: any) => r.type === 'cue' || r.type === 'mark')
  rects.value = regs.map((r: any) => {
    const el = wrap.value!.querySelector<HTMLElement>(`.base [data-region="${r.id}"]`)
    const b = el?.getBoundingClientRect()
    if (!el || !b) return null
    const lines = [...el.getClientRects()].filter(l => l.width > 2).map(l => ({ x: l.left - box.left, y: l.top - box.top, w: l.width, h: l.height }))
    return { x: b.left - box.left, y: b.top - box.top, w: b.width, h: b.height, why: r.why ?? '', lines }
  }).filter(Boolean)
}
let measureTimer: ReturnType<typeof setTimeout> | undefined
watch(id, v => {
  clearTimeout(measureTimer)
  if (v !== 'soi') { rects.value = []; return }
  measureTimer = setTimeout(measure, still.value ? 50 : 650)
})
const pickMark = (k: number) => F.seekT(soiAt.value + 500 + k * MARK_MS + 1)

let lastSeg = -1
watch([F.t, () => F.tl.value], () => {
  const t0 = F.t.value, k = F.i.value
  if (cam.value && !still.value) cam.value.style.transform = `scale(${1 + (F.total.value ? t0 / F.total.value : 0) * 0.05})`
  if (k !== lastSeg) { F.tl.value.forEach((_, j) => segs.value[j]?.style.setProperty('--f', j < k ? '1' : '0')); lastSeg = k }
  const s = F.tl.value[k]
  if (s) segs.value[k]?.style.setProperty('--f', String(Math.max(0, Math.min(1, (t0 - s.start) / (s.end - s.start)))))
}, { flush: 'post' })
const clock = (ms: number) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
const elapsed = computed(() => clock(F.t.value))

function syncAnims() {
  const list = root.value?.querySelector('.stage')?.getAnimations?.({ subtree: true }) ?? []
  for (const a of list) a.playbackRate = F.rate.value
}
watch([F.rate, F.i, showPhone, () => rects.value.length], () => nextTick(() => { syncAnims(); setTimeout(syncAnims, 80) }))

const ui = ref(true)
let uiTimer: ReturnType<typeof setTimeout> | undefined
function poke() {
  ui.value = true
  clearTimeout(uiTimer)
  uiTimer = setTimeout(() => { if (playing.value) ui.value = false }, 2600)
}
watch(playing, p => (p ? poke() : (ui.value = true)))

const glyph = ref<'play' | 'pause' | null>(null)
const glyphKey = ref(0)
function toggle() {
  if (!still.value) { glyph.value = playing.value ? 'pause' : 'play'; glyphKey.value++ }
  F.toggle()
  poke()
}

let downAt = 0, holdTimer: ReturnType<typeof setTimeout> | undefined
function down(e: PointerEvent) {
  if (e.button !== 0 || (e.target as Element).closest('button, a')) return
  downAt = performance.now()
  holdTimer = setTimeout(() => { if (playing.value) F.setHold(true) }, 280)
}
function up(e: PointerEvent) {
  clearTimeout(holdTimer)
  if (F.hold.value) { F.setHold(false); downAt = 0; return }
  if (!downAt || (e.target as Element).closest('button, a')) return
  downAt = 0
  if (!ended.value) toggle()
}
function cancel() { clearTimeout(holdTimer); downAt = 0; F.setHold(false) }

function stepSpeed(d: number) {
  const k = SPEEDS.indexOf(F.speed.value as any)
  F.setSpeed(SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, k + d))]!)
}
const cycleSpeed = () => F.setSpeed(SPEEDS[(SPEEDS.indexOf(F.speed.value as any) + 1) % SPEEDS.length]!)
const speedLabel = (s: number) => `${s}×`

let rightHeld = false
function key(e: KeyboardEvent) {
  if (e.metaKey || e.ctrlKey || e.altKey || (e.target as Element)?.closest?.('input, textarea, select')) return
  if ((e.key === ' ' || e.key === 'Enter') && (e.target as Element)?.matches?.('button:focus-visible, a:focus-visible')) return
  if (e.key === ' ' && (e.target as Element)?.closest?.('button, a')) (e.target as HTMLElement).blur()
  if (e.key === ' ' || e.key === 'k') { e.preventDefault(); if (!e.repeat) (ended.value ? replay() : toggle()) }
  else if (e.key === 'ArrowRight') { e.preventDefault(); if (e.repeat && playing.value) { rightHeld = true; F.setHold(true) } }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); if (!e.repeat) F.seek(F.i.value - (F.beatT.value < 1200 ? 1 : 0)) }
  else if (e.key === 'ArrowUp') { e.preventDefault(); stepSpeed(1) }
  else if (e.key === 'ArrowDown') { e.preventDefault(); stepSpeed(-1) }
  else if (e.key === 'm') F.toggleMute()
  else if (e.key === 'Escape') skip()
  else return
  poke()
}
function unfocus(e: MouseEvent) { if (e.detail > 0) (e.target as Element).closest<HTMLElement>('button, a')?.blur() }
function release() { clearTimeout(holdTimer); downAt = 0; if (rightHeld || F.hold.value) { rightHeld = false; F.setHold(false) } }
function keyup(e: KeyboardEvent) {
  if (e.key !== 'ArrowRight') return
  if (rightHeld) { rightHeld = false; F.setHold(false) } else if (!ended.value) F.seek(F.i.value + 1)
}

const left = ref(0)
let countdown: ReturnType<typeof setInterval> | undefined
watch(ended, e => {
  clearInterval(countdown)
  if (!e) return
  emit('done')
  if (!props.next) return
  left.value = 5
  countdown = setInterval(() => { if (--left.value <= 0) { clearInterval(countdown); emit('end') } }, 1000)
})
function replay() { clearInterval(countdown); left.value = 0; F.start(); poke() }
function skip() { const pct = F.pct.value; emit('skip', F.skip(), pct) }

const hint = ref(false)
let hintTimer: ReturnType<typeof setTimeout> | undefined
let ro: ResizeObserver | undefined
onMounted(() => {
  addEventListener('keydown', key)
  addEventListener('keyup', keyup)
  addEventListener('blur', release)
  root.value?.addEventListener('film:pause', () => F.pause())
  const st = root.value?.querySelector<HTMLElement>('.stage')
  ro = new ResizeObserver(() => {
    if (st) narrow.value = st.clientWidth < st.clientHeight * 1.5
    if (id.value === 'soi') { clearTimeout(measureTimer); measureTimer = setTimeout(measure, 120) }
  })
  if (root.value) ro.observe(root.value)
  F.start()
  if (fine.value) { hint.value = true; hintTimer = setTimeout(() => (hint.value = false), 4200) }
})
onBeforeUnmount(() => {
  removeEventListener('keydown', key)
  removeEventListener('keyup', keyup)
  removeEventListener('blur', release)
  ro?.disconnect()
  clearTimeout(uiTimer); clearTimeout(holdTimer); clearTimeout(measureTimer); clearTimeout(hintTimer); clearInterval(countdown)
})
const BEAT_NAME: Record<string, string> = { mo: 'Mở đầu', toi: 'Tin tới', soi: 'Soi dấu hiệu', chon: 'Chọn cách làm', nho: 'Ghi nhớ' }
</script>

<template>
  <div ref="root" class="film" data-film :data-beat-now="id" :class="[`b-${id}`, { still, 'with-phone': showPhone, idle: !ui, paused, ended }]" @pointermove="poke" @focusin="poke" @click="unfocus">
    <header class="top">
      <span class="where" data-no-tr><small>{{ t('Chương') }} {{ film.chapter }}</small><b>{{ t(chapter) }}</b></span>
      <span class="grow" />
      <button type="button" class="ctl" :aria-label="F.muted.value ? t('Bật lời đọc') : t('Tắt lời đọc')" :aria-pressed="!F.muted.value" @click="F.toggleMute(); poke()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none" /><path v-if="F.muted.value" d="m16 9.5 5 5m0-5-5 5" /><path v-else d="M16 9a4.2 4.2 0 0 1 0 6M18.6 6.5a8 8 0 0 1 0 11" /></svg>
      </button>
      <button type="button" class="pill" @click="skip">{{ t('Bỏ qua') }}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg></button>
    </header>

    <div class="stage" @pointerdown="down" @pointerup="up" @pointercancel="cancel" @pointerleave="cancel" @contextmenu.prevent>
      <div ref="cam" class="cam">
        <img v-if="film.scene" class="scene" :src="`/scenes/${film.scene}.svg`" alt="" draggable="false">
        <FilmActor class="cast" :who="film.cast.who" :pose="pose" :talk="talking" :paused="!playing || id === 'nho' || (showPhone && narrow)" />
      </div>

      <Transition name="phone">
        <div v-if="showPhone" ref="wrap" class="phone-wrap">
          <div class="base" data-tr-all>
            <PhoneScene v-if="item" ref="phoneRef" :item="item" />
            <CallScreen v-else-if="ph?.type === 'call'" :name="ph.name" :num="ph.num" :say="ph.say" :video="ph.video" :at="callAt" :span="callSpan" quiet />
          </div>
          <FilmLens v-if="id === 'soi' && rects.length" :rects="rects" :active="lensAt" :still="still" :rate="F.rate.value" :paused="!playing" :floor="floor" @pick="pickMark">
            <div class="mag-copy" data-tr-all><PhoneScene v-if="item" :item="item" /></div>
          </FilmLens>
        </div>
      </Transition>

      <Transition name="cut">
        <div v-if="id === 'chon' && F.beat.value?.outcomes" class="outcomes">
          <div class="oc bad">
            <span class="tag"><i><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></i>{{ t('Nếu làm theo') }}</span>
            <p>{{ F.beat.value.outcomes.bad }}</p>
          </div>
          <div class="oc good">
            <span class="tag"><i><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg></i>{{ t('Cách an toàn') }}</span>
            <p>{{ F.beat.value.outcomes.good }}</p>
          </div>
        </div>
      </Transition>

      <Transition name="cut">
        <div v-if="id === 'nho'" class="memo">
          <span class="memo-label">{{ t('Ghi nhớ') }}</span>
          <p class="stamp">{{ film.nho }}</p>
        </div>
      </Transition>

      <Transition name="glyph"><span v-if="glyph" :key="glyphKey" class="glyph" aria-hidden="true" @animationend="glyph = null">
        <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path v-if="glyph === 'pause'" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /><path v-else d="M8 5.2v13.6L19 12z" fill="currentColor" /></svg>
      </span></Transition>
      <Transition name="drop"><span v-if="F.hold.value" class="fast" aria-live="polite">2× <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true"><path d="M1 1l7 6-7 6zM11 1l7 6-7 6z" fill="currentColor" /></svg></span></Transition>
    </div>

    <p class="sub" aria-live="polite" data-no-tr>
      <span :key="F.i.value" class="line"><span v-for="(w, k) in subWords" :key="k" class="w" :class="{ on: k < wi }">{{ w }}{{ ' ' }}</span></span>
    </p>

    <nav class="hud" :aria-label="t('Điều khiển phim')">
      <div class="bar">
        <button v-for="(b, k) in film.beats" :key="b.id" :ref="el => { if (el) segs[k] = el as HTMLElement }" type="button" class="seg" :data-beat="b.id" :aria-label="t(BEAT_NAME[b.id]!)" :aria-current="k === F.i.value ? 'step' : undefined" @click="F.seek(k); poke()"><i /></button>
      </div>
      <div class="row">
        <button type="button" class="ctl big" :aria-label="playing ? t('Dừng') : t('Phát')" @click="ended ? replay() : toggle()">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path v-if="playing" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /><path v-else d="M8 5.2v13.6L19 12z" fill="currentColor" /></svg>
        </button>
        <span class="time"><b>{{ elapsed }}</b> / {{ clock(F.total.value) }}</span>
        <span class="grow" />
        <button type="button" class="pill speed" :aria-label="`${t('Tốc độ')} ${speedLabel(F.speed.value)}`" @click="cycleSpeed(); poke()">{{ speedLabel(F.speed.value) }}</button>
      </div>
    </nav>

    <Transition name="drop"><p v-if="hint" class="keys" aria-hidden="true" data-no-tr><span><kbd>Space</kbd>{{ t('dừng') }}</span><span><kbd>→</kbd>{{ t('giữ để tua 2×') }}</span><span><kbd>↑</kbd><kbd>↓</kbd>{{ t('tốc độ') }}</span></p></Transition>

    <Transition name="end">
      <div v-if="ended" class="endcard">
        <button type="button" class="btn go" @click="emit('end')">
          <span v-if="next && left > 0" class="count" :style="{ animationDuration: '5s' }" />
          <span class="go-label">{{ next ? t('Vào bài') : t('Xong') }}</span>
          <span v-if="next && left > 0" class="go-n" aria-hidden="true">{{ left }}</span>
        </button>
        <button type="button" class="pill ghost" @click="replay">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" /></svg>{{ t('Xem lại') }}
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.film { --ground: color-mix(in srgb, var(--brand) 14%, #0b1416); --surf: color-mix(in srgb, var(--brand) 20%, #111d20); --hair: color-mix(in srgb, var(--brand) 35%, #22333a); --ink1: #f4f9fb; --ink2: #a6bcc6;
  --glass: rgb(255 255 255 / 0.1); --glass2: rgb(255 255 255 / 0.18); --out: cubic-bezier(0.22, 1, 0.36, 1); --in: cubic-bezier(0.55, 0, 1, 0.45); --move: 700ms;
  position: fixed; inset: 0; z-index: 40; display: grid; grid-template-rows: auto minmax(0, 1fr) auto auto; grid-template-columns: minmax(0, 1fr); grid-template-areas: 'top' 'stage' 'sub' 'hud'; background: radial-gradient(120% 80% at 50% 40%, color-mix(in srgb, var(--brand) 24%, #0d1a1e), var(--ground)); color: var(--ink1);
  overflow: hidden; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
.film::before { content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none; opacity: 0.06;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
.still::before { display: none; }

.top { grid-area: top; display: flex; align-items: center; gap: 8px; padding: max(10px, env(safe-area-inset-top)) clamp(12px, 3vw, 32px) 0; }
.where { display: flex; align-items: baseline; gap: 10px; min-width: 0; white-space: nowrap; }
.where small { font-weight: 800; font-size: calc(12px * var(--k)); letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink2); }
.where b { font-weight: 800; font-size: calc(15px * var(--k)); color: var(--ink1); overflow: hidden; text-overflow: ellipsis; }
.grow { flex: 1; }

.stage { grid-area: stage; position: relative; margin: 12px clamp(14px, 4vw, 48px) 0; container: film / size; touch-action: manipulation; cursor: pointer; }
.cam { position: absolute; inset: 0; transform-origin: 50% 70%; will-change: transform; }
.still .cam { will-change: auto; }

.film { --ax: 34cqw; --as: 1; --ao: 1; --sx: 66cqw; --ss: 1; --so: 0.95; --phx: 50cqw; }
.scene { position: absolute; left: 0; bottom: 10cqh; width: min(40cqw, 56cqh, 420px); transform: translateX(calc(var(--sx) - 50%)) scale(var(--ss)); transform-origin: 50% 100%; opacity: var(--so); transition: transform var(--move) var(--out), opacity 500ms var(--out); }
.cam .cast { position: absolute; left: 0; bottom: 3cqh; height: min(66cqh, 54cqw); transform: translateX(calc(var(--ax) - 50%)) scale(var(--as)); transform-origin: 50% 100%; opacity: var(--ao); transition: transform var(--move) var(--out), opacity 420ms var(--out); }
.with-phone { --sx: 66cqw; --so: 0; --ss: 0.9; --ax: calc(var(--phx) - min(28.75cqh, 50cqw) - 24px - min(26cqh, 21cqw)); --as: 0.92; --phx: 64cqw; }
.b-chon { --as: 0.8; --ss: 0.8; --so: 0.55; }
.b-nho { --ao: 0; --as: 0.9; --so: 0; --ss: 0.9; }

.phone-wrap { --w: min(57.5cqh, 100cqw); position: absolute; bottom: 0; left: calc(var(--phx) - var(--w) / 2); width: var(--w); aspect-ratio: 402 / 699; cursor: default; }
.phone-wrap::before { content: ''; position: absolute; left: 6%; right: 6%; bottom: -14px; height: 40px; border-radius: 50%; background: radial-gradient(closest-side, oklch(0 0 0 / 0.5), transparent); }
.phone-wrap .base, .phone-wrap :deep(.mag) { position: absolute; inset: 0; }
.phone-wrap :deep(.phone) { width: 100%; height: 100%; box-shadow: 0 0 0 1px oklch(1 0 0 / 0.06), 0 30px 60px -30px oklch(0 0 0 / 0.7); }
.phone-wrap :deep(.callwrap) { display: block; height: 100%; }
.phone-wrap :deep(.device) { width: 100%; height: 100%; aspect-ratio: auto; animation: none; }
.mag-copy { position: absolute; inset: 0; }
@container film (max-height: 520px) or (max-width: 300px) {
  .phone-wrap :deep(.zh > .icon:not(:first-child)) { display: none; }
}
.phone-enter-active { transition: transform 600ms var(--out), opacity 500ms var(--out); }
.phone-leave-active { transition: transform 420ms var(--in), opacity 380ms var(--in); }
.phone-enter-from { transform: translateY(40px); opacity: 0; }
.phone-leave-to { transform: translateY(24px); opacity: 0; }

@container film (max-aspect-ratio: 3 / 2) {
  .cam .cast { bottom: 20cqh; height: min(56cqh, 62cqw); }
  .scene { bottom: 26cqh; width: min(44cqw, 50cqh, 360px); }
  .film .cast { --ax: 32cqw; }
  .film .scene { --sx: 71cqw; }
  .with-phone .cast { --ax: 18cqw; --ao: 0; --as: 0.9; }
  .with-phone .phone-wrap { --phx: 50cqw; }
}
@container film (max-aspect-ratio: 3 / 2) and (min-aspect-ratio: 1 / 1) {
  .cam .cast { bottom: 6cqh; }
  .scene { bottom: 12cqh; }
}
@container film (max-aspect-ratio: 3 / 2) and (min-aspect-ratio: 6 / 5) {
  .with-phone .phone-wrap { --phx: calc(28.75cqh + 6cqw); }
}

.outcomes { position: absolute; inset: 4% 0 auto; display: flex; justify-content: center; align-items: stretch; gap: clamp(12px, 2.4vw, 28px); z-index: 1; }
.oc { width: min(300px, 44%); padding: 16px 18px 18px; border-radius: 20px; background: var(--surf); border: 1px solid var(--hair); box-shadow: inset 0 1px 0 oklch(1 0 0 / 0.1), 0 20px 40px -16px oklch(0 0 0 / 0.65); animation: oc 520ms var(--out) both; }
.oc p { margin: 10px 0 0; font-weight: 800; font-size: calc(17px * var(--k)); line-height: 1.35; color: var(--ink1); }
.tag { display: inline-flex; align-items: center; gap: 8px; font-weight: 800; font-size: calc(13px * var(--k)); letter-spacing: 0.02em; }
.tag i { width: 24px; height: 24px; display: grid; place-items: center; border-radius: 50%; }
.bad .tag { color: #fda4af; } .bad .tag i { background: rgb(251 113 133 / 0.18); }
.good .tag { color: #86efac; } .good .tag i { background: rgb(74 222 128 / 0.18); }
.bad { border-color: rgb(251 113 133 / 0.3); }
.good { border-color: rgb(74 222 128 / 0.35); animation-delay: 450ms; }
@keyframes oc { from { opacity: 0; transform: translateY(14px); } }

.memo { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; text-align: center; }
.memo-label { font-weight: 900; font-size: calc(13px * var(--k)); letter-spacing: 0.08em; text-transform: uppercase; color: var(--gold); }
.stamp { margin: 0; max-width: 17ch; padding: 18px 24px; border: 2px solid var(--gold); border-radius: 18px; color: var(--ink1); background: color-mix(in srgb, var(--gold) 10%, var(--ground)); font-weight: 900; font-size: calc(clamp(24px, 2.4vw + 14px, 42px) * var(--k)); letter-spacing: -0.015em; line-height: 1.15; transform: rotate(-1.5deg); box-shadow: 0 24px 48px -20px oklch(0 0 0 / 0.7); animation: stamp 300ms var(--out) both; }
@keyframes stamp { from { transform: rotate(-1.5deg) translateY(10px); opacity: 0; } }

.glyph { position: absolute; left: 50%; top: 50%; width: 76px; height: 76px; margin: -38px 0 0 -38px; display: grid; place-items: center; border-radius: 50%; background: rgb(0 0 0 / 0.5); color: #fff; pointer-events: none; animation: glyph 620ms var(--out) both; z-index: 2; }
@keyframes glyph { 0% { opacity: 0; transform: scale(0.9); } 25% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.12); } }
.fast { position: absolute; top: 4px; left: 50%; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 999px; background: rgb(0 0 0 / 0.55); color: #fff; font-weight: 900; font-size: 15px; pointer-events: none; z-index: 2; }
.fast svg { animation: chev 700ms ease-in-out infinite; }
@keyframes chev { 50% { opacity: 0.45; } }
.paused .stage :deep(*) { animation-play-state: paused !important; }
.paused .glyph { animation-play-state: running !important; }

.sub { grid-area: sub; margin: clamp(20px, 3.6vh, 40px) auto 14px; padding: 0 16px; max-width: min(36ch, 100%); min-height: calc(2lh); text-align: center; font-weight: 800; font-size: calc(clamp(18px, 1.1vw + 12px, 25px) * var(--k)); line-height: 1.35; text-wrap: balance; text-shadow: 0 1px 2px rgb(0 0 0 / 0.5); pointer-events: none; }
.line { display: inline; }
.w { opacity: 0.42; transition: opacity 140ms var(--out); }
.w.on { opacity: 1; }

.hud { grid-area: hud; padding: 0 clamp(12px, 3vw, 32px) max(10px, env(safe-area-inset-bottom)); }
.top, .hud .row { transition: opacity 280ms var(--out), transform 280ms var(--out); }
.idle .top { opacity: 0; transform: translateY(-8px); pointer-events: none; }
.idle .hud .row { opacity: 0; transform: translateY(8px); pointer-events: none; }
.hud .row { display: flex; align-items: center; gap: 10px; }
.bar { display: flex; gap: 4px; margin-block: -8px; }
.seg { flex: 1; position: relative; height: 44px; border: 0; padding: 0; background: none; cursor: pointer; }
.seg::before, .seg i { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 4px; margin-top: -2px; border-radius: 2px; background: rgb(255 255 255 / 0.22); transition: transform 160ms var(--out); }
.seg i { background: var(--ink1); transform-origin: left; transform: scaleX(var(--f, 0)); transition: none; }
@media (hover: hover) { .seg:hover::before { transform: scaleY(1.6); } .seg:hover i { transform: scaleX(var(--f, 0)) scaleY(1.6); } }
.idle .seg::before { background: rgb(255 255 255 / 0.14); }
.time { font-weight: 800; font-size: calc(14px * var(--k)); color: var(--ink2); font-variant-numeric: tabular-nums; }
.time b { color: var(--ink1); font-weight: 800; }

.ctl { flex: none; width: 44px; height: 44px; display: grid; place-items: center; border: 0; border-radius: 50%; background: var(--glass); color: var(--ink1); cursor: pointer; transition: background-color 120ms var(--out), transform 120ms var(--out); }
.ctl.big { width: 48px; height: 48px; background: var(--ink1); color: #0b1416; }
.pill { flex: none; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; padding: 0 14px 0 16px; border: 0; border-radius: 999px; background: var(--glass); color: var(--ink1); font: inherit; font-weight: 800; font-size: calc(15px * var(--k)); cursor: pointer; transition: background-color 120ms var(--out), transform 120ms var(--out); }
.pill.speed { min-width: 64px; justify-content: center; padding: 0 14px; font-variant-numeric: tabular-nums; }
@media (hover: hover) { .ctl:hover, .pill:hover { background: var(--glass2); } .ctl.big:hover { background: #fff; } }
.ctl:active, .pill:active { transform: scale(0.94); }
.ctl:focus-visible, .pill:focus-visible, .seg:focus-visible, .btn.go:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }

.keys { position: absolute; left: 50%; top: 14px; transform: translateX(-50%); margin: 0; display: inline-flex; align-items: center; gap: 16px; padding: 8px 16px; border-radius: 999px; background: rgb(0 0 0 / 0.55); color: var(--ink2); font-weight: 700; font-size: 13px; white-space: nowrap; pointer-events: none; z-index: 3; }
.keys span { display: inline-flex; align-items: center; gap: 6px; }
.keys kbd { min-width: 22px; padding: 2px 6px; border-radius: 6px; background: rgb(255 255 255 / 0.14); color: var(--ink1); font: inherit; font-weight: 800; text-align: center; }

.endcard { position: absolute; left: 0; right: 0; bottom: max(24px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; gap: 10px; z-index: 3; }
.btn.go { position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; gap: 10px; width: min(320px, calc(100% - 48px)); min-height: 52px; border-radius: 16px; }
.btn.go .count { position: absolute; inset: 0; background: rgb(255 255 255 / 0.22); transform-origin: left; animation: count linear both; }
.go-label { position: relative; }
.go-n { position: relative; min-width: 26px; height: 26px; display: grid; place-items: center; border-radius: 50%; background: rgb(255 255 255 / 0.24); font-size: 14px; font-variant-numeric: tabular-nums; }
@keyframes count { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.pill.ghost { background: transparent; color: var(--ink2); }
.ended .sub, .ended .hud { opacity: 0; pointer-events: none; }
.end-enter-active { transition: opacity 320ms var(--out) 120ms, transform 320ms var(--out) 120ms; }
.end-enter-from { opacity: 0; transform: translateY(12px); }

.cut-enter-active { transition: opacity 450ms var(--out), transform 450ms var(--out); }
.cut-leave-active { transition: opacity 260ms var(--in), transform 260ms var(--in); }
.cut-enter-from { opacity: 0; transform: translateY(16px); }
.cut-leave-to { opacity: 0; transform: translateY(-10px); }
.glyph-leave-active { display: none; }
.drop-enter-active, .drop-leave-active { transition: opacity 200ms var(--out), transform 200ms var(--out); }
.drop-enter-from, .drop-leave-to { opacity: 0; transform: translate(-50%, -6px); }

@media (max-width: 599px) {
  .stage { margin-top: 8px; }
  .outcomes { flex-direction: column; align-items: center; inset: 0 0 auto; gap: 10px; }
  .oc { width: min(340px, 100%); padding: 12px 16px 14px; }
  .oc p { margin-top: 6px; font-size: calc(16px * var(--k)); }
  .keys { display: none; }
  .sub { margin-top: 18px; }
}
@media (max-width: 419px) {
  .where { flex-direction: column; align-items: flex-start; gap: 0; line-height: 1.2; }
}
@media (orientation: landscape) and (max-height: 500px) {
  .film { grid-template-columns: minmax(0, 1fr) minmax(260px, 40%); grid-template-rows: auto minmax(0, 1fr) auto; grid-template-areas: 'stage top' 'stage sub' 'stage hud'; }
  .stage { margin: max(8px, env(safe-area-inset-top)) 0 max(8px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
  .top { padding-right: max(14px, env(safe-area-inset-right)); }
  .where { flex-direction: column; align-items: flex-start; gap: 0; line-height: 1.2; }
  .sub { align-self: center; margin: 0; padding: 0 max(16px, env(safe-area-inset-right)) 0 16px; max-width: none; font-size: calc(17px * var(--k)); min-height: auto; text-align: left; text-wrap: pretty; }
  .hud { padding-right: max(14px, env(safe-area-inset-right)); }
  .endcard { left: auto; right: 0; width: max(260px, 40%); }
  .keys { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .oc, .stamp, .glyph, .fast svg { animation: none; }
  .scene, .cam .cast { transition: opacity 200ms linear; }
}
</style>
