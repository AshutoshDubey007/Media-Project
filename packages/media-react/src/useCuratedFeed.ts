import { useCallback, useEffect, useRef, useState } from "react";
import type { MediaItem, MediaKind } from "media-core";
import { useMediaClient } from "./context.js";

export interface UseCuratedFeedOptions {
  kind: MediaKind;
  perPage?: number;
}

export interface UseCuratedFeedResult {
  items: MediaItem[];
  isLoading: boolean;
  error: Error | null;
  hasNextPage: boolean;
  loadMore: () => void;
}

/**
 * The "nothing searched yet" feed: curated photos or popular videos.
 * Loads page 1 on mount, then supports load-more like useSearch.
 */
export function useCuratedFeed({ kind, perPage = 20 }: UseCuratedFeedOptions): UseCuratedFeedResult {
  const client = useMediaClient();

  const [page, setPage] = useState(1);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const requestId = useRef(0);

  const load = useCallback(
    async (targetPage: number, append: boolean) => {
      const thisRequest = ++requestId.current;
      setIsLoading(true);
      setError(null);

      try {
        const fn = kind === "photo" ? client.curatedPhotos.bind(client) : client.popularVideos.bind(client);
        const result = await fn({ page: targetPage, perPage });

        if (thisRequest !== requestId.current) return;
        setItems((prev) => (append ? [...prev, ...result.items] : result.items));
        setHasNextPage(result.hasNextPage);
      } catch (err) {
        if (thisRequest !== requestId.current) return;
        setError(err instanceof Error ? err : new Error("Failed to load feed."));
      } finally {
        if (thisRequest === requestId.current) setIsLoading(false);
      }
    },
    [client, kind, perPage]
  );

  useEffect(() => {
    setPage(1);
    void load(1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, perPage]);

  const loadMore = useCallback(() => {
    if (isLoading || !hasNextPage) return;
    const nextPage = page + 1;
    setPage(nextPage);
    void load(nextPage, true);
  }, [isLoading, hasNextPage, page, load]);

  return { items, isLoading, error, hasNextPage, loadMore };
}
