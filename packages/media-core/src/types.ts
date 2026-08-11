/**
 * Domain types for media-core.
 *
 * Two families of types live here:
 *  - Raw* types: shape of the Pexels API response, kept close to their docs.
 *  - Normalized types (MediaItem, etc.): what the rest of the SDK and every
 *    consumer actually works with. Wrappers/components should only ever see
 *    the normalized shape — if we ever swap Pexels for Unsplash, only the
 *    client + a mapping function change.
 */

// ---------- Normalized domain model ----------

export type MediaKind = "photo" | "video";

export interface MediaSource {
  /** Best-effort "original" or highest quality URL available. */
  original: string;
  /** A reasonably sized version good for grid thumbnails. */
  thumbnail: string;
  /** A larger version suitable for lightbox / full view. */
  large: string;
}

export interface PhotoItem {
  kind: "photo";
  id: string;
  width: number;
  height: number;
  alt: string;
  avgColor?: string;
  photographer: {
    name: string;
    url?: string;
  };
  src: MediaSource;
  /** Link back to the source page, for attribution. */
  sourceUrl: string;
}

export interface VideoFile {
  quality: "sd" | "hd" | "uhd" | string;
  width: number;
  height: number;
  fileType: string;
  link: string;
}

export interface VideoItem {
  kind: "video";
  id: string;
  width: number;
  height: number;
  durationSeconds: number;
  /** Poster/thumbnail image for the video. */
  thumbnail: string;
  files: VideoFile[];
  photographer: {
    name: string;
    url?: string;
  };
  sourceUrl: string;
}

export type MediaItem = PhotoItem | VideoItem;

export interface Page<T> {
  items: T[];
  page: number;
  perPage: number;
  totalResults: number;
  hasNextPage: boolean;
}

// ---------- Query params ----------

export interface SearchParams {
  query: string;
  page?: number;
  perPage?: number;
  orientation?: "landscape" | "portrait" | "square";
}

export interface CuratedParams {
  page?: number;
  perPage?: number;
}

// ---------- Errors ----------

export type MediaErrorCode =
  | "UNAUTHORIZED"
  | "RATE_LIMITED"
  | "NOT_FOUND"
  | "NETWORK_ERROR"
  | "INVALID_RESPONSE"
  | "UNKNOWN";

export class MediaError extends Error {
  code: MediaErrorCode;
  status?: number;
  cause?: unknown;

  constructor(code: MediaErrorCode, message: string, opts?: { status?: number; cause?: unknown }) {
    super(message);
    this.name = "MediaError";
    this.code = code;
    this.status = opts?.status;
    this.cause = opts?.cause;
  }
}
