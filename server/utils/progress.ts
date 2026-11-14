// Hai máy cùng tài khoản: máy mở từ trước có thể gửi bản cũ thiếu bài vừa xong ở máy kia.
// Các trường chỉ tăng (bài đã xong, điểm cao nhất, KN) lấy giá trị lớn hơn; trường khác lấy bản mới gửi lên.
export function mergeProgress(old: any, p: any) {
  for (const k of ['done', 'best']) {
    const m: Record<string, number> = { ...(old?.[k] ?? {}) }
    for (const [id, v] of Object.entries(p[k] ?? {})) m[id] = Math.max(Number(v) || 0, Number(m[id]) || 0)
    p[k] = m
  }
  p.xp = Math.max(Number(p.xp) || 0, Number(old?.xp) || 0)
  // Huy hiệu chỉ thêm, không mất: hợp hai danh sách, chỉ giữ mã ngắn dạng chữ số.
  const ids = (v: unknown) => Array.isArray(v) ? v.filter(x => typeof x === 'string' && /^[a-z0-9]{1,20}$/.test(x)) : []
  p.badges = [...new Set([...ids(old?.badges), ...ids(p.badges)])].slice(0, 50)
  // Câu đã gặp theo nhóm thủ đoạn (1–6): hợp hai bản, chỉ giữ mã câu hợp lệ.
  const items = (v: unknown) => Array.isArray(v) ? v.filter(x => typeof x === 'string' && /^[\w:.-]{1,60}$/.test(x)) : []
  const seen: Record<string, string[]> = {}
  for (const t of ['1', '2', '3', '4', '5', '6']) { const u = [...new Set([...items(old?.seen?.[t]), ...items(p.seen?.[t])])].slice(0, 2000); if (u.length) seen[t] = u }
  p.seen = seen
  return p
}
