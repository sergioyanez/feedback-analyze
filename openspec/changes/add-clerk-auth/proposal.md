## Why

The feedback analyzer is currently open to anyone who reaches the app, and its only page (`/`) drops the visitor straight into the tool. To gate the tool behind a sign-in and present a proper public entry point, we add authentication with Clerk (stack decision already made). Scope is authentication only — feedback classification and history behavior are untouched.

## What Changes

- Add Clerk (`@clerk/nextjs`) as the authentication provider; `ClerkProvider` wraps the app inside `<body>`.
- **BREAKING (routing):** `/` stops being the feedback tool. It becomes a **public landing page** with a call-to-action to sign in. The existing feedback board moves to a **protected `/app` route**.
- Add dedicated auth routes with Clerk's embedded components: `/sign-in/[[...sign-in]]` (`<SignIn/>`) and `/sign-up/[[...sign-up]]` (`<SignUp/>`).
- Add a Next.js 16 `proxy.ts` (the renamed `middleware` convention) running `clerkMiddleware` to keep `/`, `/sign-in`, `/sign-up` public and require a session for `/app` and `POST /api/classify`.
- Signed-in users get a sign-out affordance (`<UserButton/>`) on the protected app; post-sign-in redirect lands on `/app`.
- No changes to `FeedbackBoard`, `FeedbackInput`, `FeedbackCard`, `lib/`, or `/api/classify`'s classification logic. Feedback history remains session-only React state.

## Capabilities

### New Capabilities
- `authentication`: Public landing page, Clerk-backed sign-in/sign-up flow, route protection for the feedback tool and classification API, and session/sign-out handling.

### Modified Capabilities
<!-- None. Existing specs (feedback-board, feedback-input, feedback-classification) define behavior, not routes/access; relocating the board to /app and gating it is covered by the new authentication capability. -->

## Impact

- **Dependencies:** adds `@clerk/nextjs`; requires `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` (plus `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `_SIGN_UP_URL`, `_AFTER_SIGN_IN_URL`) in `.env.local`; reflected without values in `.env.example`.
- **Code:** new `proxy.ts`; `app/layout.tsx` gains `ClerkProvider`; `app/page.tsx` rewritten as landing; feedback board relocated to `app/app/page.tsx`; new `app/sign-in/**` and `app/sign-up/**` routes.
- **API:** `POST /api/classify` becomes session-protected (returns 401 when unauthenticated); request/response contract unchanged.
- **Framework note:** Next.js 16 renamed `middleware` → `proxy` and `proxy` runs on the `nodejs` runtime (no `edge`); Clerk's Next.js quickstart must be verified against this before implementation.
- **Out of scope:** database/user persistence, organizations/roles, per-user feedback storage, webhooks.
