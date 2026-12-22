# AGENTS.md

Instructions for AI coding agents working on `LukeSchlangen/luke.mn`.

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

## GitHub Profile Sync (`LukeSchlangen/LukeSchlangen`)

`https://www.luke.mn` (`LukeSchlangen/luke.mn`) is the **canonical source of truth** for Luke Schlangen's public bio and profile. His GitHub profile at `https://github.com/LukeSchlangen` renders `README.md` from the public repository **`LukeSchlangen/LukeSchlangen`**.

Whenever you make a change that affects the trigger files below, keep `LukeSchlangen/LukeSchlangen/README.md` in sync.

### Trigger Files (sync `LukeSchlangen/LukeSchlangen/README.md` when changed)

- `src/components/Bio.ts` — bio copy, inline links, tense/verbosity variants
- `src/pages/HomePage.ts` — title, description, homepage layout or copy
- `src/components/SocialIconBar.ts` — social profile links
- `src/components/ProfileImage.ts` and `public/headshots/` — default `standard` headshot
- `src/components/Navbar.ts` and `src/utils/path-builder.ts` — vibe, page, color, tense, or verbosity URL routes
- `src/components/Footer.ts` — disclaimer text
- `src/utils/short-links.ts` — short links listed in the profile README
- `src/pages/FaqPage.ts` — only if FAQ URLs or headline summary change

### Non-Triggers (do NOT touch `LukeSchlangen/LukeSchlangen`)

- `/trending` snapshots (`src/data/trending/`)
- `/quiz` content (`src/data/quiz/`, `src/pages/quiz/`)
- `/qr` or `/deploy` internals that don't change top-level navigation routes
- Security/dependency bumps and lockfile updates
- Internal refactors that do not change visible profile copy, links, or headshots

### Mapping Rules for `LukeSchlangen/LukeSchlangen/README.md`

- **Top jump bar:** Mirror `src/components/Navbar.ts` deep links (`💼`, `😃`, `🎉` · `🏠`, `❓`, `🚀` · `☀️`, `🌙`) pointing to `https://www.luke.mn/...`.
- **Headshot:** Reference `HEADSHOTS.standard.src` hosted on `https://www.luke.mn/headshots/...` (currently `https://www.luke.mn/headshots/luke-schlangen-headshot-grey-sweater-no-background.png`). It is a transparent PNG that works in both GitHub light and dark mode. **Do NOT use the `12000x1000` `*-banner.jpg` files.**
- **Social badges:** Mirror `src/components/SocialIconBar.ts` plus a `luke.mn` badge.
- **Tense & verbosity bar:** Mirror `1st Person | 3rd Person · Short | Medium | Long` deep links to `https://www.luke.mn/...`.
- **Main body:** Mirror the default **1st-person, medium** bio from `src/components/Bio.ts` verbatim with all inline links.
- **Collapsible `<details>` sections:**
  - **Long bio** — 1st-person, long bio from `src/components/Bio.ts`
  - **Short bio (3rd person)** — 3rd-person, short bio from `src/components/Bio.ts`
  - **Quick links & pages on luke.mn** — `/faq`, `/deploy`, `/links`, `/qr`, `/trending`, plus all entries from `src/utils/short-links.ts`
  - Always leave a **blank line after `</summary>`** so GitHub parses Markdown inside `<details>`.
- **Footer:** Mirror the disclaimer from `src/components/Footer.ts`.

### PR & Access Workflow

- **Open a matching PR:** Open a corresponding pull request on `LukeSchlangen/LukeSchlangen` referencing the `luke.mn` PR (do **not** push directly to `main` ahead of the `luke.mn` PR) so both merge together without premature drift.
- **Missing repository or access:** If `LukeSchlangen/LukeSchlangen` is not mounted locally, check access via `gh`. If the environment lacks write access to `LukeSchlangen/LukeSchlangen`, **never silently skip the sync** — explicitly tell the user, include the proposed `README.md` diff/content, and ask them to attach `LukeSchlangen/LukeSchlangen` to the project.
- **GitHub sidebar bio:** If Luke's role, employer, or core tagline changes materially, remind the user to also update the 160-character GitHub profile sidebar bio at `https://github.com/settings/profile` (and confirm the website URL is `https://www.luke.mn`).
