import type { PretestStatus } from './usePretest'
import { freshProgress, PROGRESS_KEYS } from '~/utils/reward'
export type PublicUser = { uid: string; email: string; name: string }

const user = ref<PublicUser | null>(null)
const ready = ref(false)
const SYNC = ['settings', 'profile'] as const
const GUEST_KEY = 'tinhtao:guest'
const VISIT_KEY = 'cs-visit'
let pushTimer: ReturnType<typeof setTimeout> | undefined
let watching = false
let starting: Promise<void> | null = null

export function useAccount() {
  const { state } = useStore()
  const router = useRouter()
  const pretest = usePretest()
  const pick = () => Object.fromEntries(SYNC.map(k => [k, (state.value as any)[k]]))

  async function push() {
    if (!user.value) return
    await $fetch('/api/me/progress', { method: 'PUT', body: pick() }).catch(() => {  })
    await pretest.refresh()
    const to = pretestRedirect(router.currentRoute.value.path, state.value.profile)
    if (to) await router.replace(to)
  }
  type Signed = { user: PublicUser | null; progress?: any; pretest?: PretestStatus; features?: any }
  async function pull(r: Signed) {
    const uid = user.value!.uid, remote = r.progress
    if (!remote) return
    const s = state.value as any
    if (!s.account) localStorage.setItem(GUEST_KEY, JSON.stringify(Object.fromEntries(PROGRESS_KEYS.map(k => [k, s[k]]))))
    const same = s.account === uid
    for (const k of PROGRESS_KEYS) s[k] = remote[k]
    if (!same) s.settings = { ...s.settings, ...(remote.settings ?? {}) }
    s.profile = remote.profile ?? s.profile
    s.account = uid
    if (JSON.stringify(pick()) !== JSON.stringify({ settings: remote.settings, profile: remote.profile })) return push()
    pretest.set(r.pretest ?? null)
    const to = pretestRedirect(router.currentRoute.value.path, state.value.profile)
    if (to) await router.replace(to)
  }
  function startSync() {
    if (watching) return
    watching = true
    watch(() => SYNC.map(k => JSON.stringify((state.value as any)[k])).join('|'), () => {
      if (!user.value) return
      clearTimeout(pushTimer); pushTimer = setTimeout(push, 1500)
    })
  }
  const init = () => (starting ??= run().finally(() => { starting = null }))
  async function run() {
    if (ready.value) return
    let first = true
    try { first = !sessionStorage.getItem(VISIT_KEY); sessionStorage.setItem(VISIT_KEY, '1') } catch {}
    const r = await $fetch<Signed>('/api/session', { query: first ? { v: 1 } : {} }).catch((e) => {
      if (!e?.response || !navigator.onLine) {
        useState('offline').value = true
        const again = () => { ready.value = false; init() }
        // máy báo vẫn có mạng (chỉ máy chủ không tới được) thì sự kiện online không bao giờ đến: tự thử lại
        if (navigator.onLine) setTimeout(again, 10_000)
        else addEventListener('online', again, { once: true })
      }
      return { user: null } as Signed
    })
    if (r.features) useState('offline').value = false
    setFeatures(r.features)
    user.value = r.user
    ready.value = true
    startSync()
    if (user.value) await pull(r)
  }
  async function signedIn(r: Signed) { setFeatures(r.features); user.value = r.user; startSync(); await pull(r) }
  async function login(ident: string, password: string) {
    await signedIn(await $fetch<Signed>('/api/auth/login', { method: 'POST', body: { ident, password } }))
  }
  async function register(name: string, password: string) {
    await signedIn(await $fetch<Signed>('/api/auth/register', { method: 'POST', body: { name, password } }))
  }
  async function logout() {
    await push()
    await $fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    user.value = null
    pretest.clear()
    // cờ của tài khoản thực nghiệm (ẩn tiếng Anh...) không được dính sang khách
    setFeatures((await $fetch<Signed>('/api/session').catch(() => null))?.features)
    const s = state.value as any
    let guest: any = null
    try { guest = JSON.parse(localStorage.getItem(GUEST_KEY) || 'null') } catch {  }
    Object.assign(s, { ...freshProgress(), ...(guest ?? {}), account: undefined })
    localStorage.removeItem(GUEST_KEY)
  }
  return { user, ready, init, signedIn, login, register, logout, push }
}
