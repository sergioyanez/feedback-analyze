## Why

Teams collect user feedback faster than they can triage it, so actionable signal — bugs to fix, features to build, pain points to address — gets buried in unstructured text. This change introduces a tool that classifies raw feedback into actionable categories and presents them as filterable cards, so a product owner can go from a wall of text to a prioritized view in seconds.

## What Changes

- Add a paste/bulk input where a user submits many feedback items at once (one per line).
- Classify each item into one of five categories — four actionable (**bug**, **feature-request**, **praise**, **pain-point**) plus **unclassifiable** for input that is not usable product feedback (spam, empty, or off-topic) — using the Claude API, with a short rationale and sentiment per item.
- Display classified items as cards, each showing the original text, its category, sentiment, and rationale.
- Filter and count cards by category (and by sentiment) so users can focus on one type of signal at a time.
- Results are held in memory for the session only — no persistence layer, no database.

## Capabilities

### New Capabilities
- `feedback-input`: Accepting raw feedback text in bulk and splitting it into individual items ready for classification.
- `feedback-classification`: Classifying each feedback item into one of five categories (four actionable, plus `unclassifiable`) with sentiment and rationale via the Claude API.
- `feedback-board`: Presenting classified items as cards that can be filtered and counted by category and sentiment.

### Modified Capabilities
<!-- None — this is a greenfield app with no existing specs. -->

## Impact

- **Code**: New Next.js App Router routes and components under `app/` (input form, results board, cards, filters); a server-side classification module; a Route Handler that calls the Claude API.
- **APIs**: New internal API route (e.g. `POST /api/classify`) that returns structured classification results. Outbound calls to the Claude Messages API.
- **Dependencies**: Add the Anthropic SDK (`@anthropic-ai/sdk`). Requires an `ANTHROPIC_API_KEY` environment variable.
- **Systems**: No database or auth. State is client-side/session only.
