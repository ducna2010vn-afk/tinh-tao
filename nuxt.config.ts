import { fileURLToPath } from 'node:url'
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  ssr: false,
  css: ['~/assets/main.css'],
  routeRules: {
    '/**': {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': process.env.NODE_ENV !== 'production' && process.env.TEST_FRAME === '1' ? 'SAMEORIGIN' : 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
        'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
        ...(process.env.NODE_ENV === 'production' ? {
          'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
          'Content-Security-Policy': [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "font-src 'self' https://fonts.gstatic.com",
            "img-src 'self' data: blob:",
            "connect-src 'self'",
            "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'", "object-src 'none'",
          ].join('; '),
        } : {}),
      },
    },
    '/api/**': { headers: { 'Cache-Control': 'no-store' } },
    '/sw.js': { headers: { 'Cache-Control': 'no-cache' } },
    '/art/**': { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' } },
    '/scenes/**': { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' } },
    '/avatars/**': { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' } },
    '/email/**': { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' } },
    '/vet.riv': { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' } },
    '/pirate.riv': { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' } },
  },
  nitro: { vercel: { regions: ['sin1'] }, externals: { inline: [fileURLToPath(new URL('./app/utils', import.meta.url))] } },
  runtimeConfig: { features: '', aiOff: '', signupClosed: '', benchToken: '', adminPassword: '', sessionPassword: '', geminiApiKey: '', geminiModel: 'gemini-3.5-flash-lite', geminiChatModel: '', geminiFallbackModel: 'gemini-3.1-flash-lite', trustProxy: '', resendKey: '', mailFrom: 'CyberSafe <ma@example.com>', siteUrl: 'https://cybersafe.ai4education.tech' },
  app: {
    head: {
      htmlAttrs: { lang: 'vi' },
      // đặt data-mode trước khi vẽ, nếu không trang nháy sai màu tới khi JS tải xong
      script: [{ innerHTML: "try{var m=(JSON.parse(localStorage.getItem('tinhtao:v2'))||{}).settings.mode}catch(e){}document.documentElement.dataset.mode=m||'light'" }],
      title: 'CyberSafe: luyện mắt nhìn ra lừa đảo',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#1a6bee' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: 'CyberSafe' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'description', content: 'Trò chơi luyện nhận diện lừa đảo trực tuyến cho mọi lứa tuổi.' },
      ],
      link: [
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@500;700;800;900&display=swap' },
      ],
    },
  },
})
