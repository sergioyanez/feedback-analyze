## 1. Verification & provisioning (Phase 0)

- [ ] 1.1 WebFetch Clerk's Next.js quickstart (`https://clerk.com/docs/nextjs/getting-started/quickstart`) and confirm the exact `clerkMiddleware` shape for Next.js 16 — whether it targets `proxy.ts` and how the export/runtime must be set given `proxy` is nodejs-only.
- [ ] 1.2 Confirm Node.js ≥ 20.9.0 in the dev environment.
- [ ] 1.3 Provision Clerk keys (CLI: `clerk apps create` → `clerk link --app app_xxx` → `clerk env pull`, or Keyless) and confirm the provisioning path with the user.
- [ ] 1.4 Run `clerk doctor --json` and resolve any integration/env warnings.

## 2. SDK install & environment

- [ ] 2.1 `npm add @clerk/nextjs`.
- [ ] 2.2 Ensure `.env.local` has `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.
- [ ] 2.3 Add redirect env vars to `.env.local`: `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up`, `NEXT_PUBLIC_CLERK_SIGN_IN_FORCE_REDIRECT_URL=/app`.
- [ ] 2.4 Add the same variable **names** (no values/secrets) to `.env.example`.

## 3. Provider & route protection

- [ ] 3.1 Wrap `{children}` with `<ClerkProvider>` inside `<body>` in `app/layout.tsx`.
- [ ] 3.2 Create `proxy.ts` at project root running `clerkMiddleware`, with public routes `/`, `/sign-in(.*)`, `/sign-up(.*)` and protection (`auth.protect()`) for all others including `/app(.*)`.
- [ ] 3.3 Set `config.matcher` to include app + API routes and exclude `_next`/static assets.
- [ ] 3.4 Verify `npm run dev` boots with the provider and proxy in place.

## 4. Route restructure

- [ ] 4.1 Create `app/app/page.tsx` and move the current feedback tool content (the `FeedbackBoard` + blue/gradient layout) into it, unchanged.
- [ ] 4.2 Add `<UserButton/>` (sign-out) to the `/app` page.
- [ ] 4.3 Rewrite `app/page.tsx` as the public landing page (reuse existing styling) with a sign-in CTA linking to `/sign-in`.
- [ ] 4.4 Create `app/sign-in/[[...sign-in]]/page.tsx` rendering `<SignIn/>`.
- [ ] 4.5 Create `app/sign-up/[[...sign-up]]/page.tsx` rendering `<SignUp/>`.

## 5. API protection

- [ ] 5.1 In `app/api/classify/route.ts`, add `const { userId } = await auth()` (from `@clerk/nextjs/server`) at the top of `POST` and return HTTP 401 before any Anthropic call when `userId` is absent. Leave classification logic unchanged.

## 6. Verification

- [ ] 6.1 Manual flow: `/` public → CTA → `/sign-in` → successful sign-in redirects to `/app` → board works.
- [ ] 6.2 `<UserButton/>` sign-out ends the session; requesting `/app` unauthenticated redirects to `/sign-in`.
- [ ] 6.3 `POST /api/classify` returns 401 unauthenticated and succeeds when signed in.
- [ ] 6.4 Run `npm run lint` and `npm run build` clean.
