import type { MediaItem } from "./types.js";

/**
 * Event map for the SDK. Add new event types here as the payload shape --
 * everything else derives from this so subscribers stay type-safe.
 */
export interface MediaEventMap {
  view: { item: MediaItem; source?: string };
  download: { item: MediaItem; variant?: string };
}

export type MediaEventName = keyof MediaEventMap;
export type MediaEventListener<E extends MediaEventName> = (payload: MediaEventMap[E]) => void;

/**
 * Minimal typed pub/sub. Deliberately dependency-free -- no Node EventEmitter,
 * no DOM EventTarget -- so this runs identically in a browser, RN, or a CLI.
 */
export class MediaEventEmitter {
  private listeners: {
    [K in MediaEventName]?: Set<MediaEventListener<K>>;
  } = {};

  on<E extends MediaEventName>(event: E, listener: MediaEventListener<E>): () => void {
    // Cast needed: TS can't prove a `Set` keyed by a generic `E` matches
    // the mapped-type shape of `listeners` at this call site, even though
    // it's sound at every concrete call (E is always a real key by then).
    type ListenerMap = Record<MediaEventName, Set<MediaEventListener<MediaEventName>> | undefined>;
    const listeners = this.listeners as ListenerMap;
    if (!listeners[event]) {
      listeners[event] = new Set();
    }
    const set = listeners[event] as Set<MediaEventListener<E>>;
    set.add(listener);
    // Returning the unsubscribe fn directly is more ergonomic for React's
    // useEffect cleanup than requiring a separate .off() call, though .off
    // is still available below for consumers that prefer it.
    return () => set.delete(listener);
  }

  off<E extends MediaEventName>(event: E, listener: MediaEventListener<E>): void {
    (this.listeners[event] as unknown as Set<MediaEventListener<E>> | undefined)?.delete(listener);
  }

  emit<E extends MediaEventName>(event: E, payload: MediaEventMap[E]): void {
    const set = this.listeners[event] as unknown as Set<MediaEventListener<E>> | undefined;
    if (!set) return;
    // Snapshot before iterating: a listener unsubscribing itself (or another
    // listener) mid-emit shouldn't skip or crash the remaining listeners.
    for (const listener of Array.from(set)) {
      listener(payload);
    }
  }

  removeAllListeners(event?: MediaEventName): void {
    if (event) {
      delete this.listeners[event];
    } else {
      this.listeners = {};
    }
  }
}

/** Default listener wired up by the client unless the consumer opts out. */
export function consoleLogListener<E extends MediaEventName>(event: E): MediaEventListener<E> {
  return (payload) => {
    // eslint-disable-next-line no-console
    console.log(`[media-core] ${event}`, payload);
  };
}
