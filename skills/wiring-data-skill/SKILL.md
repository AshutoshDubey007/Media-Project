---
name: wiring-media-react-data
description: >
  Use this skill whenever writing code that fetches, searches, or subscribes
  to media (photos/videos) using the `media-react` package in this repo.
  Covers provider setup, hooks, auth, and events. Do NOT use this skill for
  anything about rendering/styling the Grid, Lightbox, or ReelSwiper -- see
  the "using-media-ui-react-components" skill for that.
---

# Wiring data with media-react

## The one rule that matters most

`media-react` NEVER ships UI. It only ever returns data + functions + booleans
(`items`, `isLoading`, `error`, `setQuery`, `loadMore`, ...). If you catch
yourself writing JSX inside a file that imports from `media-react`, stop --
that JSX belongs in the app layer, using components from `media-ui-react`.

## Setup: always wrap in MediaProvider first

Every hook in this package throws if it's not inside a `<MediaProvider>`.
Before writing ANY component that uses a `media-react` hook, confirm a
`<MediaProvider>` exists somewhere above it in the tree -- usually once, near
the app root:

```tsx
import { MediaProvider } from "media-react";

<MediaProvider config={{ apiKey: import.meta.env.VITE_PEXELS_API_KEY }}>
  <App />
</MediaProvider>
```

Never hardcode an API key as a string literal. Always read it from an env
var (`import.meta.env.VITE_PEXELS_API_KEY` in Vite, `process.env...` in
Node-based setups).

## Fetching data: useSearch vs useCuratedFeed

- User is actively searching (there's a query string) → `useSearch({ kind })`
- Nothing has been searched yet, show a default feed → `useCuratedFeed({ kind })`

Both return the same shape: `{ items, isLoading, error, hasNextPage, loadMore }`.
`useSearch` additionally returns `{ query, setQuery }`.

**Common mistake to avoid:** don't call both hooks and manually merge their
`items` arrays into one list yourself with custom logic — instead pick ONE
based on whether `query.trim().length > 0`, exactly like this:

```tsx
const search = useSearch({ kind: "photo" });
const curated = useCuratedFeed({ kind: "photo" });
const isSearching = search.query.trim().length > 0;
const items = isSearching ? search.items : curated.items;
```

`kind` is always `"photo"` or `"video"` — never invent other kind strings.

## Pagination: always via loadMore, never manual page state

Do not create your own `useState` for a page number and call `useSearch`
again with a different page. Pagination is handled internally — just call
the returned `loadMore()` function (typically wired to `Grid`'s
`onLoadMore` prop from `media-ui-react`). Check `hasNextPage` before
assuming more data exists.

## Events: subscribe with useMediaEvents, fire with the client directly

To listen for `view`/`download` events (e.g. for analytics), use:

```tsx
import { useMediaEvents } from "media-react";

useMediaEvents("view", (payload) => {
  analytics.track("media_viewed", { id: payload.item.id });
});
```

To manually fire an event (e.g. when the user clicks a "Download" button),
get the client via `useMediaClient()` and call `client.trackDownload(item)`
or `client.trackView(item)` directly. Don't try to construct or emit events
by hand — always go through the client's `trackView`/`trackDownload` methods.

## Error handling

Every hook returns `error: Error | null`. Always render a fallback for it
in the UI layer (not silently swallow it). Don't wrap hook calls in
try/catch — the hooks catch internally and expose the error via state.
