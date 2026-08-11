import type { ReactNode } from "react";
import { useGrid, type UseGridResult } from "./useGrid.js";

export interface GridProps<T> {
  items: T[];
  getKey: (item: T) => string | number;
  hasNextPage: boolean;
  isLoading?: boolean;
  onLoadMore: () => void;
  rootMargin?: string;
  /** Render one item. You control all markup/CSS -- Grid ships no styles. */
  renderItem: (item: T, index: number) => ReactNode;
  /** Optional: render a loading indicator, shown after the last item. */
  renderLoading?: () => ReactNode;
  /** Optional: wrap the whole grid (e.g. to apply your own CSS grid class). Defaults to a bare <div>. */
  as?: (props: ReturnType<UseGridResult["getContainerProps"]> & { children: ReactNode }) => ReactNode;
}

/**
 * Headless grid with infinite scroll. This component makes zero styling
 * decisions -- no CSS grid/flex classes, no gap, nothing. `renderItem` and
 * `as` are the only places markup comes from.
 */
export function Grid<T>({
  items,
  getKey,
  hasNextPage,
  isLoading = false,
  onLoadMore,
  rootMargin,
  renderItem,
  renderLoading,
  as,
}: GridProps<T>) {
  const { sentinelRef, getContainerProps, getItemProps } = useGrid({
    hasNextPage,
    isLoading,
    onLoadMore,
    rootMargin,
  });

  const children = (
    <>
      {items.map((item, index) => {
        const { key, ...itemProps } = getItemProps(getKey(item));
        return (
          <div key={key} {...itemProps}>
            {renderItem(item, index)}
          </div>
        );
      })}
      {hasNextPage && (
        <div ref={sentinelRef} data-testid="grid-sentinel" aria-hidden="true">
          {isLoading ? renderLoading?.() : null}
        </div>
      )}
    </>
  );

  if (as) {
    return <>{as({ ...getContainerProps(), children })}</>;
  }

  return <div {...getContainerProps()}>{children}</div>;
}
