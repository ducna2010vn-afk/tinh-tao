// Tiến độ và cài đặt lưu trên máy (localStorage).
// shortcut: chưa có máy chủ nên nhật ký quyết định chỉ nằm trên máy; khi làm admin thì gửi lô `events` lên API.
type Settings = { sound: boolean; speak: boolean; size: 'md' | 'lg' | 'xl'; theme?: string }
type State = {
  xp: number
  streak: number
  lastDay: string
  done: Record<string, number> // mã bài -> số lần hoàn thành
  best: Record<string, number> // chế độ thử thách -> điểm cao nhất
  settings: Settings
  events: any[]
  player: string
}

const KEY = 'tinhtao:v1'
const today = () => new Date().toLocaleDateString('sv') // YYYY-MM-DD theo giờ máy

function load(): State {
  const fresh: State = {
    xp: 0, streak: 0, lastDay: '', done: {}, best: {}, events: [],
    settings: { sound: true, speak: false, size: 'md' },
    player: 'p_' + Math.random().toString(36).slice(2, 10),
  }
  try { return { ...fresh, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return fresh }
}

const state = ref<State>(load())
watch(state, s => localStorage.setItem(KEY, JSON.stringify(s)), { deep: true })
watchEffect(() => {
  document.documentElement.dataset.size = state.value.settings.size
  document.documentElement.dataset.theme = state.value.settings.theme ?? 'bien' // bản lưu cũ chưa có theme
})

export function useStore() {
  const s = state.value
  // Chuỗi ngày: tính khi kết thúc một bài/lượt (thắng hay thua); bỏ một ngày thì về 1.
  // Trả về true nếu đây là lượt đầu tiên trong ngày (để hiện màn lửa streak).
  function finish(xp: number) {
    const d = today()
    const first = s.lastDay !== d
    if (first) {
      const y = new Date(Date.now() - 864e5).toLocaleDateString('sv')
      s.streak = s.lastDay === y ? s.streak + 1 : 1
      s.lastDay = d
    }
    s.xp += xp
    return first
  }
  function log(e: Record<string, any>) {
    s.events.push({ t: new Date().toISOString(), player: s.player, ...e })
    if (s.events.length > 5000) s.events.splice(0, s.events.length - 5000)
  }
  // Chuỗi chỉ còn hiệu lực nếu chơi hôm nay hoặc hôm qua.
  const streakNow = computed(() => {
    const y = new Date(Date.now() - 864e5).toLocaleDateString('sv')
    return state.value.lastDay === today() || state.value.lastDay === y ? state.value.streak : 0
  })
  return { state, finish, log, streakNow }
}
