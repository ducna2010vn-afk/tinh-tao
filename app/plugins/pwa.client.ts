export default defineNuxtPlugin(() => {
  if (import.meta.dev || !('serviceWorker' in navigator)) return
  const reg = () => navigator.serviceWorker.register('/sw.js').catch(() => {})
  if (document.readyState === 'complete') reg()
  else addEventListener('load', reg, { once: true })
})
