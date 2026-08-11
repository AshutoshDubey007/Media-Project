---
name: using-media-ui-react-components
description: >
  Use this skill whenever writing or modifying JSX that renders Grid,
  Lightbox, or ReelSwiper from the `media-ui-react` package in this repo.
  Covers the headless prop-getter pattern, the styling contract, and
  accessibility expectations. Do NOT use this skill for fetching or
  searching data -- see the "wiring-media-react-data" skill for that.
---

# Using media-ui-react components

## The one rule that matters most

These components ship ZERO CSS and ZERO opinions about what your data looks
like beyond generic shape (`{ id, ... }`). If a component isn't rendering
the way you expect, the fix is almost always in YOUR `renderItem`/`as`
callback or YOUR stylesheet — not in this package. Never go looking to add
inline styles or classNames inside `media-ui-react`'s own source to fix an
app-level appearance issue.

## Grid: you own the CSS layout, not just the items

`Grid` handles infinite-scroll behavior (via an internal
IntersectionObserver + sentinel element) and nothing else. You must supply:

- `getKey` — how to get a stable key from your item type
- `renderItem` — what one item looks like
- `as` — (optional but recommended) how the container itself is wrapped,
  so you can apply your own CSS Grid/Flexbox classes

```tsx
<Grid
  items={items}
  getKey={(item) => item.id}
  hasNextPage={hasNextPage}
  isLoading={isLoading}
  onLoadMore={loadMore}
  as={({ role, children }) => <div role={role} className="my-grid-css">{children}</div>}
  renderItem={(item) => <img src={item.thumbnail} alt={item.alt} />}
/>
```

**Common mistake to avoid:** don't try to pass a `className` prop directly
to `<Grid>` expecting it to style the grid layout — there is no such prop.
Styling goes through the `as` callback or your own wrapper `<div>` around
`<Grid>` in your CSS.

## Lightbox: renderItem decides photo vs video, not the component

`Lightbox` doesn't know what an "item" is beyond an array + index. It is
your `renderItem` callback's job to check `item.kind` and render an `<img>`
or something else accordingly. Never modify `Lightbox`'s source to special-
case media types — branch inside your own `renderItem`.

Keyboard behavior (Escape to close, arrow keys to navigate) and focus
management are already built in via `useLightbox` — do not add your own
`onKeyDown` handlers for these on top of it; that will double-fire.

## ReelSwiper: use isActive, don't reimplement visibility detection

`renderItem` receives `(item, index, isActive)`. Use `isActive` to decide
whether a video should autoplay/be unmuted — do not add your own
IntersectionObserver or scroll listener to detect this; ReelSwiper already
does it and passes the answer to you.

```tsx
renderItem={(item, index, isActive) => (
  <video src={item.files[0].link} autoPlay={isActive} muted loop />
)}
```

## Accessibility expectations

- `Grid` items get `role="listitem"` and the container `role="list"`
  automatically via prop-getters — don't override these roles.
- `Lightbox`'s overlay gets `role="dialog"` and `aria-modal` automatically.
  Always give your close/next/prev buttons an accessible label (the default
  unstyled buttons already do; if you use `renderControls` to customize
  them, keep the `aria-label`s).
- Always pass a real `alt` text to images in `renderItem` — for photos, use
  `item.alt`; for videos, describe the poster/thumbnail meaningfully (e.g.
  `` `Video by ${item.photographer.name}` ``), never leave it empty or omit it.
