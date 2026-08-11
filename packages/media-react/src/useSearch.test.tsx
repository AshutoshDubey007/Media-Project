import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { useState } from "react";
import { MediaProvider, useSearch } from "./index.js";
import type { FetchLike } from "media-core";

function mockFetch(body: unknown): FetchLike {
  return vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => body,
  });
}

const samplePhotosResponse = {
  page: 1,
  per_page: 20,
  total_results: 1,
  photos: [
    {
      id: 1,
      width: 100,
      height: 100,
      url: "https://pexels.com/photo/1",
      photographer: "Jane",
      photographer_url: "https://pexels.com/@jane",
      photographer_id: 1,
      avg_color: "#fff",
      alt: "A cat",
      liked: false,
      src: {
        original: "o",
        large2x: "l2x",
        large: "l",
        medium: "m",
        small: "s",
        portrait: "p",
        landscape: "ls",
        tiny: "t",
      },
    },
  ],
};

function SearchHarness() {
  const { query, setQuery, items, isLoading } = useSearch({ kind: "photo", debounceMs: 0 });
  return (
    <div>
      <input aria-label="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      {isLoading && <span>loading</span>}
      <ul>
        {items.map((item) => (
          <li key={item.id}>{item.kind === "photo" ? item.alt : item.id}</li>
        ))}
      </ul>
    </div>
  );
}

describe("MediaProvider + useSearch", () => {
  it("throws a clear error when a hook is used outside the provider", () => {
    // Suppress the expected React error-boundary console noise for this case.
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<SearchHarness />)).toThrow(/MediaProvider/);
    spy.mockRestore();
  });

  it("performs a debounced search and renders results", async () => {
    const fetchImpl = mockFetch(samplePhotosResponse);

    render(
      <MediaProvider config={{ apiKey: "test-key", fetchImpl, enableDefaultLogging: false }}>
        <SearchHarness />
      </MediaProvider>
    );

    const input = screen.getByLabelText("search");
    fireEvent.change(input, { target: { value: "cat" } });

    await waitFor(() => {
      expect(screen.getByText("A cat")).toBeTruthy();
    });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
});
