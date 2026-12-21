import { describe, expect, it, vi } from 'vitest';
import serviceWorkerSource from '../apps/learner-mobile/public/service-worker.js?raw';

type FetchEventLike = {
  request: Request;
  respondWith(response: Promise<Response>): void;
};

describe('offline app service worker', () => {
  it('serves cached same-origin assets even when their response varies by Origin', async () => {
    const origin = 'https://semay.example';
    const request = new Request(`${origin}/assets/app.js`, { mode: 'cors' });
    const cachedResponse = new Response('cached app asset');
    const cache = {
      match: vi.fn(async (_request: Request, options?: CacheQueryOptions) =>
        options?.ignoreVary ? cachedResponse : null),
      put: vi.fn(),
    };
    const listeners = new Map<string, (event: FetchEventLike) => void>();
    const workerSelf = {
      location: new URL(origin),
      registration: { scope: `${origin}/` },
      addEventListener: (type: string, listener: (event: FetchEventLike) => void) => {
        listeners.set(type, listener);
      },
    };
    const workerCaches = { open: vi.fn(async () => cache) };

    new Function('self', 'caches', 'URL', 'fetch', serviceWorkerSource)(
      workerSelf,
      workerCaches,
      URL,
      fetch,
    );

    let responsePromise: Promise<Response> | undefined;
    listeners.get('fetch')?.({
      request,
      respondWith: (response) => { responsePromise = response; },
    });

    await expect(responsePromise).resolves.toBe(cachedResponse);
    expect(cache.match).toHaveBeenCalledWith(request, { ignoreVary: true });
  });
});
