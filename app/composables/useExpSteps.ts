// Các bước thực nghiệm và bước nào đang mở: dùng chung cho trang /thuc-nghiem và trang bài đo (mở thẳng link cũng không làm sai thứ tự).
// Máy chủ (/api/exp/done) kiểm lại thứ tự và khoảng hai tuần; số phút can thiệp chỉ kiểm ở đây vì nhật ký có thể gửi lên chậm.
export const MIN_MIN = 15 // phút can thiệp tối thiểu trước khi làm bài đo ngay sau (như nhau cho hai nhóm)
export const GAP_DAYS = 13 // đo lại sau khoảng hai tuần, khớp GAP_DAYS ở server/utils/experiment.ts
export function useExpSteps() {
  const { state } = useStore()
  const exp = computed(() => state.value.exp)
  // Thời gian can thiệp: nhóm trò chơi tính các lượt chơi sau bài đo trước; nhóm đối chứng tính thời gian mở trang tài liệu.
  const playMin = computed(() => {
    const from = exp.value?.pre
    return from ? state.value.events.filter(e => e.type === 'session' && e.t > from).reduce((s, e) => s + (e.durMs ?? 0), 0) / 60000 : 0
  })
  // Lấy số lớn hơn giữa máy này và máy chủ (máy chủ cộng từ mọi máy của cùng mã).
  const doneMin = computed(() => Math.max((exp.value?.interMs ?? 0) / 60000, exp.value?.group === 'doc' ? (exp.value.readMs ?? 0) / 60000 : playMin.value))
  const post2At = computed(() => exp.value?.post1 ? new Date(new Date(exp.value.post1).getTime() + GAP_DAYS * 864e5) : null)
  return computed(() => {
    const e = exp.value
    if (!e) return []
    return [
      { k: 'pre', t: 'Bài đo trước', d: '20 tin nhắn: lừa hay thật?', done: !!e.pre, open: !e.pre },
      { k: 'mid', t: e.group === 'game' ? 'Chơi CyberSafe, hỏi Ớt khi cần' : 'Đọc tài liệu cảnh báo', d: `Ít nhất ${MIN_MIN} phút. Đã được ${Math.floor(doneMin.value)} phút.`, done: doneMin.value >= MIN_MIN, open: !!e.pre && !e.post1 },
      { k: 'post1', t: 'Bài đo ngay sau', d: '20 tin nhắn khác', done: !!e.post1, open: !!e.pre && doneMin.value >= MIN_MIN && !e.post1 },
      { k: 'post2', t: 'Bài đo sau hai tuần', d: post2At.value && !e.post2 ? `Mở từ ${post2At.value.toLocaleDateString('vi-VN')}` : '20 tin nhắn khác', done: !!e.post2, open: !!e.post1 && !e.post2 && Date.now() >= post2At.value!.getTime() },
    ]
  })
}
