const CACHE_NAME = 'semay-shell-v2';

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const shellUrl = self.registration.scope;
    const response = await fetch(shellUrl);

    if (!response.ok) {
      throw new Error(`Unable to cache app shell: ${response.status}`);
    }

    const html = await response.clone().text();
    const assetUrls = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
      .map((match) => new URL(match[1], shellUrl))
      .filter((url) => url.origin === self.location.origin)
      .map((url) => url.href);

    await cache.put(shellUrl, response);
    await cache.addAll(assetUrls);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames
      .filter((name) => name.startsWith('semay-shell-') && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, { ignoreVary: true });

    if (cached) {
      return cached;
    }

    try {
      const response = await fetch(request);
      if (response.ok) {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      if (request.mode === 'navigate') {
        const shell = await cache.match(self.registration.scope, { ignoreVary: true });
        if (shell) {
          return shell;
        }
      }
      throw error;
    }
  })());
});
