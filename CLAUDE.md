# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Critical: read the bundled Next.js docs first

This is Next.js `16.2.10` with breaking changes from the public release. **Before writing any framework code** (Route Handlers, `layout`/`page` conventions, config, data fetching, `next/*` imports), read the relevant guide under `node_modules/next/dist/docs/` — `01-app/`, `03-architecture/`, and `index.md`. Do not rely on training-data assumptions about Next.js APIs; verify against those local docs.

## Commands

```bash
npm run dev     # start dev server at http://localhost:3000
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint (flat config: eslint-config-next core-web-vitals + typescript)
```

There is **no test framework configured** — do not invent test commands. If a task calls for tests, confirm the framework choice first. Verify changes by running the app (`npm run dev`) and exercising the affected flow.

## Architecture

This is a **Next.js 16 App Router** project with **React 19** and **Tailwind CSS v4**.

### Key conventions in this version

- **`params` and `searchParams` are Promises** — always `await` them in page/layout components.
- **Route Handlers** live at `app/*/route.ts`, export named HTTP methods (`GET`, `POST`, etc.), and use the Web `Request`/`Response` APIs directly.
- **Server Components are the default** — add `'use client'` only at the boundary where interactivity or browser APIs are needed (`state`, event handlers, `localStorage`, etc.). Prefer keeping the directive as deep in the tree as possible.
- **Server Functions** use `'use server'` at the top of a file or inline inside a function body.

### Styling

Tailwind CSS v4 — configured via `@import "tailwindcss"` in `globals.css` with custom properties defined under `@theme inline`. There is no `tailwind.config.*` file; all theme customization goes inside the CSS file.

### Path aliases

`@/*` maps to the project root (e.g. `@/app/...`, `@/lib/...`).

### Package manager

`npm`. Use `npm add <pkg>` to install dependencies.

## Repository state

This is a fresh `create-next-app` scaffold (App Router, React 19, Tailwind CSS v4, TypeScript strict). `app/page.tsx` and `app/layout.tsx` are still the default template — feature code has not been written yet. The intended product (a user-feedback classifier) currently exists only as a **plan**, not code.

- Import alias: `@/*` maps to the repo root (`tsconfig.json`).
- Tailwind v4 is wired through PostCSS (`postcss.config.mjs`); there is no `tailwind.config` file.

## Planning workflow: OpenSpec (spec-driven)

Work in this repo is planned with OpenSpec before implementation. This is the "big picture" you need to understand what to build:

- `openspec/config.yaml` — schema is `spec-driven`.
- `openspec/changes/<name>/` — each change holds `proposal.md` (why/what), `design.md` (how + key technical decisions), `specs/<capability>/spec.md` (testable requirements as WHEN/THEN scenarios), and `tasks.md` (dependency-ordered implementation checklist).
- `openspec/specs/` — the archived/main specs (empty until a change is synced).

**Before implementing a feature, read its change folder** — especially `design.md` (records decisions already made, e.g. classification runs in a server-side Route Handler, never client-side) and `tasks.md` (the ordered checklist). The active change is `feedback-classification`.

**`openspec/changes/feedback-classification/design.md` and `specs/` are the single source of truth for the API contract** (endpoint, request/response schema, category and sentiment enums, classification rules). Do not duplicate the contract here — it will drift. Consult those files directly before implementing or modifying `/api/classify`.

Common CLI: `openspec status --change <name> --json`, `openspec validate <name>`. The `/opsx:propose` and `/opsx:apply` skills drive the propose→implement loop.

## Product architecture (from the active plan, not yet built)

The `feedback-classification` change defines the target shape — consult its `design.md`/`specs/` as the source of truth, but in brief:

- Classification calls the **Claude API** (`@anthropic-ai/sdk`, model `claude-haiku-4-5`) from a server-side Route Handler (`POST /api/classify`) so the `ANTHROPIC_API_KEY` never reaches the browser. Requires `ANTHROPIC_API_KEY` in `.env.local`.
- One batch request per submission using **structured outputs** (`output_config.format`) constrained to fixed category (`bug`, `feature-request`, `praise`, `pain-point`) and sentiment enums; the server re-validates count and enum membership before returning.
- State is **in-memory / session-only** — no database, no auth. Results are held in client React state and vanish on reload.