// Service worker tối thiểu cho PWA (cài lên màn hình chính, mở nhanh).
// /_nuxt/ (tên có băm, không bao giờ đổi nội dung): bộ đệm trước. Hình tĩnh trùng tên qua các lần deploy (Rive, cảnh, icon,
// ảnh đại diện): trả bản đệm cho nhanh nhưng luôn tải bản mới ở nền cho lần sau. Trang HTML: mạng trước, mất mạng mới dùng bản đệm.
// API và mọi thứ khác: không đụng tới.
const CACHE = 'cybersafe-v2'
const HASHED = /^\/_nuxt\//
const STATIC = /^\/(scenes\/|icon|apple-touch-icon|favicon|vet\.|pirate\.|avatars\/)/
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k)
  await self.clients.claim()
})()))
const put = (req, r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)) } return r }
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return
  if (req.mode === 'navigate') {
    // chỉ lưu khung app (mọi trang SPA giống nhau); trang chia sẻ /h/<mã> là trang chuyển hướng, không được thành "trang chủ" khi mất mạng
    const keep = !url.pathname.startsWith('/h/')
    e.respondWith(fetch(req).then(r => (keep ? put('/', r) : r)).catch(async () => (await caches.match('/')) ?? Response.error()))
    return
  }
  if (HASHED.test(url.pathname)) { e.respondWith(caches.match(req).then(hit => hit ?? fetch(req).then(r => put(req, r)))); return }
  if (STATIC.test(url.pathname)) {
    e.respondWith(caches.match(req).then(hit => { const net = fetch(req).then(r => put(req, r)); if (hit) { e.waitUntil(net.catch(() => {})); return hit } return net }))
  }
})
