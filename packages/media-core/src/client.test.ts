import { describe, it, expect, vi } from "vitest";
import { createMediaClient } from "./client.js";
import type { FetchLike } from "./http.js";

/**
 * This test file is itself part of the "portability" proof: it exercises
 * MediaClient with a hand-mocked fetch, no jsdom, no React. If this needs
 * a browser or RN environment to run, something has leaked.
 */

function mockFetch(body: unknown, status = 200): FetchLike {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
}

describe("MediaClient", () => {
  it("searches photos and maps to normalized shape", async () => {
    const fetchImpl = mockFetch({
      page: 1,
      per_page: 20,
      total_results: 1,
      next_page: "https://api.pexels.com/v1/search?page=2",
      photos: [
        {
          id: 123,
          width: 1000,
          height: 800,
          url: "https://pexels.com/photo/123",
          photographer: "Jane Doe",
          photographer_url: "https://pexels.com/@jane",
          photographer_id: 1,
          avg_color: "#abcdef",
          alt: "A mountain",
          liked: false,
          src: {
            original: "https://images.pexels.com/123/original.jpg",
            large2x: "https://images.pexels.com/123/large2x.jpg",
            large: "https://images.pexels.com/123/large.jpg",
            medium: "https://images.pexels.com/123/medium.jpg",
            small: "https://images.pexels.com/123/small.jpg",
            portrait: "https://images.pexels.com/123/portrait.jpg",
            landscape: "https://images.pexels.com/123/landscape.jpg",
            tiny: "https://images.pexels.com/123/tiny.jpg",
          },
        },
      ],
    });

    const client = createMediaClient({ apiKey: "test-key", fetchImpl, enableDefaultLogging: false });
    const result = await client.searchPhotos({ query: "mountain" });

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({
      kind: "photo",
      id: "123",
      alt: "A mountain",
      photographer: { name: "Jane Doe" },
    });
    expect(result.hasNextPage).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("de-dupes concurrent identical requests", async () => {
    const fetchImpl = mockFetch({ page: 1, per_page: 20, total_results: 0, photos: [] });
    const client = createMediaClient({ apiKey: "test-key", fetchImpl, enableDefaultLogging: false });

    const [a, b] = await Promise.all([
      client.searchPhotos({ query: "cat" }),
      client.searchPhotos({ query: "cat" }),
    ]);

    expect(a).toEqual(b);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("maps 401/403 to an UNAUTHORIZED MediaError", async () => {
    const fetchImpl = mockFetch({}, 401);
    const client = createMediaClient({ apiKey: "bad-key", fetchImpl, enableDefaultLogging: false });

    await expect(client.searchPhotos({ query: "cat" })).rejects.toMatchObject({
      name: "MediaError",
      code: "UNAUTHORIZED",
    });
  });

  it("emits view/download events to subscribers", async () => {
    const fetchImpl = mockFetch({});
    const client = createMediaClient({ apiKey: "test-key", fetchImpl, enableDefaultLogging: false });

    const viewed: unknown[] = [];
    const unsubscribe = client.events.on("view", (payload) => viewed.push(payload));

    const item = {
      kind: "photo" as const,
      id: "1",
      width: 1,
      height: 1,
      alt: "x",
      photographer: { name: "x" },
      src: { original: "x", thumbnail: "x", large: "x" },
      sourceUrl: "x",
    };
    client.trackView(item, "grid");

    expect(viewed).toHaveLength(1);
    unsubscribe();
    client.trackView(item, "grid");
    expect(viewed).toHaveLength(1); // no new event after unsubscribe
  });
});
