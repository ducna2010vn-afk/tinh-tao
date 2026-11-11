// Tài khoản người chơi (tên + mật khẩu, Google, hoặc không đăng nhập) và đồng bộ tiến độ lên máy chủ.
// Không đăng nhập: mọi bài mở sẵn (trừ rương). Đăng nhập: mở dần từng bài, tiến độ lưu trên máy chủ, dùng được trên nhiều máy.
export type PublicUser = { uid: string; provider: 'local' | 'google'; username?: string; email?: string; name: string }

const user = ref<PublicUser | null>(null)
const ready = ref(false)
// Phần trạng thái được đồng bộ (không gửi nhật ký sự kiện: nhật ký đi đường /api/events riêng, có đồng ý nghiên cứu).
const SYNC = ['xp', 'streak', 'lastDay', 'done', 'best', 'wrong', 'settings', 'profile', 'player', 'boost', 'boostDay'] as const

// Gộp tiến độ máy này với bản trên máy chủ, không làm mất bài nào đã xong.
function merge(local: any, remote: any) {
  const out: any = { ...local }
  if (!remote) return out
  out.xp = Math.max(local.xp ?? 0, remote.xp ?? 0)
  out.done = { ...remote.done }
  for (const [k, v] of Object.entries(local.done ?? {})) out.done[k] = Math.max(Number(v), Number(out.done[k] ?? 0))
  out.best = { ...remote.best }
  for (const [k, v] of Object.entries(local.best ?? {})) out.best[k] = Math.max(Number(v), Number(out.best[k] ?? 0))
  out.wrong = [...new Set([...(remote.wrong ?? []), ...(local.wrong ?? [])])].slice(-200)
  const remoteNewer = String(remote.lastDay ?? '') > String(local.lastDay ?? '')
  if (remoteNewer || (remote.lastDay === local.lastDay && (remote.streak ?? 0) > (local.streak ?? 0))) { out.streak = remote.streak; out.lastDay = remote.lastDay }
  out.player = remote.player || local.player // giữ một mã nghiên cứu cho mọi máy của cùng một người
  out.profile = remote.profile ?? local.profile
  out.settings = { ...local.settings, ...remote.settings }
  if ((remote.boost?.until ?? 0) > (local.boost?.until ?? 0)) out.boost = remote.boost
  out.boostDay = [remote.boostDay, local.boostDay].filter(Boolean).sort().at(-1)
  return out
}

const GUEST_KEY = 'tinhtao:guest'
// Các trường tiến độ (khác cài đặt/hồ sơ): tài khoản mới bắt đầu từ đây.
const PROGRESS = ['xp', 'streak', 'lastDay', 'done', 'best', 'wrong', 'boost', 'boostDay'] as const
const FRESH = { xp: 0, streak: 0, lastDay: '', done: {}, best: {}, wrong: [], boost: undefined, boostDay: undefined }
let pushTimer: ReturnType<typeof setTimeout> | undefined
let watching = false

export function useAccount() {
  const { state } = useStore()
  const pick = () => Object.fromEntries(SYNC.map(k => [k, (state.value as any)[k]]))

  async function push() {
    if (!user.value) return
    await $fetch('/api/me/progress', { method: 'PUT', body: { progress: pick(), at: Date.now() } }).catch(() => { /* mất mạng: lần thay đổi sau gửi lại */ })
  }
  // Tiến độ là của từng tài khoản: cùng tài khoản thì gộp (máy này có thể có bài chưa kịp gửi);
  // khách hoặc tài khoản khác thì cất tiến độ khách sang bên, lấy tiến độ của tài khoản (tài khoản mới = bắt đầu từ bài 1).
  async function pull() {
    const uid = user.value!.uid
    const r = await $fetch<{ progress: any }>('/api/me/progress').catch(() => null)
    const remote = r?.progress
    const s = state.value as any
    if (s.account === uid) Object.assign(s, merge(s, remote))
    else {
      if (!s.account) localStorage.setItem(GUEST_KEY, JSON.stringify(Object.fromEntries(PROGRESS.map(k => [k, s[k]]))))
      Object.assign(s, { ...FRESH, ...(remote ?? {}), settings: { ...s.settings, ...(remote?.settings ?? {}) }, profile: remote?.profile ?? s.profile, player: remote?.player ?? s.player, account: uid })
    }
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
  async function register(username: string, password: string, name?: string) {
    const r = await $fetch<{ user: PublicUser }>('/api/auth/register', { method: 'POST', body: { username, password, name } })
    await signedIn(r.user)
  }
  async function login(username: string, password: string) {
    const r = await $fetch<{ user: PublicUser }>('/api/auth/login', { method: 'POST', body: { username, password } })
    await signedIn(r.user)
  }
  async function google(credential: string) {
    const r = await $fetch<{ user: PublicUser }>('/api/auth/google', { method: 'POST', body: { credential } })
    await signedIn(r.user)
  }
  async function logout() {
    await push()
    await $fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    user.value = null
    // trả lại tiến độ khách đã cất lúc đăng nhập (tiến độ tài khoản vẫn nằm trên máy chủ)
    const s = state.value as any
    let guest: any = null
    try { guest = JSON.parse(localStorage.getItem(GUEST_KEY) || 'null') } catch { /* bỏ qua */ }
    Object.assign(s, { ...FRESH, ...(guest ?? {}), account: undefined })
    localStorage.removeItem(GUEST_KEY)
  }
  return { user, ready, init, register, login, google, logout }
}
