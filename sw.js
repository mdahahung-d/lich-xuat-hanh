// Service worker: dùng được khi mất mạng. mxsi0ry6 được build.js thay để làm mới bộ nhớ đệm mỗi lần dựng.
const CACHE = 'lichkm-mxsi0ry6';
const SHELL = ['./', 'index.html', 'lich.js', 'kinhdich.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'xuat-hanh/'];
const DAY = /^\/xuat-hanh\/(\d{4}-\d{2}-\d{2})(\.html)?$/;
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
    const r = clean(hit) || clean(await net);
    if (r) return r;
    if (e.request.mode !== 'navigate') return Response.error();
    // Mất mạng + trang ngày chưa lưu: chuyển về trang chủ (gốc, tài nguyên đúng đường dẫn) kèm ngày yêu cầu
    const m = DAY.exec(u.pathname);
    if (m) return Response.redirect(new URL('./?d=' + m[1], self.registration.scope).href, 302);
    return new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ngoại tuyến</title><body style="font:16px system-ui;padding:16px"><p>Đang ngoại tuyến và trang này chưa được lưu. <a href="/">Về trang chủ</a></p>', { status: 503, headers: { 'Content-Type': 'text/html;charset=utf-8' } });
  }));
});
