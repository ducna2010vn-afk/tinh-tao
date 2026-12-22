import { beatAt, timeline, words, MS_PER_WORD, type Film } from '~/utils/film'
import { hushSpeech, useSound } from './useSound'

export type FilmState = 'idle' | 'playing' | 'paused' | 'ended'
export const SPEEDS = [1, 1.5, 2] as const

export function useFilm(film: Ref<Film | null>, line: (k: number) => string = k => film.value?.beats[k]?.say ?? '') {
  const { speak } = useSound()
  const { state: store } = useStore()
  const state = ref<FilmState>('idle')
  const t = ref(0)
  const speed = ref<number>(1)
  const hold = ref(false)
  const muted = ref(!store.value.settings.sound)
  const tl = computed(() => (film.value ? timeline(film.value) : []))
  const total = computed(() => tl.value.at(-1)?.end ?? 0)
  const i = computed(() => beatAt(tl.value, t.value))
  const beat = computed(() => film.value?.beats[i.value] ?? null)
  const beatT = computed(() => t.value - (tl.value[i.value]?.start ?? 0))
  const rate = computed(() => (hold.value ? 2 : speed.value))
  const pct = computed(() => (total.value ? Math.round(Math.min(100, (t.value / total.value) * 100)) : 0))
  let raf = 0, last = 0, token = 0, spokenFor = -1, talking = false, waited = 0, heard = -1, from = 0

  const clockWord = (n: number) => Math.floor(beatT.value / (words(beat.value?.say ?? '') * MS_PER_WORD / Math.max(1, n)))
  function nowWord(): number {
    const n = line(i.value).split(/\s+/).filter(Boolean).length
    if (heard >= 0) return Math.min(n - 1, heard)
    return Math.min(n - 1, clockWord(n))
  }

  function say(k: number, start = 0) {
    const my = ++token
    spokenFor = k
    talking = false
    heard = -1
    if (muted.value || !film.value) { hushSpeech(); return }
    const all = line(k).split(/\s+/).filter(Boolean)
    if (start >= all.length) return
    from = start
    const text = all.slice(start).join(' ')
    const ends: number[] = []
    let c = 0
    for (const w of all.slice(start)) { ends.push(c); c += w.length + 1 }
    talking = true
    speak(text, true, undefined, Math.min(2, 0.95 * rate.value), ch => {
      if (my !== token) return
      let w = 0
      while (w + 1 < ends.length && ends[w + 1]! <= ch) w++
      heard = from + w
    }).then(() => { if (my === token) { talking = false; heard = -1 } })
  }
  function hush() { token++; talking = false; heard = -1; hushSpeech() }
  function again() {
    if (state.value !== 'playing' || muted.value) return
    const w = talking ? nowWord() : -1
    hush()
    if (w >= 0) say(i.value, w)
  }

  function tick(now: number) {
    const dt = Math.max(0, Math.min(100, now - last))
    last = now
    if (state.value === 'playing' && film.value) {
      if (spokenFor !== i.value) { say(i.value, Math.max(0, clockWord(line(i.value).split(/\s+/).filter(Boolean).length))); waited = 0 }
      const end = tl.value[i.value]!.end
      let nt = t.value + dt * rate.value
      if (nt >= end && talking) {
        waited += dt
        const cap = words(film.value.beats[i.value]!.say) * MS_PER_WORD * 0.6 + 1500
        if (waited < cap) nt = end - 1
        else talking = false
      }
      if (nt >= total.value) { t.value = total.value; state.value = 'ended'; hush(); return }
      t.value = nt
    }
    if (state.value === 'playing') raf = requestAnimationFrame(tick)
  }
  const loop = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(tick) }

  let resumeAt = -1
  function start() { if (!film.value) return; hush(); t.value = 0; spokenFor = -1; resumeAt = -1; state.value = 'playing'; loop() }
  function pause() {
    if (state.value !== 'playing') return
    resumeAt = talking ? nowWord() : -1
    state.value = 'paused'
    hush()
    spokenFor = i.value
  }
  function resume() {
    if (state.value === 'ended') return start()
    if (state.value !== 'paused') return
    state.value = 'playing'
    if (resumeAt >= 0 && spokenFor === i.value) say(i.value, resumeAt)
    resumeAt = -1
    loop()
  }
  const toggle = () => (state.value === 'playing' ? pause() : resume())
  function seekT(ms: number) {
    if (!film.value) return
    t.value = Math.max(0, Math.min(ms, total.value - 1))
    hush()
    spokenFor = -1
    resumeAt = -1
    if (state.value === 'ended' || state.value === 'idle') { state.value = 'playing'; loop() }
  }
  const seek = (k: number) => seekT(tl.value[Math.max(0, Math.min(k, tl.value.length - 1))]?.start ?? 0)
  function setSpeed(s: number) { if (speed.value === s) return; speed.value = s; again() }
  function setHold(on: boolean) { if (hold.value === on) return; hold.value = on; again() }
  function skip() { const s = Math.round(t.value / 1000); stop(); if (state.value === 'playing') state.value = 'paused'; return s }
  function toggleMute() {
    muted.value = !muted.value
    if (muted.value) { hush(); return }
    if (state.value === 'playing') say(i.value, Math.max(0, nowWord()))
    else if (state.value === 'paused') resumeAt = Math.max(0, nowWord())
  }
  function stop() { hush(); cancelAnimationFrame(raf) }
  onBeforeUnmount(stop)

  return { state, t, tl, total, i, beat, beatT, pct, muted, speed, hold, rate, start, pause, resume, toggle, seek, seekT, setSpeed, setHold, skip, toggleMute, stop }
}
