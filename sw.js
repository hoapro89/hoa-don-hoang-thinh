/* Service worker — App Hóa Đơn & Bảo Hành Camera Hoàng Thịnh (v2.4)
   Có mạng: luôn lấy bản MỚI NHẤT từ GitHub Pages (rồi cất 1 bản dự phòng).
   Mất mạng / mạng quá chậm (> 6 giây): mở bản đã cất → vẫn lập đơn bình thường.
   Không đụng tới dữ liệu (hóa đơn nằm trong bộ nhớ app, không nằm ở đây) và không chặn GitHub API (đồng bộ). */
const CACHE = 'htbh-app-v1';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.add('./')).catch(() => {}));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = url.origin + url.pathname;
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 6000);
      const res = await fetch(url.href, { signal: ctl.signal, cache: 'no-store', credentials: 'same-origin' });
      clearTimeout(t);
      if (res && res.ok) {
        cache.put(key, res.clone()).catch(() => {});
        if (req.mode === 'navigate' && /\/$/.test(url.pathname)) cache.put(url.origin + url.pathname + 'index.html', res.clone()).catch(() => {});
      }
      return res;
    } catch (err) {
      const hit = await cache.match(key) || (req.mode === 'navigate' ? (await cache.match(url.origin + url.pathname.replace(/[^/]*$/, '')) || await cache.match(url.origin + url.pathname.replace(/[^/]*$/, '') + 'index.html')) : null);
      if (hit) return hit;
      return new Response('Mất mạng và máy chưa có bản lưu sẵn của app. Hãy mở app 1 lần khi có mạng.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
