# Media SDK

A headless media SDK ecosystem backed by the [Pexels API](https://www.pexels.com/api/):
a framework-agnostic core, a React wrapper, a headless React component
library, and one app that wires them together.

## Architecture

```
apps/web  ──imports──>  media-react  ──imports──>  media-core
apps/web  ──imports──>  media-ui-react

media-react and media-ui-react never import each other.
media-ui-react never imports media-core.
media-core never imports anything above it.
```

| Package | What it is | Imports from |
|---|---|---|
| `packages/media-core` | Pure TypeScript SDK: Pexels client, types, caching, events. No React, no DOM. | nothing in this repo |
| `packages/media-react` | React provider + hooks (`useSearch`, `useCuratedFeed`, `useMediaEvents`). No business logic of its own. | `media-core` |
| `packages/media-ui-react` | Headless UI: `Grid`, `Lightbox`, `ReelSwiper`. Prop-getters, zero shipped styles. | nothing in this repo |
| `apps/web` | The actual app — search bar → Grid → Lightbox / Reels. The only place both `media-react` and `media-ui-react` are imported together. | `media-react`, `media-ui-react` |
| `packages/media-native`, `packages/media-ui-native` | Scoped out — see `NOTES.md` in each folder for why and how they'd be built. | — |
| `skills/` | Two `SKILL.md` docs teaching an AI coding agent how to correctly use `media-react` + `media-ui-react`. | — |

## Setup

Requires Node.js 18+.

```bash
npm install
```

This installs dependencies for every package at once via npm workspaces.

### Add your Pexels API key

1. Get a free key at [pexels.com/api](https://www.pexels.com/api/).
2. Copy the example env file:
   ```bash
   cp apps/web/.env.example apps/web/.env
   ```
3. Open `apps/web/.env` and paste your key in place of `your_pexels_api_key_here`.



## Running it locally

The app depends on the built output of the three packages, so build those
first, then start the dev server:

```bash
npm run build --workspace=media-core
npm run build --workspace=media-react
npm run build --workspace=media-ui-react
npm run dev --workspace=web
```

## Running tests

Each package has its own test suite (Vitest):

```bash
npm run test --workspace=media-core
npm run test --workspace=media-react
npm run test --workspace=media-ui-react
```

## Building for production

```bash
npm run build --workspace=media-core
npm run build --workspace=media-react
npm run build --workspace=media-ui-react
npm run build --workspace=web
```



