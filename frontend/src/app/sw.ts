
/// <reference lib="webworker" />
import { defaultCache } from '@serwist/next/worker';
import { Serwist, NetworkFirst, NetworkOnly } from 'serwist';
import type { PrecacheEntry, SerwistGlobalConfig } from 'serwist';

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,

  runtimeCaching: [
    // ۱. هر صفحه HTML — NetworkOnly (هرگز cache نکن)
    {
      matcher: ({ request }) => request.mode === 'navigate',
      handler: new NetworkOnly(),
    },
    // ۲. Auth API — NetworkOnly
    {
      matcher: ({ url }) => url.pathname.startsWith('/api/v1/auth/'),
      handler: new NetworkOnly(),
    },
    // ۳. بقیه API
    {
      matcher: ({ request, url }) =>
        request.method === 'GET' && url.pathname.startsWith('/api/'),
      handler: new NetworkFirst({
        cacheName: 'qrmenu-api-v2',
        networkTimeoutSeconds: 10,
      }),
    },
    {
      matcher: ({ url }) => url.pathname.startsWith('/api/'),
      handler: new NetworkOnly(),
    },
    // ۴. static assets (فونت، تصویر، JS)
    ...defaultCache,
  ],
});

serwist.addEventListeners();
