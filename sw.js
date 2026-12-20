/* 후아유 잉글리시 service worker — offline shell + offline audio/PDF.
   - data/*.json · audio/*.mp3 · pdf/*.pdf are cached (precache + runtime cache)
   - iOS Safari <audio> sends Range headers while offline, so Range requests are
     answered with 206 Partial Content sliced from the cached full file. */
const CACHE = 'kids-english-v2';
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './fonts/PretendardVariable.woff2',
  './data/hoo.json',
  './audio/hoo-vocab-2026-12-21.mp3',
  './audio/hoo-story-2026-12-21.mp3',
  './pdf/hoo-2026-12-21.pdf'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* ---------- offline media (audio / pdf) with Range (206) support ---------- */
function contentTypeFor(url) {
  const p = url.pathname.toLowerCase();
  if (p.endsWith('.mp3')) return 'audio/mpeg';
  if (p.endsWith('.pdf')) return 'application/pdf';
  if (p.endsWith('.json')) return 'application/json; charset=utf-8';
  if (p.endsWith('.woff2')) return 'font/woff2';
  if (p.endsWith('.png')) return 'image/png';
  if (p.endsWith('.html') || p.endsWith('/')) return 'text/html; charset=utf-8';
  return 'application/octet-stream';
}

function isMedia(url) {
  const p = url.pathname.toLowerCase();
  return p.endsWith('.mp3') || p.endsWith('.pdf') || p.includes('/audio/') || p.includes('/pdf/');
}

function mediaKey(url) {
  // ignore ?v= cache-busting queries so one cached copy serves every link
  return new Request(url.origin + url.pathname);
}

function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)/.exec(String(header || '').trim());
  if (!m) return null;
  const from = m[1], to = m[2];
  if (from === '' && to === '') return null;
  let start, end;
  if (from === '') {
    const suffix = parseInt(to, 10);
    if (!suffix) return { invalid: true };
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = parseInt(from, 10);
    end = to === '' ? size - 1 : parseInt(to, 10);
  }
  if (isNaN(start) || isNaN(end) || start > end || start >= size) return { invalid: true };
  end = Math.min(end, size - 1);
  return { start, end };
}

async function fetchAndCacheMedia(url) {
  // fetch the full file (no Range) so the cache holds a complete 200 response
  const clean = new Request(url.origin + url.pathname, { method: 'GET', credentials: 'same-origin' });
  const res = await fetch(clean);
  if (!res || !res.ok) throw new Error('media fetch failed: ' + (res && res.status));
  const cache = await caches.open(CACHE);
  await cache.put(mediaKey(url), res.clone());
  return res;
}

async function handleMedia(req, url) {
  const rangeHeader = req.headers.get('range');
  const cache = await caches.open(CACHE);
  const key = mediaKey(url);
  let full = await cache.match(key);
  if (!full) {
    try {
      full = await fetchAndCacheMedia(url);
    } catch (err) {
      return new Response('오프라인 상태예요. 이 오디오는 아직 기기에 저장되지 않았어요.', {
        status: 503, statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  }
  const type = full.headers.get('Content-Type') || contentTypeFor(url);
  const buf = await full.arrayBuffer();
  const size = buf.byteLength;

  if (rangeHeader) {
    const part = parseRange(rangeHeader, size);
    if (part && part.invalid) {
      return new Response(null, {
        status: 416, statusText: 'Range Not Satisfiable',
        headers: { 'Content-Range': 'bytes */' + size, 'Accept-Ranges': 'bytes' }
      });
    }
    if (part) {
      const slice = buf.slice(part.start, part.end + 1);
      return new Response(slice, {
        status: 206, statusText: 'Partial Content',
        headers: {
          'Content-Type': type,
          'Content-Length': String(slice.byteLength),
          'Content-Range': 'bytes ' + part.start + '-' + part.end + '/' + size,
          'Accept-Ranges': 'bytes'
        }
      });
    }
  }

  return new Response(buf, {
    status: 200, statusText: 'OK',
    headers: {
      'Content-Type': type,
      'Content-Length': String(size),
      'Accept-Ranges': 'bytes'
    }
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Firestore and other origins pass through

  // Media (audio MP3 · PDF): cache first, offline Range → 206, runtime-cache new files.
  if (isMedia(url)) {
    e.respondWith(handleMedia(req, url));
    return;
  }

  // Navigations: network first, fall back to cached app shell.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./')))
    );
    return;
  }

  // JSON data: network first so new lessons show up, fall back to cache offline.
  if (url.pathname.endsWith('.json')) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  // Static shell assets: cache first, then network.
  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
