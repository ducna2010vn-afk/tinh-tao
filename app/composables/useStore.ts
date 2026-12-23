import { migrateCourse, mmss } from '~/utils/course'
import { freshProgress, streakNow as streakOf, type Progress } from '~/utils/reward'
type Settings = { sound: boolean; speak: boolean; size: 'md' | 'lg' | 'xl'; theme?: string; mode?: 'auto' | 'light' | 'dark'; shortName?: boolean; noteSeen?: number; lang?: 'vi' | 'en'; sus?: import('~/data/sus').SusAsk }
export type Age = '<13' | '13-17' | '18-59' | '60+'
type Profile = { age: Age; consent: boolean; slow: boolean; asked?: boolean }
type State = Progress & {
  settings: Settings
  profile?: Profile
  events: any[]
  sent: number
  player: string
  account?: string
}

const KEY = 'tinhtao:v2'
const EKEY = 'tinhtao:ev'

function load(): State {
  const fresh: State = {
    ...freshProgress(), events: [], sent: 0,
    settings: { sound: true, speak: false, size: 'md' },
    player: 'p_' + Math.random().toString(36).slice(2, 10),
  }
  let saved: any = {}, ev: any[] | null = null
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null') ?? (({ settings, profile, player, sent }) => ({ settings, profile, player, sent }))(JSON.parse(localStorage.getItem('tinhtao:v1') || '{}')) } catch {  }
  for (const k of Object.keys(saved)) if (saved[k] === undefined) delete saved[k]
  if (saved.done && saved.cv === undefined) { saved.done = migrateCourse(saved.done); saved.cv = 2 }
  try { ev = JSON.parse(localStorage.getItem(EKEY) || 'null') } catch {  }
  return { ...fresh, ...saved, events: markRaw(ev ?? saved.events ?? []) }
}

const state = ref<State>(load())
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {  } }
watch(state, ({ events, ...rest }) => save(KEY, rest), { deep: true })
let evTimer: ReturnType<typeof setTimeout> | undefined
const writeEvents = () => { clearTimeout(evTimer); save(EKEY, state.value.events) }
addEventListener('pagehide', writeEvents)
// trang pre-test là công cụ đo, luôn nền sáng để mọi lần đo giống nhau
export const forceLight = ref(false)
// pre-test và admin giữ giao diện v1.1 (assets/cu.css); gọi trong setup của trang
const oldLook = ref(false)
export const useOldLook = () => {
  oldLook.value = true
  useHead({ meta: [{ name: 'theme-color', content: '#00537a' }] })
  onScopeDispose(() => { oldLook.value = false })
}
watchEffect(() => {
  document.documentElement.classList.toggle('cu', oldLook.value)
  document.documentElement.dataset.size = state.value.settings.size
  document.documentElement.dataset.theme = state.value.settings.theme ?? 'bien'
  document.documentElement.dataset.mode = forceLight.value ? 'light' : state.value.settings.mode ?? 'light'
})

let flushing = false
async function flush() {
  const s = state.value
  if (flushing) return
  flushing = true
  try {
    await sendEvents(s, batch => $fetch('/api/events', { method: 'POST', body: { player: s.player, age: s.profile!.age, events: batch, ctx: { size: s.settings.size, speak: !!s.settings.speak, touch: matchMedia('(pointer: coarse)').matches } } }), () => !!s.profile?.consent)
  } finally { flushing = false }
}
setTimeout(flush, 3000)
export function takeEvents(): { body: object; done: () => void } | null {
  const s = state.value
  if (flushing || !s.profile?.consent || s.profile.age === '<13' || s.sent >= s.events.length) return null
  const events = s.events.slice(s.sent, s.sent + 200), n = events.length
  flushing = true
  return {
    body: { player: s.player, age: s.profile.age, events, ctx: { size: s.settings.size, speak: !!s.settings.speak, touch: matchMedia('(pointer: coarse)').matches } },
    done: () => { flushing = false; s.sent += n },
  }
}
export const releaseEvents = () => { flushing = false }

const now = ref(Date.now())
setInterval(() => (now.value = Date.now()), 1000)
export function useStore() {
  function log(e: Record<string, any>) {
    const s = state.value
    s.events.push({ t: new Date().toISOString(), ...e })
    if (s.events.length > 5000) { const cut = s.events.length - 5000; s.events.splice(0, cut); s.sent = Math.max(0, s.sent - cut) }
    clearTimeout(evTimer); evTimer = setTimeout(writeEvents, 800)
  }
  const streakNow = computed(() => streakOf(state.value, now.value))
  const boostLeft = computed(() => Math.max(0, (state.value.boost?.until ?? 0) - now.value))
  const boostX = computed(() => (boostLeft.value > 0 ? state.value.boost!.x ?? 2 : 1))
  const boostLabel = computed(() => mmss(Math.ceil(boostLeft.value / 1000)))
  return { state, log, streakNow, boostLeft, boostX, boostLabel, now }
}
