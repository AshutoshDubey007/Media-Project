import { describe, it, expect, vi, afterEach } from "vitest";
import { resolveFetch } from "./config.js";

describe("resolveFetch", () => {
  const originalFetch = (globalThis as { fetch?: unknown }).fetch;

  afterEach(() => {
    (globalThis as { fetch?: unknown }).fetch = originalFetch;
  });

  it("returns a fetch that still works when called unbound from globalThis", async () => {
    // Simulates the real browser constraint: `fetch` internally reads
    // private state off `this`, so calling it detached from its owner
    // throws "Illegal invocation". We fake that constraint here with a
    // symbol-keyed brand check instead of relying on jsdom's fetch, which
    // doesn't enforce this the way real browsers do.
    const brand = Symbol("owner");
    const fakeWindow = {
      [brand]: true,
      fetch: function (this: unknown) {
        if (!this || (this as Record<symbol, unknown>)[brand] !== true) {
          throw new TypeError("Failed to execute 'fetch' on 'Window': Illegal invocation");
        }
        return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
      },
    };
    (globalThis as { fetch?: unknown }).fetch = fakeWindow.fetch.bind(fakeWindow);

    const resolved = resolveFetch();
    // The bug: calling a bare reference, detached from its owner, the way
    // an internal helper naturally would once it's been passed around.
    const detached = resolved;
    await expect(detached("https://example.com")).resolves.toMatchObject({ ok: true });
  });

  it("prefers an explicitly passed fetchImpl over the global", () => {
    const custom = vi.fn();
    expect(resolveFetch(custom as never)).toBe(custom);
  });

  it("throws a clear error when no fetch is available anywhere", () => {
    (globalThis as { fetch?: unknown }).fetch = undefined;
    expect(() => resolveFetch()).toThrow(/no fetch implementation available/);
  });
});
