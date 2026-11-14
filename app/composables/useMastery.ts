import { BKT, masteryOf, tacticOf, isDecision } from '~/utils/bkt.js'
// Mức thành thạo (BKT) từng nhóm thủ đoạn, tính từ nhật ký quyết định lưu trên máy. Câu trong bài đo thực nghiệm không tính.
// Nhật ký cũ chưa ghi loại lừa (cat) nên không xếp được nhóm, BKT bắt đầu từ các lượt chơi sau bản cập nhật này.
export const decisionsOf = (events: any[]) => events
  .filter(isDecision)
  .map(e => ({ tactic: tacticOf(e.cat, e.kind), correct: e.correct as boolean }))

// Tham số BKT do máy chủ ước lượng từ dữ liệu người chơi; lưu bản gần nhất trên máy, chưa có thì dùng giá trị khởi đầu.
const PKEY = 'tinhtao:bkt'
const params = ref<typeof BKT>(BKT)
if (import.meta.client) {
  try { const saved = JSON.parse(localStorage.getItem(PKEY) || 'null'); if (saved?.L0) params.value = { ...BKT, ...saved } } catch { /* bỏ qua bản lưu hỏng */ }
  $fetch<typeof BKT>('/api/bkt').then(p => { if (p?.L0) { params.value = { ...BKT, ...p }; localStorage.setItem(PKEY, JSON.stringify(p)) } }).catch(() => {})
}
export const bktParams = () => params.value

export function currentMastery() {
  const { state } = useStore()
  return masteryOf(decisionsOf(state.value.events), params.value)
}
