import { useState } from "react";
import { useSearch, useCuratedFeed, useMediaClient } from "media-react";
import type { MediaItem, MediaKind } from "media-react";
import { Grid, Lightbox, ReelSwiper } from "media-ui-react";

export function App() {
  const [kind, setKind] = useState<MediaKind>("photo");
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const search = useSearch({ kind });
  const curated = useCuratedFeed({ kind });
  const client = useMediaClient();

  // Search results take over once the user has typed something;
  // otherwise show the default curated/popular feed.
  const isSearching = search.query.trim().length > 0;
  const items: MediaItem[] = isSearching ? search.items : curated.items;
  const isLoading = isSearching ? search.isLoading : curated.isLoading;
  const hasNextPage = isSearching ? search.hasNextPage : curated.hasNextPage;
  const loadMore = isSearching ? search.loadMore : curated.loadMore;
  const error = isSearching ? search.error : curated.error;

  function openViewer(index: number) {
    const item = items[index];
    if (item) client.trackView(item, isSearching ? "search-grid" : "curated-grid");
    setViewerIndex(index);
  }

  function closeViewer() {
    setViewerIndex(null);
  }

  function handleDownload(item: MediaItem) {
    client.trackDownload(item);
    const url = item.kind === "photo" ? item.src.original : item.files[0]?.link;
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Media SDK Demo</h1>
        <div className="tabs">
          <button
            className={kind === "photo" ? "tab tab-active" : "tab"}
            onClick={() => {
              setKind("photo");
              closeViewer();
            }}
          >
            Photos
          </button>
          <button
            className={kind === "video" ? "tab tab-active" : "tab"}
            onClick={() => {
              setKind("video");
              closeViewer();
            }}
          >
            Videos
          </button>
        </div>
        <input
          className="search-input"
          type="search"
          placeholder={`Search ${kind}s on Pexels...`}
          value={search.query}
          onChange={(e) => search.setQuery(e.target.value)}
          aria-label="Search"
        />
      </header>

      <main>
        {error && <p className="error">{error.message}</p>}

        <Grid
          items={items}
          getKey={(item) => item.id}
          hasNextPage={hasNextPage}
          isLoading={isLoading}
          onLoadMore={loadMore}
          renderLoading={() => <span>Loading more...</span>}
          as={({ role, children }) => (
            <div role={role} className="grid">
              {children}
            </div>
          )}
          renderItem={(item, index) => (
            <button className="grid-item" onClick={() => openViewer(index)} aria-label={`Open item ${index + 1}`}>
              <img
                src={item.kind === "photo" ? item.src.thumbnail : item.thumbnail}
                alt={item.kind === "photo" ? item.alt : `Video by ${item.photographer.name}`}
                loading="lazy"
              />
            </button>
          )}
        />

        {isLoading && items.length === 0 && <p>Loading...</p>}
        {!isLoading && items.length === 0 && !error && <p>No results.</p>}
      </main>

      {viewerIndex !== null && kind === "photo" && (
        <Lightbox
          items={items}
          currentIndex={viewerIndex}
          onIndexChange={setViewerIndex}
          isOpen={true}
          onClose={closeViewer}
          renderControls={({ close, next, prev, hasNext, hasPrev }) => (
            <div className="lightbox-controls">
              <button onClick={close} aria-label="Close">
                ✕
              </button>
              <button onClick={prev} disabled={!hasPrev} aria-label="Previous">
                ‹
              </button>
              <button onClick={next} disabled={!hasNext} aria-label="Next">
                ›
              </button>
            </div>
          )}
          renderItem={(item) =>
            item.kind === "photo" ? (
              <div className="lightbox-content">
                <img src={item.src.large} alt={item.alt} />
                <div className="lightbox-meta">
                  <span>Photo by {item.photographer.name}</span>
                  <button onClick={() => handleDownload(item)}>Download</button>
                </div>
              </div>
            ) : null
          }
        />
      )}

      {viewerIndex !== null && kind === "video" && (
        <div className="reels-overlay">
          <button className="reels-close" onClick={closeViewer} aria-label="Close">
            ✕
          </button>
          <ReelSwiper
            items={items.filter((item): item is Extract<MediaItem, { kind: "video" }> => item.kind === "video")}
            getKey={(item) => item.id}
            onActiveIndexChange={(index) => {
              const item = items[index];
              if (item) client.trackView(item, "reels");
            }}
            renderItem={(item, index, isActive) => {
              const file = item.files.find((f) => f.quality === "sd") ?? item.files[0];
              return (
                <div className="reel-item">
                  {file && (
                    <video
                      src={file.link}
                      poster={item.thumbnail}
                      autoPlay={isActive}
                      muted
                      loop
                      playsInline
                      controls
                    />
                  )}
                  <div className="reel-meta">
                    <span>By {item.photographer.name}</span>
                    <button onClick={() => handleDownload(item)}>Download</button>
                  </div>
                </div>
              );
            }}
          />
        </div>
      )}
    </div>
  );
}
