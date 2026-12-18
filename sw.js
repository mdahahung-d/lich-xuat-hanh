// Service worker: dùng được khi mất mạng. mxsfbi3z được build.js thay để làm mới bộ nhớ đệm mỗi lần dựng.
const CACHE = 'lichkm-mxsfbi3z';
const SHELL = ['./', 'index.html', 'lich.js', 'kinhdich.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
// Phản hồi đã bị chuyển hướng (vd Cloudflare /index.html -> /) không dùng được cho trang điều hướng (ERR_FAILED): bọc lại thành phản hồi thường.
const clean = (r) => (r && r.redirected ? new Response(r.body, { status: r.status, statusText: r.statusText, headers: r.headers }) : r);
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return clean(hit) || clean(await net) || (e.request.mode === 'navigate' ? clean(await c.match('./')) : Response.error());
  }));
});
