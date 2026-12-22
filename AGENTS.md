# AGENTS.md

Instructions for AI coding agents working on `LukeSchlangen/luke.mn` ([`https://www.luke.mn`](https://www.luke.mn)).

This repository is the **single source of truth** for Luke Schlangen's public bio, role, links, headshots, and core profile information.

## Overview & Commands

`luke.mn` is Luke Schlangen's personal portfolio website built with [Effect UI](https://ui.effect.website/) (`effect@4.2`), [Vite](https://vite.dev/), and [Tailwind CSS v4](https://tailwindcss.com/), with SSR and client hydration. Production deploys to Vercel automatically from `main` (see `vercel.json` and `scripts/build-vercel.mjs`).

Common commands (from `package.json`):

```bash
pnpm dev           # Start Vite dev server with HMR and Effect UI DevTools
pnpm build         # Build client assets and Effect UI SSR server bundle
pnpm build:vercel  # Build Vercel Build Output API v3 bundle (.vercel/output)
pnpm start         # Run production SSR server (server.mjs)
pnpm typecheck     # Type-check with tsc --noEmit
pnpm lint          # Lint with eslint .
pnpm test          # Run Vitest unit, Story, Play, and SSR tests
```

## Connected Repository Contract (`LukeSchlangen/luke.mn` ↔ `LukeSchlangen/LukeSchlangen`)

This repo is paired with the public GitHub profile repository [`LukeSchlangen/LukeSchlangen`](https://github.com/LukeSchlangen/LukeSchlangen) (which renders at [`https://github.com/LukeSchlangen`](https://github.com/LukeSchlangen)). Read its companion instructions at [`LukeSchlangen/LukeSchlangen/AGENTS.md`](https://github.com/LukeSchlangen/LukeSchlangen/blob/main/AGENTS.md).

**Golden rule:** Whenever bio copy or other important informational content changes in `LukeSchlangen/luke.mn`, **you MUST also update `LukeSchlangen/LukeSchlangen`** in the same workflow so both pages stay in sync.

### Locating the Companion Repository

1. Check the sibling workspace path `../LukeSchlangen` first (if both repos are mounted together locally).
2. If it is not mounted locally, inspect and edit it via the `gh` CLI (for example, `gh api repos/LukeSchlangen/LukeSchlangen/contents/README.md`).

## Canonical Sync Map

When any trigger file in `LukeSchlangen/luke.mn` changes, update the corresponding target in `LukeSchlangen/LukeSchlangen`:

| Source file in `LukeSchlangen/luke.mn` | Canonical information | Target in `LukeSchlangen/LukeSchlangen` |
| --- | --- | --- |
| `src/components/Bio.ts` | Role, employer, focus (`builders`), core tools (`Google AI Studio`, `Firebase`, `Cloud Run`), philosophy (`learning follows excitement`), flagship content (*The Agent Factory*, hands-on labs, conference talks), background, Code Championship | `README.md` intro bio & "Pick Your Path" links; plus `assets/banner-light.svg` & `assets/banner-dark.svg` if the tagline (`learning follows excitement`) changes |
| `src/pages/HomePage.ts` | Display name, title (`Lead AI Builder Advocate`), description | `assets/banner-light.svg`, `assets/banner-dark.svg` subtitle, and `README.md` hero copy / `alt` text |
| `src/components/ProfileImage.ts` & `public/headshots/` | Default transparent PNG headshot (`HEADSHOTS.standard.src`, currently `/headshots/luke-schlangen-headshot-grey-sweater-no-background.png`) | `README.md` headshot `src` URL (`https://www.luke.mn/headshots/...`). **Never** duplicate large PNG/JPG binaries into `LukeSchlangen`, and **never** use the `12000x1000` `*-banner.jpg` files |
| `src/components/SocialIconBar.ts` | Canonical external social URLs (`YouTube`, `LinkedIn`) | `README.md` primary link badges |
| `src/components/Footer.ts` | Ownership disclaimer | `README.md` footer disclaimer |
| `src/routes.ts` & `src/utils/path-builder.ts` | Top-level public routes (`/faq`, `/deploy`, `/qr`, `/quiz`, `/trending`, `/links`) and URL-driven theme segments (`/fun`, `/professional`, `/dark`, `/third-person`, `/short`, `/long`) | `README.md` "Explore the Full Site on `luke.mn`" links and interactive quiz Easter egg (update only if a linked route or segment is renamed or removed) |
| `src/pages/FaqPage.ts` | FAQ section anchor IDs linked from the profile README (`#learning-to-code`, `#software-career`, `#communication-preferences`) | `README.md` "Pick Your Path" FAQ anchor links (update only if an anchor ID changes or is removed) |
| `src/utils/short-links.ts` | Short links explicitly linked from the profile README (currently `luke.mn/strudel`) | `README.md` project table link (update only if a linked short link changes or is removed) |

## Content Boundaries (Anti-Duplication & Non-Triggers)

`LukeSchlangen/LukeSchlangen` is a **GitHub-native experience that always refers back to `luke.mn`**, not a flat mirror of this website.

### Do NOT Duplicate Into `LukeSchlangen/LukeSchlangen`

- Fake `luke.mn` navbar emoji chrome (`💼 😃 🎉 · 🏠 ❓ 🚀 · ☀️ 🌙`)
- Static `1st Person | 3rd Person · Short | Medium | Long` switcher bars
- Multiple redundant bio copies (medium + long + 3rd-person short)
- Raw `short-links.ts` redirect dumps
- Full FAQ prose (link to `luke.mn/faq` section anchors instead)

### Non-Triggers (Do NOT Touch `LukeSchlangen/LukeSchlangen`)

- `/trending` snapshots (`src/data/trending/`)
- `/quiz` question presets and UI internals (`src/data/quiz/`, `src/pages/quiz/`)
- `/qr` or `/deploy` internals that do not change top-level routes
- Dependency, lockfile, or security bumps
- Internal refactors with no visible profile-facing change

## Cross-Repo Delivery & Verification Checklist

1. Read `../LukeSchlangen/AGENTS.md` (or fetch via `gh`) before editing `LukeSchlangen/LukeSchlangen`.
2. Keep changes paired: open linked companion PRs across both repos so they merge together without drift, **or** commit and push both repos in the same task when direct pushes to `main` are explicitly requested.
3. **Never silently skip the companion update.** If `LukeSchlangen/LukeSchlangen` is neither mounted locally nor writable via `gh`, explicitly warn the user, include the exact proposed patch for `LukeSchlangen/LukeSchlangen`, and ask them to attach or update that repository.
4. **GitHub sidebar bio:** Whenever Luke's role, employer, or core tagline changes materially, remind the user to update the 160-character GitHub profile sidebar bio at `https://github.com/settings/profile` and confirm the Website field points to `https://www.luke.mn`.
