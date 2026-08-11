import type { ReactNode } from "react";
import { useReelSwiper } from "./useReelSwiper.js";

export interface ReelSwiperProps<T> {
  items: T[];
  getKey: (item: T) => string | number;
  onActiveIndexChange?: (index: number) => void;
  /** Render one full-height reel item. isActive tells you if it's the current one (e.g. to play/pause video). */
  renderItem: (item: T, index: number, isActive: boolean) => ReactNode;
}

/**
 * Headless vertical snap-paging swiper. Ships only the inline styles that
 * scroll-snap mechanically requires (overflow, snap-type, snap-align,
 * height: 100%) -- everything visual (backgrounds, spacing, controls) is
 * the consumer's responsibility via renderItem.
 */
export function ReelSwiper<T>({ items, getKey, onActiveIndexChange, renderItem }: ReelSwiperProps<T>) {
  const { activeIndex, containerRef, itemRef, getContainerProps, getItemProps } = useReelSwiper({
    itemCount: items.length,
    onActiveIndexChange,
  });

  return (
    <div ref={containerRef} {...getContainerProps()}>
      {items.map((item, index) => (
        <div key={getKey(item)} ref={itemRef(index)} {...getItemProps(index)}>
          {renderItem(item, index, index === activeIndex)}
        </div>
      ))}
    </div>
  );
}
