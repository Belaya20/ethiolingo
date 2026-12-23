import { describe, expect, it, vi } from 'vitest';
import serviceWorkerSource from '../apps/learner-mobile/public/service-worker.js?raw';

type FetchEventLike = {
  request: Request;
  respondWith(response: Promise<Response>): void;
};

describe('offline app service worker', () => {
  function createWorkerHarness(cache: { match: ReturnType<typeof vi.fn>; put: ReturnType<typeof vi.fn>; addAll?: ReturnType<typeof vi.fn> }) {
    const origin = 'https://semay.example';
    const listeners = new Map<string, (event: Record<string, unknown>) => void>();
    const workerSelf = {
      location: new URL(origin),
      registration: { scope: `${origin}/` },
      addEventListener: (type: string, listener: (event: Record<string, unknown>) => void) => {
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
    return listeners;
  }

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

  it('pre-caches approved local audio and rejects paths outside the app bundle', async () => {
    const cache = {
      match: vi.fn(),
      put: vi.fn(),
      addAll: vi.fn(async () => undefined),
    };
    const listeners = createWorkerHarness(cache);
    let completion: Promise<void> | undefined;
    listeners.get('message')?.({
      data: { type: 'CACHE_APPROVED_AUDIO', paths: ['./audio/fixture.mp3'] },
      waitUntil: (promise: Promise<void>) => { completion = promise; },
    });

    await completion;
    expect(cache.addAll).toHaveBeenCalledWith(['https://semay.example/audio/fixture.mp3']);

    listeners.get('message')?.({
      data: { type: 'CACHE_APPROVED_AUDIO', paths: ['https://example.com/audio.mp3'] },
      waitUntil: (promise: Promise<void>) => { completion = promise; },
    });
    await expect(completion).rejects.toThrow(/invalid approved audio path/i);
  });
});
