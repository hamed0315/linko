
// Kill-switch Service Worker
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      // پاک کردن همه cacheها
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
      
      // خودکشی
      await self.registration.unregister();
      
      // reload همه tabها
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach((c) => c.navigate(c.url));
    } catch (e) {
      console.error('kill-switch failed', e);
    }
  })());
});
