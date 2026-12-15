// Chess 67 service worker (website only). vite.config.ts fills in BUILD and FILES at build time.
// - install: precache every file of the build; files whose hash didn't change are copied from the old cache
// - fetch:   page loads go network-first (so updates arrive), everything else cache-first; other sites
//            (YouTube, chess.com, lichess) are never touched
/* eslint-disable */
const BUILD = __BUILD__;
const FILES = __FILES__;
const CACHE = "chess67-" + BUILD;
const META = "/__chess67_files.json";
// Home music: not precached (it isn't needed for the first visit); kept across builds once it has played
const MUSIC_CACHE = "c67-music-v1";
// full-NNUE Stockfish (Analysis / Game Review): not precached; its parts are kept once downloaded (names carry a hash)
const ENGINE_CACHE = "c67-engine-v19";

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // previous build's file hashes, to skip re-downloading unchanged files (the Maia nets alone are 12 MB)
      let old = null;
      let oldHashes = {};
      for (const name of await caches.keys()) {
        if (name === CACHE || !name.startsWith("chess67-")) continue;
        const c = await caches.open(name);
        const m = await c.match(META);
        if (m) {
          old = c;
          oldHashes = await m.json().catch(() => ({}));
        }
      }
      const urls = Object.keys(FILES);
      let i = 0;
      const worker = async () => {
        while (i < urls.length) {
          const url = urls[i++];
          if (old && oldHashes[url] === FILES[url]) {
            const r = await old.match(url);
            if (r) {
              await cache.put(url, r);
              continue;
            }
          }
          const r = await fetch(url, { cache: "no-cache" });
          if (!r.ok) throw new Error("precache failed: " + url + " " + r.status);
          await cache.put(url, r);
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
      await cache.put(META, new Response(JSON.stringify(FILES), { headers: { "Content-Type": "application/json" } }));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name.startsWith("chess67-") && name !== CACHE) await caches.delete(name);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // v1.10.2: what the newest version is must always come from the network
  if (url.pathname === "/downloads.json" || url.pathname === "/latest.json") return;

  // v1.8: the legal pages are their own documents (network first, their own cache entry), never the app shell
  if (req.mode === "navigate" && /^\/(privacy|terms|legal|impressum)(\/|$)/.test(url.pathname)) {
    event.respondWith(
      (async () => {
        try {
          const r = await fetch(req);
          if (r.ok) (await caches.open(CACHE)).put(url.pathname, r.clone()).catch(() => {});
          return r;
        } catch {
          return (await caches.match(url.pathname)) || Response.error();
        }
      })(),
    );
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const r = await fetch(req);
          if (r.ok && !r.redirected && /text\/html/.test(r.headers.get("content-type") || "")) {
            const cache = await caches.open(CACHE);
            await cache.put("/", r.clone());
          }
          return r;
        } catch {
          return (await caches.match("/", { cacheName: CACHE })) || (await caches.match("/")) || Response.error();
        }
      })(),
    );
    return;
  }

  if (url.pathname.startsWith("/engine/sf19/")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(ENGINE_CACHE);
        // the manifest says which parts make up the current engine: network first, cached copy when offline
        if (url.pathname.endsWith("manifest.json")) {
          try {
            const r = await fetch(req, { cache: "no-cache" });
            if (r.ok) cache.put(url.pathname, r.clone()).catch(() => {});
            return r;
          } catch {
            return (await cache.match(url.pathname)) || Response.error();
          }
        }
        const hit = await cache.match(url.pathname);
        if (hit) return hit;
        const r = await fetch(req);
        // never keep an HTML fallback page under an engine file's name
        if (r.ok && r.status === 200 && !/text\/html/.test(r.headers.get("content-type") || "")) await cache.put(url.pathname, r.clone()).catch(() => {});
        return r;
      })(),
    );
    return;
  }

  if (url.pathname.startsWith("/music/")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(MUSIC_CACHE);
        const hit = await cache.match(url.pathname);
        if (hit) return hit;
        const r = await fetch(req);
        if (r.ok && r.status === 200) cache.put(url.pathname, r.clone()).catch(() => {});
        return r;
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const hit = await caches.match(url.pathname, { cacheName: CACHE });
      if (hit) return hit;
      const r = await fetch(req);
      if (r.ok && r.type === "basic" && !url.search) {
        const cache = await caches.open(CACHE);
        cache.put(url.pathname, r.clone()).catch(() => {});
      }
      return r;
    })(),
  );
});
