// Đếm máy từng vào trang: lần đầu mở trên máy này thì báo máy chủ một lần.
export default defineNuxtPlugin(() => {
  const K = 'cs-visited'
  try { if (localStorage.getItem(K)) return } catch { return } // chặn localStorage (chế độ riêng tư cũ): bỏ qua, không đếm lặp
  $fetch('/api/visit', { method: 'POST' }).then(() => localStorage.setItem(K, '1')).catch(() => {})
})
