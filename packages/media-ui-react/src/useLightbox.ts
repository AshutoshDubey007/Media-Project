import { useCallback, useEffect, useRef } from "react";

export interface UseLightboxOptions {
  isOpen: boolean;
  itemCount: number;
  currentIndex: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

export interface UseLightboxResult {
  getOverlayProps: () => {
    role: "dialog";
    "aria-modal": true;
    onKeyDown: (e: React.KeyboardEvent) => void;
  };
  getCloseButtonProps: () => { onClick: () => void; "aria-label": string };
  getNextButtonProps: () => { onClick: () => void; "aria-label": string; disabled: boolean };
  getPrevButtonProps: () => { onClick: () => void; "aria-label": string; disabled: boolean };
  /** Ref for the element that should receive focus when the lightbox opens (defaults to overlay itself if unused). */
  overlayRef: React.RefObject<HTMLDivElement>;
}

/**
 * Headless lightbox interaction logic: arrow-key navigation, Escape to
 * close, and returning focus to whatever triggered the lightbox when it
 * closes. No image/video rendering, no styles -- purely behavior.
 */
export function useLightbox({
  isOpen,
  itemCount,
  currentIndex,
  onIndexChange,
  onClose,
}: UseLightboxOptions): UseLightboxResult {
  const overlayRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<Element | null>(null);

  // Focus management: move focus into the lightbox on open, restore on close.
  useEffect(() => {
    if (isOpen) {
      previouslyFocused.current = document.activeElement;
      overlayRef.current?.focus();
    } else if (previouslyFocused.current instanceof HTMLElement) {
      previouslyFocused.current.focus();
    }
  }, [isOpen]);

  const goNext = useCallback(() => {
    if (currentIndex < itemCount - 1) onIndexChange(currentIndex + 1);
  }, [currentIndex, itemCount, onIndexChange]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) onIndexChange(currentIndex - 1);
  }, [currentIndex, onIndexChange]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
    },
    [onClose, goNext, goPrev]
  );

  const getOverlayProps = useCallback(
    () => ({
      role: "dialog" as const,
      "aria-modal": true as const,
      onKeyDown: handleKeyDown,
    }),
    [handleKeyDown]
  );

  const getCloseButtonProps = useCallback(
    () => ({ onClick: onClose, "aria-label": "Close" }),
    [onClose]
  );

  const getNextButtonProps = useCallback(
    () => ({ onClick: goNext, "aria-label": "Next", disabled: currentIndex >= itemCount - 1 }),
    [goNext, currentIndex, itemCount]
  );

  const getPrevButtonProps = useCallback(
    () => ({ onClick: goPrev, "aria-label": "Previous", disabled: currentIndex <= 0 }),
    [goPrev, currentIndex]
  );

  return { getOverlayProps, getCloseButtonProps, getNextButtonProps, getPrevButtonProps, overlayRef };
}
