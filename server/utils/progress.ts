// Hai máy cùng tài khoản: máy mở từ trước có thể gửi bản cũ thiếu bài vừa xong ở máy kia.
// Các trường chỉ tăng (bài đã xong, điểm cao nhất, KN) lấy giá trị lớn hơn; trường khác lấy bản mới gửi lên.
export function mergeProgress(old: any, p: any) {
  for (const k of ['done', 'best']) {
    const m: Record<string, number> = { ...(old?.[k] ?? {}) }
    for (const [id, v] of Object.entries(p[k] ?? {})) m[id] = Math.max(Number(v) || 0, Number(m[id]) || 0)
    p[k] = m
  }
  p.xp = Math.max(Number(p.xp) || 0, Number(old?.xp) || 0)
  return p
}
