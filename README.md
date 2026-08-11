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

`.env` is git-ignored — your key never gets committed.

## Running it locally

The app depends on the built output of the three packages, so build those
first, then start the dev server:

```bash
npm run build --workspace=media-core
npm run build --workspace=media-react
npm run build --workspace=media-ui-react
npm run dev --workspace=web
```

Open the URL Vite prints (usually `http://localhost:5173`).

> If you later edit a package's source, re-run its `build` command (or set
> up a `dev`/`watch` script) for the app to pick up the change — the app
> imports the built `dist/` output, not the raw `src/`.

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

The static site lands in `apps/web/dist/` — deployable anywhere that serves
static files.

## Deploying

**Vercel / Netlify (recommended, zero config beyond env var):**

1. Push this repo to GitHub.
2. Import it in Vercel or Netlify.
3. Set the build command to:
   ```
   npm install && npm run build --workspace=media-core && npm run build --workspace=media-react && npm run build --workspace=media-ui-react && npm run build --workspace=web
   ```
4. Set the output/publish directory to `apps/web/dist`.
5. Add an environment variable `VITE_PEXELS_API_KEY` with your key in the
   project's dashboard (not in git).
6. Deploy.

## Scoping decisions made under time pressure

- **React Native packages (`media-native`, `media-ui-native`) were cut.**
  See `NOTES.md` in each of those folders for the reasoning and how they'd
  be built from what already exists.
- **Video support in the Lightbox was skipped** — video results open in the
  `ReelSwiper` view instead, which was judged a better fit for video than
  retrofitting `<video>` into the photo-focused Lightbox under time
  constraints.
- Visual polish was intentionally kept minimal, per the brief — the CSS in
  `apps/web/src/index.css` exists only to make the app usable, not to look
  finished.

## AI-assisted vs hand-written

_(Fill this in with your own notes once you've built on top of this: which
parts you had an AI coding tool generate vs. wrote by hand, and links to the
chat transcripts used while building — required for submission.)_
