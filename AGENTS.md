# AGENTS.md

Instructions for AI coding agents working on `LukeSchlangen/luke.mn` ([`https://www.luke.mn`](https://www.luke.mn)).

This repository is the **single source of truth** for Luke Schlangen's public bio, role, links, headshots, and core profile information.

## Overview & Commands

`luke.mn` is Luke Schlangen's personal portfolio website built with [Effect UI](https://ui.effect.website/) (`effect@4.2`), [Vite](https://vite.dev/), and [Tailwind CSS v4](https://tailwindcss.com/), with SSR and client hydration. Production deploys to Vercel automatically from `main` (see `vercel.json` and `scripts/build-vercel.mjs`).

```bash
pnpm dev           # Start Vite dev server with HMR and Effect UI DevTools
pnpm build         # Build client assets and Effect UI SSR server bundle
pnpm build:vercel  # Build Vercel Build Output API v3 bundle (.vercel/output)
pnpm start         # Run production SSR server (server.mjs)
pnpm typecheck     # Type-check with tsc --noEmit
pnpm lint          # Lint with eslint .
pnpm test          # Run Vitest unit, Story, Play, and SSR tests
```

## Companion Repo (`LukeSchlangen/LukeSchlangen`)

This repo pairs with the GitHub profile repo [`LukeSchlangen/LukeSchlangen`](https://github.com/LukeSchlangen/LukeSchlangen) (which links back to `luke.mn` and is **not** a full mirror).

- **Do NOT fetch, clone, or run `gh api` calls to `LukeSchlangen/LukeSchlangen` automatically.** Only edit it if it is already mounted in the current workspace (`../LukeSchlangen`) or explicitly attached to the chat.
- If you modify a sync-worthy file below and `LukeSchlangen/LukeSchlangen` is **not** attached, complete the `luke.mn` edit cleanly and simply add a brief reminder at the end of your response noting which section of `LukeSchlangen/README.md` may need updating.

### Sync-Worthy Files (Only Relevant When Changing Public Profile Copy)

- `src/components/Bio.ts` → `README.md` intro bio & "Pick Your Path" links (and `assets/banner-*.svg` if the tagline changes)
- `src/pages/HomePage.ts` → `assets/banner-*.svg` subtitle & `README.md` hero copy
- `src/components/ProfileImage.ts` & `public/headshots/` → `README.md` headshot URL (never copy large binaries or `*-banner.jpg` files)
- `src/components/SocialIconBar.ts` → `README.md` primary link badges (`YouTube`, `LinkedIn`)
- `src/components/Footer.ts` → `README.md` ownership disclaimer
- `src/routes.ts` & `src/utils/path-builder.ts` → `README.md` links (only if a linked top-level route or theme segment is renamed/removed)
- `src/pages/FaqPage.ts` → `README.md` FAQ anchor links (`#learning-to-code`, `#software-career`, `#communication-preferences`) (only if an anchor ID changes/is removed)
- `src/utils/short-links.ts` → `README.md` project links (only if a linked short link like `luke.mn/strudel` changes/is removed)

### Non-Triggers (Ignore Companion Repo Completely)

- FAQ wording edits that don't rename anchor IDs
- `/trending` snapshots (`src/data/trending/`)
- `/quiz` internals (`src/data/quiz/`, `src/pages/quiz/`)
- `/qr` or `/deploy` internals
- Dependency bumps, lockfiles, and internal refactors
- Never duplicate navbar chrome, switcher bars, redundant bio variants, raw redirect dumps, or full FAQ prose into `LukeSchlangen/LukeSchlangen`.

## Profile Reminder

Only if Luke's **role, employer, or core tagline** changes materially, remind him to check his 160-character GitHub profile sidebar bio at `https://github.com/settings/profile`.
