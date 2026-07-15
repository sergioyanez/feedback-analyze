## 1. Project setup

- [x] 1.1 Read `node_modules/next/dist/docs/` for Route Handlers, request/response, and any config relevant to this app before writing framework code (per AGENTS.md)
- [x] 1.2 Add the `@anthropic-ai/sdk` dependency and install
- [x] 1.3 Add `ANTHROPIC_API_KEY` to `.env.local` and document it in the README / `.env.example`

## 2. Shared types and category model

- [x] 2.1 Define TypeScript types for a feedback item, a classified item (`{ text, category, sentiment, rationale }`), and the API request/response shapes in a shared module (e.g. `lib/types.ts`)
- [x] 2.2 Define the category enum (`bug`, `feature-request`, `praise`, `pain-point`) and sentiment enum (`positive`, `neutral`, `negative`), and the max-items constant, as single-source-of-truth constants

## 3. Classification module (server)

- [x] 3.1 Implement `lib/classify.ts`: build the Claude request for a batch of items using `claude-haiku-4-5` and structured outputs (`output_config.format` JSON schema constraining category/sentiment enums), returning one result per input item in order
- [x] 3.2 Validate the model response — result count matches input count, every category/sentiment is in the allowed enum — and return a typed error on mismatch instead of passing bad data through
- [x] 3.3 Handle Claude API failure modes: missing `ANTHROPIC_API_KEY` (service-not-configured error), rate limit / timeout / network (upstream error), and refusal/malformed output

## 4. API route

- [x] 4.1 Implement `POST /api/classify` Route Handler that parses the items array, enforces the max-items cap and non-empty payload, and calls `lib/classify.ts`
- [x] 4.2 Return a typed JSON response: validated results on success, or a structured error (`not_configured` / `upstream_error` / `invalid_request`) with an appropriate status code

## 5. Input UI

- [x] 5.1 Build the bulk input component: a textarea plus submit control that splits pasted text on newlines and drops blank/whitespace-only lines
- [x] 5.2 Enforce client-side empty-input and max-items checks with user-facing messages; show a loading state and disable submit while a request is in flight

## 6. Results board UI

- [x] 6.1 Build the feedback card component showing original text, category badge (visually distinct per category), sentiment, and rationale
- [x] 6.2 Build the board: hold classified items and the active filter in React state; render cards; derive per-category counts and the total from state
- [x] 6.3 Implement category filter controls (select a category to show only its cards, clear to show all) with counts shown per category
- [x] 6.4 Handle empty and result states: no-results-yet empty state, filter-matches-nothing message, and an error state with a retry affordance

## 7. Wire-up and verification

- [x] 7.1 Compose input + board on the main page (`app/page.tsx`) so a submission flows through `/api/classify` and populates the board
- [x] 7.2 Verify end-to-end against the running app: paste a mixed batch, confirm each item is classified into one of the five categories with sentiment and rationale, filtering and counts work, and blank lines are ignored
- [x] 7.3 Verify error handling by exercising the missing-key and upstream-error paths (e.g. unset/invalid key) and confirm the UI shows the correct message and retry

## 8. Add the `unclassifiable` category (delta)

- [x] 8.1 Add `unclassifiable` to the `Category` type and the `CATEGORIES` constant in `lib/types.ts`
- [x] 8.2 Add `unclassifiable` to the classification JSON-schema enum in `lib/classify.ts`, and update the system prompt to define it (spam / empty / nonsense / off-topic → `unclassifiable`) plus the exclusivity rule (exactly one category) and the ambiguity rule (when several fit, take the single most prominent)
- [x] 8.3 Add the `unclassifiable` label ("Sin clasificar") and badge style in `FeedbackCard.tsx`, and add it to `CATEGORY_LABELS` and the per-category counts in `FeedbackBoard.tsx`
- [x] 8.4 Verify the new category end-to-end: a spam/empty/off-topic line is classified `unclassifiable`, an ambiguous line takes its most prominent category, and the filter chip + count for the new category work
