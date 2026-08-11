interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

/**
 * Small in-memory cache with two jobs:
 *  1. Serve repeated identical requests (e.g. re-searching the same query,
 *     or a component re-mounting) from memory for `ttlMs`.
 *  2. De-dupe concurrent in-flight requests for the same key, so firing the
 *     same search from two components at once results in one network call.
 *
 * Deliberately not persisted anywhere -- this is a request-shaping helper,
 * not a data layer. A page refresh clears it, which is fine.
 */
export class RequestCache {
  private store = new Map<string, CacheEntry<unknown>>();
  private inFlight = new Map<string, Promise<unknown>>();

  constructor(private ttlMs: number = 60_000) {}

  async dedupe<T>(key: string, fn: () => Promise<T>): Promise<T> {
    const cached = this.store.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value as T;
    }

    const existing = this.inFlight.get(key);
    if (existing) {
      return existing as Promise<T>;
    }

    const promise = fn()
      .then((value) => {
        this.store.set(key, { value, expiresAt: Date.now() + this.ttlMs });
        return value;
      })
      .finally(() => {
        this.inFlight.delete(key);
      });

    this.inFlight.set(key, promise);
    return promise;
  }

  invalidate(key?: string): void {
    if (key) {
      this.store.delete(key);
    } else {
      this.store.clear();
    }
  }
}
