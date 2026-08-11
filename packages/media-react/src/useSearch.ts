import { useCallback, useEffect, useRef, useState } from "react";
import type { MediaItem, MediaKind, SearchParams } from "media-core";
import { useMediaClient } from "./context.js";

export interface UseSearchOptions {
  kind: MediaKind;
  /** Debounce delay in ms before firing a search after `query` changes. Defaults to 400. */
  debounceMs?: number;
  perPage?: number;
}

export interface UseSearchResult {
  query: string;
  setQuery: (query: string) => void;
  items: MediaItem[];
  isLoading: boolean;
  error: Error | null;
  hasNextPage: boolean;
  loadMore: () => void;
}

/**
 * Debounced search over photos or videos. This hook owns *only* React state
 * (query string, page, items, loading/error) -- every actual decision about
 * how a search works lives in media-core. If you find yourself adding
 * business logic here, it belongs one layer down instead.
 */
export function useSearch({ kind, debounceMs = 400, perPage = 20 }: UseSearchOptions): UseSearchResult {
  const client = useMediaClient();

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Tracks the most recent request so a slow, stale response can't
  // overwrite a newer one (classic race condition when typing fast).
  const requestId = useRef(0);

  const runSearch = useCallback(
    async (params: SearchParams, append: boolean) => {
      const thisRequest = ++requestId.current;
      setIsLoading(true);
      setError(null);

      try {
        const fn = kind === "photo" ? client.searchPhotos.bind(client) : client.searchVideos.bind(client);
        const result = await fn(params);

        if (thisRequest !== requestId.current) return; // a newer request has already started

        setItems((prev) => (append ? [...prev, ...result.items] : result.items));
        setHasNextPage(result.hasNextPage);
      } catch (err) {
        if (thisRequest !== requestId.current) return;
        setError(err instanceof Error ? err : new Error("Search failed."));
      } finally {
        if (thisRequest === requestId.current) setIsLoading(false);
      }
    },
    [client, kind]
  );

  // Debounced search whenever the query changes; resets to page 1.
  useEffect(() => {
    if (!query) {
      setItems([]);
      setHasNextPage(false);
      return;
    }
    setPage(1);
    const timer = setTimeout(() => {
      void runSearch({ query, page: 1, perPage }, false);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [query, debounceMs, perPage, runSearch]);

  const loadMore = useCallback(() => {
    if (isLoading || !hasNextPage || !query) return;
    const nextPage = page + 1;
    setPage(nextPage);
    void runSearch({ query, page: nextPage, perPage }, true);
  }, [isLoading, hasNextPage, query, page, perPage, runSearch]);

  return { query, setQuery, items, isLoading, error, hasNextPage, loadMore };
}
