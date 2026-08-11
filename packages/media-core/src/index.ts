// ---------- Client ----------
export { MediaClient, createMediaClient } from "./client.js";
export type { MediaClientConfig } from "./config.js";

// ---------- Domain types ----------
export type {
  MediaKind,
  MediaSource,
  PhotoItem,
  VideoItem,
  VideoFile,
  MediaItem,
  Page,
  SearchParams,
  CuratedParams,
  MediaErrorCode,
} from "./types.js";
export { MediaError } from "./types.js";

// ---------- Events ----------
export { MediaEventEmitter, consoleLogListener } from "./events.js";
export type { MediaEventMap, MediaEventName, MediaEventListener } from "./events.js";

// ---------- HTTP (exposed for consumers who need custom fetch/testing) ----------
export type { FetchLike } from "./http.js";
