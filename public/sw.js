const CACHE = 'cybersafe-v5'
const HASHED = /^\/_nuxt\//
const STATIC = /^\/(art\/|scenes\/|icon|apple-touch-icon|favicon|vet[./]|pirate\.|avatars\/|nguoi\/)/
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k)
  await self.clients.claim()
})()))
const trim = async c => { const ks = (await c.keys()).filter(k => HASHED.test(new URL(k.url).pathname)); for (const k of ks.slice(0, Math.max(0, ks.length - 160))) await c.delete(k) }
const put = (req, r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(async c => { await c.put(req, copy); if (HASHED.test(new URL(copy.url || location.href).pathname)) await trim(c) }) } return r }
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
