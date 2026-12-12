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
    const keep = !url.pathname.startsWith('/h/')
    e.respondWith(fetch(req).then(r => (keep ? put('/', r) : r)).catch(async () => (await caches.match('/')) ?? Response.error()))
    return
  }
  if (HASHED.test(url.pathname)) { e.respondWith(caches.match(req).then(hit => hit ?? fetch(req).then(r => put(req, r)))); return }
  if (STATIC.test(url.pathname)) {
    e.respondWith(caches.match(req).then(hit => { const net = fetch(req).then(r => put(req, r)); if (hit) { e.waitUntil(net.catch(() => {})); return hit } return net }))
  }
})
