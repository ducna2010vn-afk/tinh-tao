// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  // Game chạy hoàn toàn trên trình duyệt; tiến độ lưu localStorage cho tới khi có máy chủ.
  ssr: false,
  css: ['~/assets/main.css'],
  // Đặt qua biến môi trường NUXT_ADMIN_PASSWORD và NUXT_SESSION_PASSWORD (ít nhất 32 ký tự), xem .env.example.
  // NUXT_GEMINI_API_KEY (chỉ máy chủ, không lộ ra trình duyệt); NUXT_PUBLIC_GOOGLE_CLIENT_ID cho nút đăng nhập Google.
  runtimeConfig: { adminPassword: '', sessionPassword: '', geminiApiKey: '', geminiModel: 'gemini-flash-latest', public: { googleClientId: '' } },
  app: {
    head: {
      htmlAttrs: { lang: 'vi' },
      title: 'Tỉnh Táo – Luyện mắt nhìn ra lừa đảo',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#0e7490' },
        { name: 'description', content: 'Trò chơi luyện nhận diện lừa đảo trực tuyến cho mọi lứa tuổi.' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap' },
      ],
    },
  },
})
