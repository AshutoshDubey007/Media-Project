import { useEffect } from "react";
import type { MediaEventListener, MediaEventName } from "media-core";
import { useMediaClient } from "./context.js";

/**
 * Subscribes `listener` to the given SDK event for the lifetime of the
 * component. This is intentionally a thin pass-through to
 * client.events.on/off -- media-core already defines what events exist and
 * what their payloads look like; this hook only adapts that to React's
 * effect-cleanup lifecycle so consumers don't have to manage unsubscribe
 * calls by hand.
 */
export function useMediaEvents<E extends MediaEventName>(event: E, listener: MediaEventListener<E>): void {
  const client = useMediaClient();

  useEffect(() => {
    const unsubscribe = client.events.on(event, listener);
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, event]);
}
