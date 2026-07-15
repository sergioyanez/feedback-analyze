## Context

The app is a Next.js 16.2.10 App Router project (React 19, Tailwind v4). Today `app/page.tsx` renders the feedback tool directly at `/`; there is no auth and no route protection. Feedback state is session-only React state (no database, no localStorage). The stack decision to use Clerk is already made. Scope is authentication only — the classification contract (`openspec/specs/feedback-classification`) and feedback board/input behavior are untouched.

Two version-specific constraints drive this design:

1. **Next.js 16 renamed the `middleware` convention to `proxy`** (`node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`). The file is `proxy.ts` at the project root, exporting a single function (default or named `proxy`), plus a `config.matcher`.
2. **`proxy` runs on the `nodejs` runtime; the `edge` runtime is NOT supported in `proxy`.** Clerk's canonical `clerkMiddleware` guidance historically assumes an edge middleware file, so its Next.js 16 quickstart must be verified before coding.

## Goals / Non-Goals

**Goals:**
- Public `/` landing page with a sign-in CTA.
- Feedback tool relocated to a session-protected `/app` route.
- Clerk-backed `/sign-in` and `/sign-up` routes using embedded components.
- `POST /api/classify` rejects unauthenticated requests (401).
- Sign-out available from the tool; post-sign-in redirect to `/app`.
- Zero behavioral change to feedback classification/board/input logic.

**Non-Goals:**
- No database, user persistence, or per-user feedback storage.
- No organizations, roles, or RBAC.
- No webhooks or Clerk → app data sync.
- No change to the `/api/classify` request/response contract beyond the auth gate.
- No migration of existing feedback history (there is none persisted).

## Decisions

### D1 — SDK: `@clerk/nextjs` with `ClerkProvider` inside `<body>`
Use the official `@clerk/nextjs` package. `ClerkProvider` wraps `{children}` **inside `<body>`** in `app/layout.tsx` (required placement for this SDK core; wrapping `<html>` is not valid here). Alternative (Account Portal only, no provider) rejected: we want embedded components and server-side `auth()` checks.

### D2 — Route protection via `proxy.ts` + `clerkMiddleware`
Add `proxy.ts` at project root running `clerkMiddleware`. Public routes: `/`, `/sign-in(.*)`, `/sign-up(.*)`. Everything else — notably `/app(.*)` and `/api/classify` — requires a session via `auth.protect()` (or an explicit `auth()` guard). Matcher follows Clerk's recommended pattern that skips `_next` and static assets while including API routes, e.g. `['/((?!_next|.*\\..*).*)', '/api/(.*)']`.
- **Verify at implementation time (Phase 0):** whether Clerk's Next.js 16 quickstart uses `proxy.ts` directly or still `middleware.ts`, and how the export must be named given the `proxy` nodejs-only runtime. The `clerk-setup` skill already instructs "create `proxy.ts` (Next.js ≤15: `middleware.ts`)", so `proxy.ts` is the expected target — confirm the exact export/runtime shape via `WebFetch` of the quickstart and `clerk doctor`.
- Alternative (protect only in each server component/route) rejected: centralizing in `proxy.ts` is Clerk's recommended, harder-to-bypass approach and covers the API route uniformly.

### D3 — Route layout
- `app/page.tsx` → rewritten as the **public landing** (reuse existing blue/gradient styling), CTA to `/sign-in`.
- `app/app/page.tsx` → **new home of `FeedbackBoard`** (move current tool content here verbatim); add `<UserButton/>` for sign-out. `FeedbackBoard`/`FeedbackInput`/`FeedbackCard` and `lib/*` are moved-by-reference only, not edited.
- `app/sign-in/[[...sign-in]]/page.tsx` → `<SignIn/>`; `app/sign-up/[[...sign-up]]/page.tsx` → `<SignUp/>` (catch-all optional-segment routes as Clerk requires).
- Chose `/app` over `/dashboard` for brevity; interchangeable.

### D4 — Redirects & env configuration
Set in `.env.local` (values) and `.env.example` (names only, no secrets): `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up`, `NEXT_PUBLIC_CLERK_SIGN_IN_FORCE_REDIRECT_URL=/app` (or `_AFTER_SIGN_IN_URL`). `.env*` is already gitignored. Provision keys via the `clerk` CLI (create app → `clerk link` → `clerk env pull`) or Keyless; confirm with the user.

### D5 — API auth check
In `app/api/classify/route.ts`, add an `auth()` guard from `@clerk/nextjs/server` (async: `const { userId } = await auth()`) at the top of `POST`; return `401` before any Anthropic call when `userId` is absent. This is defense-in-depth alongside the `proxy.ts` matcher. Classification logic otherwise unchanged.

## Risks / Trade-offs

- **Clerk × Next.js 16 `proxy`/nodejs-runtime compatibility unverified** → Phase 0 verifies via the live quickstart + `clerk doctor` before writing `proxy.ts`; if `clerkMiddleware` needs the edge runtime, fall back to `middleware.ts` (still deprecated-but-supported in 16) and document it.
- **Missing/invalid Clerk keys break the whole app** (ClerkProvider throws) → provision and validate keys (`clerk doctor`) before wiring the provider; keep changes runnable via `npm run dev` at each phase.
- **Matcher too broad could gate the public landing or static assets** → explicitly allowlist `/`, `/sign-in`, `/sign-up` and exclude `_next`/static; verify each route's access in Phase 5.
- **Node.js version** → Clerk requires Node ≥ 20.9.0; confirm the dev/deploy environment.

## Migration Plan

1. Provision Clerk keys (CLI or Keyless) and populate `.env.local`.
2. Install SDK, add `ClerkProvider`, add `proxy.ts`, relocate the tool, add auth routes, gate the API — in dependency order (see `tasks.md`).
3. Verify end-to-end with `npm run dev`, then `npm run lint` and `npm run build`.

Rollback: revert the change branch and remove Clerk env vars; the tool returns to its unauthenticated state at `/`.

## Open Questions

- Confirm Clerk key provisioning path (CLI-provisioned app vs. Keyless vs. user-supplied Dashboard keys).
- Confirm `/app` vs. an alternative path (e.g. `/dashboard`) — default is `/app`.
