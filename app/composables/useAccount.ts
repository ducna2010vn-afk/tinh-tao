import { freshProgress, PROGRESS_KEYS } from '~/utils/reward'
// Tài khoản người chơi (email + mật khẩu, hoặc không đăng nhập) và đồng bộ tiến độ lên máy chủ.
// Không đăng nhập: mọi bài mở sẵn (trừ rương). Đăng nhập: mở dần từng bài, tiến độ lưu trên máy chủ, dùng được trên nhiều máy.
export type PublicUser = { uid: string; email: string; name: string }

const user = ref<PublicUser | null>(null)
const ready = ref(false)
// Trình duyệt chỉ gửi cài đặt và hồ sơ; tiến độ (KN, bài, chuỗi, vật phẩm…) do máy chủ tính qua /api/run nên lấy về là dùng.
const SYNC = ['settings', 'profile'] as const
const GUEST_KEY = 'tinhtao:guest'
let pushTimer: ReturnType<typeof setTimeout> | undefined
let watching = false

export function useAccount() {
  const { state } = useStore()
  const router = useRouter()
  const pretest = usePretest()
  const pick = () => Object.fromEntries(SYNC.map(k => [k, (state.value as any)[k]]))

  async function push() {
    if (!user.value) return
    await $fetch('/api/me/progress', { method: 'PUT', body: pick() }).catch(() => { /* mất mạng: lần thay đổi sau gửi lại */ })
    // Hồ sơ (đồng ý nghiên cứu) vừa lưu: hỏi lại máy chủ có phải làm bài khảo sát không, đang ở trang trò chơi thì chuyển đi.
    await pretest.refresh()
    const to = pretestRedirect(router.currentRoute.value.path, state.value.profile)
    if (to) await router.replace(to)
  }
  // Tiến độ là của từng tài khoản: lấy bản trên máy chủ. Máy đang giữ tiến độ khách thì cất sang bên, đăng xuất thì trả lại.
  async function pull() {
    const uid = user.value!.uid
    const r = await $fetch<{ progress: any }>('/api/me/progress').catch(() => null)
    if (!r?.progress) return
    const s = state.value as any, remote = r.progress
    if (!s.account) localStorage.setItem(GUEST_KEY, JSON.stringify(Object.fromEntries(PROGRESS_KEYS.map(k => [k, s[k]]))))
    const same = s.account === uid
    for (const k of PROGRESS_KEYS) s[k] = remote[k]
    if (!same) s.settings = { ...s.settings, ...(remote.settings ?? {}) }
    s.profile = remote.profile ?? s.profile
    s.account = uid
    await push()
  }
  function startSync() {
    if (watching) return
    watching = true
    // gửi lên sau 1,5 giây kể từ thay đổi cuối (gộp nhiều thay đổi liền nhau)
    watch(() => SYNC.map(k => JSON.stringify((state.value as any)[k])).join('|'), () => {
      if (!user.value) return
      clearTimeout(pushTimer); pushTimer = setTimeout(push, 1500)
    })
  }
  async function init() {
    if (ready.value) return
    const r = await $fetch<{ user: PublicUser | null }>('/api/auth/me').catch(() => ({ user: null }))
    user.value = r.user
    ready.value = true
    startSync()
    if (user.value) await pull()
  }
  async function signedIn(u: PublicUser) { user.value = u; startSync(); await pull() }
  async function login(ident: string, password: string) {
    const r = await $fetch<{ user: PublicUser }>('/api/auth/login', { method: 'POST', body: { ident, password } })
    await signedIn(r.user)
  }
  async function logout() {
    await push()
    await $fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    user.value = null
    pretest.clear()
    // trả lại tiến độ khách đã cất lúc đăng nhập (tiến độ tài khoản vẫn nằm trên máy chủ)
    const s = state.value as any
    let guest: any = null
    try { guest = JSON.parse(localStorage.getItem(GUEST_KEY) || 'null') } catch { /* bỏ qua */ }
    Object.assign(s, { ...freshProgress(), ...(guest ?? {}), account: undefined })
    localStorage.removeItem(GUEST_KEY)
  }
  return { user, ready, init, signedIn, login, logout, push }
}
