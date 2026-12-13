// KAPL 3.0 Service Worker - Auto-cleanup & Pass-through
// Purges legacy caches to prevent stale chunk mismatch across deployments

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const names = await caches.keys();
        await Promise.all(names.map((name) => caches.delete(name)));
      } catch (err) {
        console.error('[SW] Cache purge error:', err);
      }
      try {
        await self.registration.unregister();
      } catch (err) {
        console.error('[SW] Unregister error:', err);
      }
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', () => {
  return;
});
