// Service worker: precache everything, cache-first. The block between the markers is
// rewritten by tools/build-sw.sh — do not edit it by hand.
// <precache>
const VERSION = '0e95f82d22';
const PRECACHE = [
  './',
  './audio/again.m4a',
  './audio/btn-album.m4a',
  './audio/btn-back.m4a',
  './audio/btn-next.m4a',
  './audio/btn-play.m4a',
  './audio/btn-wardrobe.m4a',
  './audio/find.m4a',
  './audio/grow-mermaid.m4a',
  './audio/grow-unicorn.m4a',
  './audio/grow.m4a',
  './audio/hello-mermaid.m4a',
  './audio/new-accessory.m4a',
  './audio/praise-1.m4a',
  './audio/praise-10.m4a',
  './audio/praise-11.m4a',
  './audio/praise-12.m4a',
  './audio/praise-2.m4a',
  './audio/praise-3.m4a',
  './audio/praise-4.m4a',
  './audio/praise-5.m4a',
  './audio/praise-6.m4a',
  './audio/praise-7.m4a',
  './audio/praise-8.m4a',
  './audio/praise-9.m4a',
  './audio/puzzle.m4a',
  './audio/shell-sleep.m4a',
  './audio/sound-A.m4a',
  './audio/sound-B.m4a',
  './audio/sound-C.m4a',
  './audio/sound-CH.m4a',
  './audio/sound-D.m4a',
  './audio/sound-E.m4a',
  './audio/sound-F.m4a',
  './audio/sound-G.m4a',
  './audio/sound-H.m4a',
  './audio/sound-I.m4a',
  './audio/sound-J.m4a',
  './audio/sound-K.m4a',
  './audio/sound-L.m4a',
  './audio/sound-M.m4a',
  './audio/sound-N.m4a',
  './audio/sound-O.m4a',
  './audio/sound-P.m4a',
  './audio/sound-R.m4a',
  './audio/sound-S.m4a',
  './audio/sound-T.m4a',
  './audio/sound-U.m4a',
  './audio/sound-V.m4a',
  './audio/sound-Y.m4a',
  './audio/sound-Z.m4a',
  './audio/sound-u10c.m4a',
  './audio/sound-u10e.m4a',
  './audio/sound-u147.m4a',
  './audio/sound-u158.m4a',
  './audio/sound-u160.m4a',
  './audio/sound-u164.m4a',
  './audio/sound-u17d.m4a',
  './audio/tap-star.m4a',
  './audio/trace-hint.m4a',
  './audio/trace.m4a',
  './audio/word-A.m4a',
  './audio/word-B.m4a',
  './audio/word-C.m4a',
  './audio/word-CH.m4a',
  './audio/word-D.m4a',
  './audio/word-E.m4a',
  './audio/word-F.m4a',
  './audio/word-G.m4a',
  './audio/word-H.m4a',
  './audio/word-I.m4a',
  './audio/word-J.m4a',
  './audio/word-K.m4a',
  './audio/word-L.m4a',
  './audio/word-M.m4a',
  './audio/word-N.m4a',
  './audio/word-O.m4a',
  './audio/word-P.m4a',
  './audio/word-R.m4a',
  './audio/word-S.m4a',
  './audio/word-T.m4a',
  './audio/word-U.m4a',
  './audio/word-V.m4a',
  './audio/word-Y.m4a',
  './audio/word-Z.m4a',
  './audio/word-u10c.m4a',
  './audio/word-u10e.m4a',
  './audio/word-u147.m4a',
  './audio/word-u158.m4a',
  './audio/word-u160.m4a',
  './audio/word-u164.m4a',
  './audio/word-u17d.m4a',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './index.html',
  './listen.html',
  './manifest.webmanifest',
  './src/app.js',
  './src/art/accessories.js',
  './src/art/mermaid.js',
  './src/art/scenes.js',
  './src/art/ui.js',
  './src/art/unicorn.js',
  './src/audio.js',
  './src/letters.js',
  './src/music.js',
  './src/outcome.js',
  './src/phrases.js',
  './src/progress.js',
  './src/puzzle.js',
  './src/round.js',
  './src/router.js',
  './src/screens/album.js',
  './src/screens/common.js',
  './src/screens/game.js',
  './src/screens/home.js',
  './src/screens/intro.js',
  './src/screens/parent.js',
  './src/screens/puzzle.js',
  './src/screens/reward.js',
  './src/screens/start.js',
  './src/screens/trace.js',
  './src/screens/wardrobe.js',
  './src/storage.js',
  './src/trace.js',
  './styles.css',
];
// </precache>

const CACHE = 'pismenka-' + VERSION;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('pismenka-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).catch(() => (
      req.mode === 'navigate' ? caches.match('./index.html') : Response.error()
    )))
  );
});
