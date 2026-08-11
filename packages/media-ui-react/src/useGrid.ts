import { useCallback, useEffect, useRef } from "react";

export interface UseGridOptions {
  hasNextPage: boolean;
  isLoading?: boolean;
  onLoadMore: () => void;
  /** How far before the sentinel enters view to trigger a load. Default "200px". */
  rootMargin?: string;
}

export interface UseGridResult {
  /** Attach to a sentinel element placed after the last grid item. */
  sentinelRef: (node: Element | null) => void;
  /** Spread onto the grid's container element. */
  getContainerProps: () => { role: "list" };
  /** Spread onto each item's wrapper element. */
  getItemProps: (key: string | number) => { role: "listitem"; key: string | number };
}

/**
 * Headless infinite-scroll logic. Knows nothing about what an "item" looks
 * like -- it just watches a sentinel element and calls onLoadMore when it
 * comes into view. Consumers supply all markup and styling.
 */
export function useGrid({ hasNextPage, isLoading = false, onLoadMore, rootMargin = "200px" }: UseGridOptions): UseGridResult {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const stateRef = useRef({ hasNextPage, isLoading, onLoadMore });
  stateRef.current = { hasNextPage, isLoading, onLoadMore };

  const sentinelRef = useCallback(
    (node: Element | null) => {
      observerRef.current?.disconnect();
      if (!node) return;

      observerRef.current = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          const { hasNextPage: canLoad, isLoading: loading, onLoadMore: load } = stateRef.current;
          if (entry?.isIntersecting && canLoad && !loading) {
            load();
          }
        },
        { rootMargin }
      );
      observerRef.current.observe(node);
    },
    [rootMargin]
  );

  useEffect(() => {
    return () => observerRef.current?.disconnect();
  }, []);

  const getContainerProps = useCallback(() => ({ role: "list" as const }), []);
  const getItemProps = useCallback(
    (key: string | number) => ({ role: "listitem" as const, key }),
    []
  );

  return { sentinelRef, getContainerProps, getItemProps };
}
