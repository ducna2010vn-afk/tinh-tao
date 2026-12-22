export default defineNuxtPlugin(() => {
  const ev = useState<any>('cai', () => null)
  const features = useFeatures()
  addEventListener('beforeinstallprompt', e => { if (!features.value.cai) return; e.preventDefault(); ev.value = e })
  addEventListener('appinstalled', () => { ev.value = null; $fetch('/api/dem', { method: 'POST', body: { k: 'cai:da-cai' } }).catch(() => {}) })
  const offline = useState('offline', () => !navigator.onLine)
  addEventListener('online', () => { offline.value = false })
  addEventListener('offline', () => { offline.value = true })
  if (import.meta.dev || !('serviceWorker' in navigator)) return
  const reg = () => navigator.serviceWorker.register('/sw.js').catch(() => {})
  if (document.readyState === 'complete') reg()
  else addEventListener('load', reg, { once: true })
})
