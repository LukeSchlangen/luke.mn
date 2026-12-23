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
pnpm test          # Run Vitest unit, Story, Play, and SSR tests (includes sibling drift check)
pnpm profile:sync  # Regenerate ../LukeSchlangen/README.md from src/data/profile.ts
pnpm profile:check # Verify ../LukeSchlangen/README.md matches src/data/profile.ts
```

## Companion Repo (`LukeSchlangen/LukeSchlangen`)

This repo pairs with the minimal public GitHub profile repo [`LukeSchlangen/LukeSchlangen`](https://github.com/LukeSchlangen/LukeSchlangen), whose `README.md` is generated directly from `src/data/profile.ts` (it is **not** a full mirror of this site).

- **Do NOT fetch, clone, or run `gh api` calls to `LukeSchlangen/LukeSchlangen` automatically.** Only touch it when it is mounted locally as a sibling (`../LukeSchlangen`) or explicitly attached to the chat.
- If `../LukeSchlangen` **is** mounted locally: after editing `src/data/profile.ts`, run `pnpm profile:sync` and `pnpm profile:check` (or `pnpm test`) so `../LukeSchlangen/README.md` stays byte-for-byte in sync, and pair delivery across both repos (linked companion PRs, or direct commits and pushes to `main` when explicitly requested).
- If `../LukeSchlangen` is **not** mounted locally: finish the `luke.mn` edit cleanly and leave a brief reminder at the end of your response to run `pnpm profile:sync` once both repos are mounted (or preview the generated output with `pnpm profile:sync -- --stdout`).

### Sync-Worthy Files

- `src/data/profile.ts` (rendered by `src/components/Bio.ts` and `src/components/SocialIconBar.ts`) → generates `LukeSchlangen/README.md` (verbatim first-person long bio + `luke.mn`, YouTube, and LinkedIn badges).
- `scripts/sync-github-profile.mjs` → zero-dependency generator and drift checker for `LukeSchlangen/README.md`.

### Non-Triggers (Ignore Companion Repo Completely)

- `src/pages/HomePage.ts`
- `src/components/ProfileImage.ts` and `public/headshots/`
- `src/components/Footer.ts`
- `src/routes.ts` and `src/utils/path-builder.ts`
- `src/pages/FaqPage.ts`
- `src/utils/short-links.ts`
- `/trending` snapshots (`src/data/trending/`)
- `/quiz` internals (`src/data/quiz/`, `src/pages/quiz/`)
- `/qr` or `/deploy` internals
- Dependency bumps, lockfiles, and internal refactors
- Keep `LukeSchlangen/README.md` minimal: never duplicate hero banners, headshots, navbar chrome, switcher bars, redundant bio variants, route directories, raw redirect dumps, or full FAQ prose into `LukeSchlangen/LukeSchlangen`.

## Profile Reminder

Only if Luke's **role, employer, or core tagline** changes materially, remind him to check his 160-character GitHub profile sidebar bio at `https://github.com/settings/profile` and confirm the Website field points to `https://www.luke.mn`.
