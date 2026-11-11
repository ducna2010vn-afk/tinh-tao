// Kiểm cấu hình bảo mật khi máy chủ khởi động: thiếu khóa phiên hoặc mật khẩu admin yếu thì báo ngay trong log.
export default defineNitroPlugin(() => {
  const { sessionPassword, adminPassword } = useRuntimeConfig()
  if (!sessionPassword || sessionPassword.length < 32) console.error('[bảo mật] NUXT_SESSION_PASSWORD phải dài ít nhất 32 ký tự ngẫu nhiên; đăng nhập sẽ không chạy.')
  if (!import.meta.dev && adminPassword && adminPassword.length < 12) console.error('[bảo mật] NUXT_ADMIN_PASSWORD quá ngắn cho môi trường thật: trang /admin sẽ từ chối đăng nhập cho tới khi đặt mật khẩu từ 12 ký tự.')
})
