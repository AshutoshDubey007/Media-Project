import type { FetchLike } from "./http.js";

export interface MediaClientConfig {
  /** Pexels API key. Required. Get one at https://www.pexels.com/api/ */
  apiKey: string;
  /** Override for testing or environments without a global fetch. */
  fetchImpl?: FetchLike;
  /** Cache TTL in ms for GET requests. Defaults to 60s. */
  cacheTtlMs?: number;
  /**
   * Wire up the built-in console listener for `view`/`download` events.
   * Defaults to true; set false if you only want your own listeners.
   */
  enableDefaultLogging?: boolean;
}

/**
 * The API key lives only inside HttpClient's `getHeaders` closure (see
 * client.ts). Nothing else in the SDK -- and nothing in wrappers or
 * components further out -- ever sees the raw key or needs to.
 */
export function buildAuthHeaders(apiKey: string): Record<string, string> {
  if (!apiKey) {
    throw new Error(
      "media-core: apiKey is required. Get one at https://www.pexels.com/api/ and pass it to createMediaClient()."
    );
  }
  return { Authorization: apiKey };
}

export function resolveFetch(fetchImpl?: FetchLike): FetchLike {
  if (fetchImpl) return fetchImpl;

  const globalFetch = (globalThis as { fetch?: FetchLike }).fetch;
  if (!globalFetch) {
    throw new Error(
      "media-core: no fetch implementation available. Pass `fetchImpl` in config for this environment."
    );
  }

  // Browsers implement `fetch` as a method that must be invoked with
  // `window` (or `self`) as `this`. Handing the bare function reference
  // around and calling it unbound -- e.g. `const f = window.fetch; f(url)`
  // -- throws "Failed to execute 'fetch' on 'Window': Illegal invocation"
  // *synchronously*, before any real request is attempted. Binding it here
  // means every call site can treat it as a plain, detachable function.
  return globalFetch.bind(globalThis) as FetchLike;
}
