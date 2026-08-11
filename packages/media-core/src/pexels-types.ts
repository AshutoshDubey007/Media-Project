/**
 * Raw response shapes from the Pexels API, kept 1:1 with their docs
 * (https://www.pexels.com/api/documentation/). Nothing outside
 * pexels-client.ts and mappers.ts should ever import from this file --
 * that's how we keep a vendor swap (e.g. to Unsplash) contained.
 */

export interface RawPexelsPhoto {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  photographer_id: number;
  avg_color: string;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    portrait: string;
    landscape: string;
    tiny: string;
  };
  liked: boolean;
  alt: string;
}

export interface RawPexelsVideoFile {
  id: number;
  quality: string;
  file_type: string;
  width: number;
  height: number;
  link: string;
}

export interface RawPexelsVideoPicture {
  id: number;
  picture: string;
  nr: number;
}

export interface RawPexelsVideo {
  id: number;
  width: number;
  height: number;
  url: string;
  image: string;
  duration: number;
  user: {
    id: number;
    name: string;
    url: string;
  };
  video_files: RawPexelsVideoFile[];
  video_pictures: RawPexelsVideoPicture[];
}

export interface RawPexelsSearchResponse<T> {
  page: number;
  per_page: number;
  total_results: number;
  photos?: T[];
  videos?: T[];
  next_page?: string;
  prev_page?: string;
}
