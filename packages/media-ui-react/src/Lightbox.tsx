import type { ReactNode } from "react";
import { useLightbox } from "./useLightbox.js";

export interface LightboxProps<T> {
  items: T[];
  currentIndex: number;
  onIndexChange: (index: number) => void;
  isOpen: boolean;
  onClose: () => void;
  /** Render the current item's content (an <img>, <video>, whatever you need). */
  renderItem: (item: T, index: number) => ReactNode;
  /** Optional: customize the close/next/prev controls. Defaults to plain unstyled buttons. */
  renderControls?: (controls: {
    close: () => void;
    next: () => void;
    prev: () => void;
    hasNext: boolean;
    hasPrev: boolean;
  }) => ReactNode;
}

export function Lightbox<T>({
  items,
  currentIndex,
  onIndexChange,
  isOpen,
  onClose,
  renderItem,
  renderControls,
}: LightboxProps<T>) {
  const { getOverlayProps, getCloseButtonProps, getNextButtonProps, getPrevButtonProps, overlayRef } =
    useLightbox({
      isOpen,
      itemCount: items.length,
      currentIndex,
      onIndexChange,
      onClose,
    });

  if (!isOpen) return null;

  const currentItem = items[currentIndex];
  if (!currentItem) return null;

  const closeProps = getCloseButtonProps();
  const nextProps = getNextButtonProps();
  const prevProps = getPrevButtonProps();

  return (
    <div ref={overlayRef} tabIndex={-1} {...getOverlayProps()}>
      {renderControls ? (
        renderControls({
          close: closeProps.onClick,
          next: nextProps.onClick,
          prev: prevProps.onClick,
          hasNext: !nextProps.disabled,
          hasPrev: !prevProps.disabled,
        })
      ) : (
        <>
          <button {...closeProps}>Close</button>
          <button {...prevProps}>Prev</button>
          <button {...nextProps}>Next</button>
        </>
      )}
      {renderItem(currentItem, currentIndex)}
    </div>
  );
}
