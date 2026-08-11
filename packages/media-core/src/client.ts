import { HttpClient } from "./http.js";
import { RequestCache } from "./cache.js";
import { MediaEventEmitter, consoleLogListener } from "./events.js";
import { buildAuthHeaders, resolveFetch, type MediaClientConfig } from "./config.js";
import { mapPhoto, mapVideo } from "./mappers.js";
import type {
  Page,
  PhotoItem,
  VideoItem,
  MediaItem,
  SearchParams,
  CuratedParams,
} from "./types.js";
import type { RawPexelsPhoto, RawPexelsVideo, RawPexelsSearchResponse } from "./pexels-types.js";

const PEXELS_BASE_URL = "https://api.pexels.com/v1";
const PEXELS_VIDEO_BASE_URL = "https://api.pexels.com/videos";

export class MediaClient {
  readonly events = new MediaEventEmitter();

  private http: HttpClient;
  private videoHttp: HttpClient;
  private cache: RequestCache;

  constructor(config: MediaClientConfig) {
    const fetchImpl = resolveFetch(config.fetchImpl);
    const getHeaders = () => buildAuthHeaders(config.apiKey);

    this.http = new HttpClient({ baseUrl: PEXELS_BASE_URL, getHeaders, fetchImpl });
    this.videoHttp = new HttpClient({ baseUrl: PEXELS_VIDEO_BASE_URL, getHeaders, fetchImpl });
    this.cache = new RequestCache(config.cacheTtlMs ?? 60_000);

    if (config.enableDefaultLogging ?? true) {
      this.events.on("view", consoleLogListener("view"));
      this.events.on("download", consoleLogListener("download"));
    }
  }

  // ---------- Photos ----------

  async searchPhotos(params: SearchParams): Promise<Page<PhotoItem>> {
    const key = `searchPhotos:${JSON.stringify(params)}`;
    return this.cache.dedupe(key, async () => {
      const raw = await this.http.get<RawPexelsSearchResponse<RawPexelsPhoto>>("/search", {
        query: params.query,
        page: params.page ?? 1,
        per_page: params.perPage ?? 20,
        orientation: params.orientation,
      });
      return this.toPage(raw, raw.photos ?? [], mapPhoto);
    });
  }

  async curatedPhotos(params: CuratedParams = {}): Promise<Page<PhotoItem>> {
    const key = `curatedPhotos:${JSON.stringify(params)}`;
    return this.cache.dedupe(key, async () => {
      const raw = await this.http.get<RawPexelsSearchResponse<RawPexelsPhoto>>("/curated", {
        page: params.page ?? 1,
        per_page: params.perPage ?? 20,
      });
      return this.toPage(raw, raw.photos ?? [], mapPhoto);
    });
  }

  async getPhoto(id: string): Promise<PhotoItem> {
    const key = `photo:${id}`;
    return this.cache.dedupe(key, async () => {
      const raw = await this.http.get<RawPexelsPhoto>(`/photos/${id}`);
      return mapPhoto(raw);
    });
  }

  // ---------- Videos ----------

  async searchVideos(params: SearchParams): Promise<Page<VideoItem>> {
    const key = `searchVideos:${JSON.stringify(params)}`;
    return this.cache.dedupe(key, async () => {
      const raw = await this.videoHttp.get<RawPexelsSearchResponse<RawPexelsVideo>>("/search", {
        query: params.query,
        page: params.page ?? 1,
        per_page: params.perPage ?? 20,
        orientation: params.orientation,
      });
      return this.toPage(raw, raw.videos ?? [], mapVideo);
    });
  }

  async popularVideos(params: CuratedParams = {}): Promise<Page<VideoItem>> {
    const key = `popularVideos:${JSON.stringify(params)}`;
    return this.cache.dedupe(key, async () => {
      const raw = await this.videoHttp.get<RawPexelsSearchResponse<RawPexelsVideo>>("/popular", {
        page: params.page ?? 1,
        per_page: params.perPage ?? 20,
      });
      return this.toPage(raw, raw.videos ?? [], mapVideo);
    });
  }

  async getVideo(id: string): Promise<VideoItem> {
    const key = `video:${id}`;
    return this.cache.dedupe(key, async () => {
      const raw = await this.videoHttp.get<RawPexelsVideo>(`/videos/${id}`);
      return mapVideo(raw);
    });
  }

  // ---------- Events (thin convenience wrappers) ----------

  trackView(item: MediaItem, source?: string): void {
    this.events.emit("view", { item, source });
  }

  trackDownload(item: MediaItem, variant?: string): void {
    this.events.emit("download", { item, variant });
  }

  // ---------- helpers ----------

  private toPage<Raw, Item>(
    raw: RawPexelsSearchResponse<Raw>,
    rawItems: Raw[],
    mapper: (r: Raw) => Item
  ): Page<Item> {
    return {
      items: rawItems.map(mapper),
      page: raw.page,
      perPage: raw.per_page,
      totalResults: raw.total_results,
      hasNextPage: Boolean(raw.next_page),
    };
  }
}

export function createMediaClient(config: MediaClientConfig): MediaClient {
  return new MediaClient(config);
}
