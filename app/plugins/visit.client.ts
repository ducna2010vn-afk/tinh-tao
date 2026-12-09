// Đếm lượt truy cập: mỗi lần mở web (mỗi phiên tab) +1, không cần tài khoản. Tải lại trong cùng tab không tính thêm.
export default defineNuxtPlugin(() => {
  const K = 'cs-visit'
  try { if (sessionStorage.getItem(K)) return; sessionStorage.setItem(K, '1') } catch {} // chặn sessionStorage: vẫn đếm, chỉ mất chống đếm lặp khi tải lại
  $fetch('/api/visit', { method: 'POST' }).catch(() => {})
})
