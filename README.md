# Luke Schlangen's Portfolio Website

This is a personal portfolio website built with [Effect UI](https://ui.effect.website/) (`effect@4.2`), [Vite](https://vite.dev/), and [Tailwind CSS v4](https://tailwindcss.com/). It features a URL-driven interface that changes theme, vibe, tense, verbosity, and deployment configuration directly through the path.

## Features

- **Effect UI Architecture**: Elm-architecture components (`Model`, `Message`, `init`, `update`, `view`), typed `Command`s, `Subscription`s, `Mount`s, and `Query` caching powered by `effect/ui`.
- **Full-Stack SSR & Hydration**: Server-side rendered via `HtmlServerVite.plugin` + Effect `HttpRouter` (`src/entry.server.ts`) and hydrated in the browser with `HtmlHydrate.hydrate` (`src/entry.client.ts`).
- **Dynamic URL Theming & View Transitions**: Vibe (`standard`, `professional`, `fun`), color (`light`, `dark`), tense (`first-person`, `third-person`), and verbosity (`short`, `medium`, `long`) controlled by URL segments with native `$.viewTransition` headshot transitions.
- **Interactive Tools**: Deployment command generator (`/deploy`), client-side QR Code Generator (`/qr`), YouTube Shorts Interactive Quiz Creator & Player (`/quiz`), Trending Topics Vault (`/trending`), and short-link redirects (`/links`).
- **Automated Testing**: Unit, Effect UI `Story`, `HtmlPlay`, and SSR hydration (`ssr`) tests with Vitest.

## Getting Started

Install dependencies:

```bash
pnpm install
```

Start the development server (with Effect UI DevTools & HMR):

```bash
pnpm dev
```

Build and run the production SSR server:

```bash
pnpm build
pnpm start
```

Run checks and tests:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm profile:check
pnpm profile:sync
```

## Project Structure

- `src/components`: Root `App` component and shared UI components (`Navbar`, `Bio`, `ProfileImage`, `Confetti`, `CopyLinkIcon`, `SocialIconBar`, etc.).
- `src/pages`: Page components (`HomePage`, `FaqPage`, `DeployPage`, `LinksPage`, `QrPage`, `TrendingPage`, `NotFoundPage`, and modular `quiz/`).
- `src/data`: Canonical bio & social profile data (`profile.ts`, also used to generate `LukeSchlangen/README.md`), trending snapshots (`import.meta.glob` loader), and quiz presets/parsers/themes.
- `src/types` & `src/utils`: Effect 4 `Schema` domain definitions, path parser/builder, metadata, and clipboard commands.
- `src/routes.ts`: Typed `Route.union` and route resolver.
- `src/entry.client.ts` & `src/entry.server.ts`: Browser hydration and Effect HTTP SSR server (including `/robots.txt`, `/sitemap.xml`, and short-link redirects).
- `server.mjs`: Lightweight production Node HTTP server for static assets and SSR handler.
- `tests/`: Unit, Story, Play, and SSR hydration test suites.
