interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const valueCache = new Map<string, CacheEntry<unknown>>();
const inflight = new Map<string, Promise<unknown>>();

const MAX_CACHE_ENTRIES = 120;

function pruneIfNeeded() {
  if (valueCache.size <= MAX_CACHE_ENTRIES) return;
  const now = Date.now();
  for (const [key, entry] of valueCache.entries()) {
    if (entry.expiresAt <= now) {
      valueCache.delete(key);
    }
  }
  while (valueCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = valueCache.keys().next().value;
    if (!oldestKey) break;
    valueCache.delete(oldestKey);
  }
}

export async function withAnalyticsCache<T>({
  key,
  ttlMs,
  forceRefresh = false,
  loader,
}: {
  key: string;
  ttlMs: number;
  forceRefresh?: boolean;
  loader: () => Promise<T>;
}): Promise<{ data: T; cached: boolean }> {
  const now = Date.now();
  if (!forceRefresh) {
    const existing = valueCache.get(key) as CacheEntry<T> | undefined;
    if (existing && existing.expiresAt > now) {
      return { data: existing.value, cached: true };
    }
  }

  const running = inflight.get(key) as Promise<T> | undefined;
  if (running && !forceRefresh) {
    const data = await running;
    return { data, cached: true };
  }

  const promise = (async () => {
    try {
      const value = await loader();
      pruneIfNeeded();
      valueCache.set(key, { value, expiresAt: Date.now() + ttlMs });
      return value;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, promise);
  const data = await promise;
  return { data, cached: false };
}
