// Kiểm tra phiên đăng nhập một lần khi mở app; đã đăng nhập thì kéo tiến độ từ máy chủ về.
export default defineNuxtPlugin(() => { useAccount().init() })
