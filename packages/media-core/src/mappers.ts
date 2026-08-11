import type { PhotoItem, VideoItem } from "./types.js";
import type { RawPexelsPhoto, RawPexelsVideo } from "./pexels-types.js";

export function mapPhoto(raw: RawPexelsPhoto): PhotoItem {
  return {
    kind: "photo",
    id: String(raw.id),
    width: raw.width,
    height: raw.height,
    alt: raw.alt || `Photo by ${raw.photographer}`,
    avgColor: raw.avg_color,
    photographer: {
      name: raw.photographer,
      url: raw.photographer_url,
    },
    src: {
      original: raw.src.original,
      thumbnail: raw.src.medium,
      large: raw.src.large2x,
    },
    sourceUrl: raw.url,
  };
}

export function mapVideo(raw: RawPexelsVideo): VideoItem {
  return {
    kind: "video",
    id: String(raw.id),
    width: raw.width,
    height: raw.height,
    durationSeconds: raw.duration,
    thumbnail: raw.image,
    files: raw.video_files.map((f) => ({
      quality: f.quality,
      width: f.width,
      height: f.height,
      fileType: f.file_type,
      link: f.link,
    })),
    photographer: {
      name: raw.user.name,
      url: raw.user.url,
    },
    sourceUrl: raw.url,
  };
}
