import { useCallback, useEffect, useRef, useState } from "react";

export interface UseReelSwiperOptions {
  itemCount: number;
  onActiveIndexChange?: (index: number) => void;
}

export interface UseReelSwiperResult {
  activeIndex: number;
  /** Attach to the scrollable container. */
  containerRef: (node: HTMLElement | null) => void;
  /** Attach to each item's wrapper, in order, at the given index. */
  itemRef: (index: number) => (node: Element | null) => void;
  /** Spread onto the scroll container for correct snap behavior. */
  getContainerProps: () => {
    style: { overflowY: "scroll"; scrollSnapType: "y mandatory"; height: "100%" };
  };
  /** Spread onto each item wrapper. */
  getItemProps: (index: number) => {
    style: { scrollSnapAlign: "start"; height: "100%" };
    "data-active": boolean;
  };
}

/**
 * Headless vertical snap-paging logic (Reels/TikTok-style). Detects which
 * item is currently "active" (most visible) using IntersectionObserver, and
 * exposes minimal inline styles needed for CSS scroll-snap to work --
 * everything else about appearance is left to the consumer.
 */
export function useReelSwiper({ itemCount, onActiveIndexChange }: UseReelSwiperOptions): UseReelSwiperResult {
  const [activeIndex, setActiveIndex] = useState(0);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const itemNodesRef = useRef<Map<number, Element>>(new Map());
  const callbackRef = useRef(onActiveIndexChange);
  callbackRef.current = onActiveIndexChange;

  const containerRef = useCallback((node: HTMLElement | null) => {
    observerRef.current?.disconnect();
    itemNodesRef.current.clear();
    if (!node) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        // Pick whichever observed item currently has the greatest visible
        // ratio -- this is the "most in view" item during a snap scroll.
        let best: { index: number; ratio: number } | null = null;
        for (const entry of entries) {
          const indexAttr = (entry.target as HTMLElement).dataset.reelIndex;
          if (indexAttr === undefined) continue;
          const index = Number(indexAttr);
          if (entry.isIntersecting && (!best || entry.intersectionRatio > best.ratio)) {
            best = { index, ratio: entry.intersectionRatio };
          }
        }
        if (best) {
          setActiveIndex(best.index);
          callbackRef.current?.(best.index);
        }
      },
      { root: node, threshold: [0.5, 0.75, 1] }
    );

    // Observe any item nodes already registered before the container mounted.
    for (const el of itemNodesRef.current.values()) {
      observerRef.current.observe(el);
    }
  }, []);

  const itemRef = useCallback(
    (index: number) => (node: Element | null) => {
      const prev = itemNodesRef.current.get(index);
      if (prev && observerRef.current) observerRef.current.unobserve(prev);

      if (node) {
        (node as HTMLElement).dataset.reelIndex = String(index);
        itemNodesRef.current.set(index, node);
        observerRef.current?.observe(node);
      } else {
        itemNodesRef.current.delete(index);
      }
    },
    []
  );

  useEffect(() => {
    return () => observerRef.current?.disconnect();
  }, []);

  const getContainerProps = useCallback(
    () => ({
      style: { overflowY: "scroll" as const, scrollSnapType: "y mandatory" as const, height: "100%" as const },
    }),
    []
  );

  const getItemProps = useCallback(
    (index: number) => ({
      style: { scrollSnapAlign: "start" as const, height: "100%" as const },
      "data-active": index === activeIndex,
    }),
    [activeIndex]
  );

  // itemCount currently unused beyond documenting intent/future bounds-checking.
  void itemCount;

  return { activeIndex, containerRef, itemRef, getContainerProps, getItemProps };
}
