// Service worker tối thiểu cho PWA (cài lên màn hình chính, mở nhanh).
// Tài nguyên có băm trong tên (/_nuxt/) và hình tĩnh: lấy bộ đệm trước. Trang HTML: mạng trước, mất mạng mới dùng bản đệm,
// để mỗi lần deploy người chơi nhận bản mới ngay. API và mọi thứ khác: không đụng tới.
const CACHE = 'cybersafe-v1'
const STATIC = /^\/(_nuxt\/|scenes\/|icon|apple-touch-icon|favicon|vet\.|pirate\.|avatars\/)/
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { if (r.ok) caches.open(CACHE).then(c => c.put('/', r.clone())); return r }).catch(async () => (await caches.match('/')) ?? Response.error()))
    return
  }
  if (!STATIC.test(url.pathname)) return
  e.respondWith(caches.match(req).then(hit => hit ?? fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)) } return r })))
})
