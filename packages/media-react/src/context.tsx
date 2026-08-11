import { createContext, useContext, useMemo, type ReactNode } from "react";
import { createMediaClient, type MediaClient, type MediaClientConfig } from "media-core";

const MediaClientContext = createContext<MediaClient | null>(null);

export interface MediaProviderProps {
  /** Config for the underlying media-core client — apiKey, cache TTL, etc. */
  config: MediaClientConfig;
  children: ReactNode;
}

/**
 * Wraps your app (or a subtree of it) and makes a single MediaClient
 * instance available to every hook in this package. The client is created
 * once per `config.apiKey` change, not on every render.
 */
export function MediaProvider({ config, children }: MediaProviderProps) {
  const client = useMemo(() => createMediaClient(config), [config.apiKey]);

  return <MediaClientContext.Provider value={client}>{children}</MediaClientContext.Provider>;
}

/**
 * Low-level escape hatch: returns the raw MediaClient instance for cases
 * the higher-level hooks (useSearch, useCuratedFeed, ...) don't cover.
 * Throws if called outside a <MediaProvider>, so misuse fails loudly.
 */
export function useMediaClient(): MediaClient {
  const client = useContext(MediaClientContext);
  if (!client) {
    throw new Error("useMediaClient must be used within a <MediaProvider>.");
  }
  return client;
}
