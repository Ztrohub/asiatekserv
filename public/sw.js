// Service worker Asia Teknik Service (PWA).
// Tujuan: aplikasi bisa dipasang dan membuka aset statis dengan cepat.
// Aturan keamanan: halaman (HTML) dan /api/ TIDAK pernah di-cache, karena isinya
// khusus per pengguna yang login. Hanya aset statis yang di-cache.

const CACHE = 'asiatek-static-v1';
const PRECACHE = ['/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];

const OFFLINE_HTML =
  '<!doctype html><html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>Tidak ada koneksi · Asia Teknik Service</title>' +
  '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#0b0d12;color:#eceef3;padding:24px;text-align:center}' +
  'p{color:#98a1b3}</style></head><body><div><h1>Tidak ada koneksi</h1><p>Periksa koneksi internet, lalu coba lagi.</p>' +
  '<p><a href="/" style="color:#818cf8">Coba buka lagi</a></p></div></body></html>';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Navigasi halaman: selalu dari jaringan. Jika tidak ada koneksi, tampilkan halaman offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(
        () => new Response(OFFLINE_HTML, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } })
      )
    );
    return;
  }

  // Aset statis (nama file ber-hash dari Astro, ikon, manifest): cache dulu, lalu jaringan.
  if (url.pathname.startsWith('/_astro/') || url.pathname.startsWith('/icons/') || url.pathname === '/manifest.webmanifest') {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((cache) => cache.put(req, copy));
            }
            return res;
          })
      )
    );
  }
});
