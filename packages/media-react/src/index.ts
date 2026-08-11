export { MediaProvider, useMediaClient } from "./context.js";
export type { MediaProviderProps } from "./context.js";

export { useSearch } from "./useSearch.js";
export type { UseSearchOptions, UseSearchResult } from "./useSearch.js";

export { useCuratedFeed } from "./useCuratedFeed.js";
export type { UseCuratedFeedOptions, UseCuratedFeedResult } from "./useCuratedFeed.js";

export { useMediaEvents } from "./useMediaEvents.js";

// Re-export the domain types consumers will need for props/state, so `app`
// doesn't have to separately depend on `media-core` just for types.
export type { MediaItem, PhotoItem, VideoItem, MediaKind, MediaClientConfig } from "media-core";
