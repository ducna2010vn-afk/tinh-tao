// Đăng ký service worker (public/sw.js) ở bản build; máy chủ dev của Vite tự nạp lại module nên không dùng.
export default defineNuxtPlugin(() => {
  if (import.meta.dev || !('serviceWorker' in navigator)) return
  const reg = () => navigator.serviceWorker.register('/sw.js').catch(() => {})
  // plugin có thể chạy sau khi trang đã tải xong: khi đó đăng ký ngay, không chờ sự kiện load (sẽ không tới nữa)
  if (document.readyState === 'complete') reg()
  else addEventListener('load', reg, { once: true })
})
