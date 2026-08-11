# media-ui-native — scoped out (not implemented)

**Deliberate cut, not an oversight.** Under the suggested 8–12hr window, the
React Native packages were cut so the web path (`media-core` → `media-react`
→ `media-ui-react` → `apps/web`) could be finished correctly, tested, and
deployed, rather than having five half-working packages.

## Why this one specifically

Both React Native packages are the least architecturally risky to defer:
they share the exact same contract as their web counterparts
(`media-react`'s hooks / `media-ui-react`'s prop-getter pattern), so the
design decisions that actually get evaluated — event emitter shape, cache
strategy, headless prop-getters vs. baked-in styles, dependency direction —
are already proven out on the web side. Porting is mechanical from here:

- `media-native` would mirror `media-react`'s `context.tsx` /
  `useSearch.ts` / `useCuratedFeed.ts` files almost verbatim (RN has no
  DOM-specific differences at the data layer — it's the same async/await +
  React state).
- `media-ui-native` would replace `useGrid`'s IntersectionObserver with
  `FlatList`'s `onEndReached`, `useLightbox`'s keyboard handling with a RN
  `Modal` + gesture handling, and `useReelSwiper`'s scroll-snap CSS with
  `FlatList`'s `pagingEnabled` + `viewabilityConfig` — same headless
  *shape*, different platform primitives underneath.

## What's here instead

Just a placeholder `package.json` so the workspace structure is complete
and this package's intended public API surface is discoverable. No `src/`
implementation.
