## Context

This is a greenfield Next.js 16 App Router app (React 19, Tailwind 4, TypeScript) with no existing features, data layer, or auth. The product need is triage: turn a wall of raw user feedback into an actionable, filterable view. Two product decisions are already fixed: classification is done by the **Claude API** (not a local heuristic), and state is **in-memory for the session** (no database).

Repository constraint: `AGENTS.md` states this Next.js has breaking changes from public releases, and requires reading `node_modules/next/dist/docs/` before writing any framework code. That applies at implementation time (the apply phase) — this design commits to *architecture*, and the exact Route Handler / component APIs are to be confirmed against those local docs before coding.

## Goals / Non-Goals

**Goals:**
- Accept many feedback items in one paste, split them into individual items, and classify each into one category — one of four actionable buckets, or an `unclassifiable` catch-all — with sentiment and rationale via the Claude API.
- Return **structured, validated** results — the UI never receives an unknown category or malformed item.
- Render results as filterable cards with per-category counts.
- Keep the Anthropic API key server-side only; the browser never sees it.
- Degrade gracefully on API errors (missing key, rate limit, timeout).

**Non-Goals:**
- Persistence across sessions, accounts, or auth. Results vanish on reload.
- Editing/re-labeling classifications, exporting, or analytics dashboards.
- Streaming partial results to the UI. A batch returns as one response.
- Multi-language tuning, deduplication, or clustering of feedback.

## Decisions

### 1. Classification via a server-side Route Handler calling the Claude API
A `POST /api/classify` Route Handler receives the array of feedback items, calls the Claude API server-side, validates the response, and returns typed results. The classification logic lives in a small server module (e.g. `lib/classify.ts`) that the handler calls, keeping the handler thin and the logic unit-testable.

**Why:** The API key must stay server-side — a client-side call would leak it. A Route Handler is the App Router's native server boundary. *Alternatives:* a Server Action (viable, but a Route Handler gives a clearer, testable HTTP contract and easier error semantics for the client fetch); calling Claude from the client (rejected — leaks the key).

### 2. Model: `claude-haiku-4-5`, structured outputs, one batch call
Classify the whole batch in a single Claude request using **structured outputs** (`output_config.format` with a JSON schema) so the response is a validated array of `{ category, sentiment, rationale }`, one per input item in order. Model is `claude-haiku-4-5` — classification is a simple, high-volume task where Haiku's speed and cost fit best (per the claude-api guidance, single-call classification is the Haiku sweet spot).

**Why one batch call:** far fewer requests, lower latency and cost than per-item calls, and the model sees sibling items for consistent labeling. **Why structured outputs:** guarantees parseable JSON constrained to the allowed enums, eliminating brittle string parsing. *Alternatives:* per-item calls (rejected — N× cost/latency); free-text prompt + manual JSON parsing (rejected — structured outputs is the supported, validated path); Batches API (rejected — async/50%-cost path is for latency-insensitive bulk jobs, not an interactive request).

**Enums enforced by the schema:** `category ∈ {bug, feature-request, praise, pain-point, unclassifiable}`, `sentiment ∈ {positive, neutral, negative}`. `unclassifiable` is a catch-all for input that is not usable product feedback (spam, empty/nonsense, or off-topic), so noise does not pollute the four actionable buckets. Each item is assigned exactly one category; when an item could fit several, the model picks the single most prominent one — the user's primary intent. The server still re-validates length and enum membership after the call as defense in depth (structured outputs can still be incomplete on `stop_reason: "max_tokens"` or bypassed on a refusal).

### 3. Client state: React state in a single client component
The results board is a client component holding the classified items and the active filter in React state. Submitting posts to `/api/classify`, sets a loading state, and stores the returned array. Filtering and counts are derived from that array in memory — no refetch on filter change.

**Why:** No persistence requirement means no need for a store, DB, or URL state. Local component state is the simplest thing that satisfies every requirement. *Alternative:* URL query param for the active filter (nice-to-have for shareable views, but there's nothing to share since data is session-only) — deferred.

### 4. Batch-size cap and input hygiene on both sides
The client splits pasted text on newlines and drops blank/whitespace-only lines; the server independently enforces a max item count (e.g. 100) and rejects oversized or empty payloads. Validation is duplicated intentionally — the client for fast feedback, the server as the trust boundary.

**Why:** Protects against oversized Claude requests (token/cost blowups) and gives clear user messaging. The server cap is authoritative since the client is untrusted.

## Risks / Trade-offs

- **Claude misclassifies nuanced or sarcastic feedback** → Show the per-item rationale on each card so the user can judge the label; keep categories coarse (five — four actionable plus `unclassifiable`) and resolve ambiguity by taking the most prominent category, to reduce mislabeling.
- **API latency for large batches makes the UI feel stuck** → Cap batch size, show a clear loading state, and disable resubmission while in flight. (Streaming is a deliberate non-goal for v1.)
- **Structured output still malformed on `max_tokens` / refusal** → Server re-validates array length and enum membership; on failure it returns a typed error rather than passing bad data to the UI, and the board surfaces a retry affordance.
- **Missing/invalid `ANTHROPIC_API_KEY` in deployment** → Handler checks for the key and returns a specific "service not configured" error the UI can render, instead of a generic 500.
- **Cost scales with usage and has no auth/rate-limit gate** → Acceptable for a demo/internal tool; the batch cap bounds per-request cost. A real deployment would add auth and rate limiting (out of scope).
- **Framework API drift** (per `AGENTS.md`) → Confirm Route Handler signature, request parsing, and any config against `node_modules/next/dist/docs/` before implementing; treat training-data assumptions about Next.js as suspect.
