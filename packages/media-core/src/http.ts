import { MediaError } from "./types.js";

/**
 * Minimal shape of `fetch` that we depend on. We declare our own type
 * instead of relying on the DOM lib (which this package's tsconfig
 * excludes on purpose -- see tsconfig.json). Any environment's fetch
 * (browser, RN, Node 18+, node-fetch polyfill) satisfies this shape.
 */
export interface FetchLike {
  (input: string, init?: {
    method?: string;
    headers?: Record<string, string>;
    signal?: unknown;
  }): Promise<{
    ok: boolean;
    status: number;
    json(): Promise<unknown>;
  }>;
}

export interface HttpClientOptions {
  baseUrl: string;
  getHeaders: () => Record<string, string>;
  fetchImpl: FetchLike;
}

export class HttpClient {
  constructor(private opts: HttpClientOptions) {}

  async get<T>(path: string, query?: Record<string, string | number | undefined>): Promise<T> {
    const url = new URLBuilder(this.opts.baseUrl, path, query).toString();

    let response;
    try {
      response = await this.opts.fetchImpl(url, {
        method: "GET",
        headers: this.opts.getHeaders(),
      });
    } catch (cause) {
      throw new MediaError("NETWORK_ERROR", "Request failed to reach the server.", { cause });
    }

    if (response.status === 401 || response.status === 403) {
      throw new MediaError("UNAUTHORIZED", "API key is missing or invalid.", { status: response.status });
    }
    if (response.status === 404) {
      throw new MediaError("NOT_FOUND", `Resource not found: ${path}`, { status: response.status });
    }
    if (response.status === 429) {
      throw new MediaError("RATE_LIMITED", "Rate limit exceeded, slow down requests.", { status: response.status });
    }
    if (!response.ok) {
      throw new MediaError("UNKNOWN", `Request failed with status ${response.status}.`, { status: response.status });
    }

    try {
      return (await response.json()) as T;
    } catch (cause) {
      throw new MediaError("INVALID_RESPONSE", "Response was not valid JSON.", { cause });
    }
  }
}

/**
 * Tiny query-string builder so we don't depend on DOM's URL/URLSearchParams
 * (again, not guaranteed to exist in every target environment's types here).
 */
class URLBuilder {
  constructor(
    private base: string,
    private path: string,
    private query?: Record<string, string | number | undefined>
  ) {}

  toString(): string {
    const parts: string[] = [];
    for (const [key, value] of Object.entries(this.query ?? {})) {
      if (value === undefined) continue;
      parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
    }
    const qs = parts.length ? `?${parts.join("&")}` : "";
    return `${this.base}${this.path}${qs}`;
  }
}
