# feedback-classification

## Purpose

Classify each submitted feedback item into a single category with sentiment and rationale, using the Claude API server-side, and return structured, validated results to the client.

## Requirements

### Requirement: Category classification

The system SHALL classify each feedback item into exactly one of five categories: four actionable — `bug`, `feature-request`, `praise`, `pain-point` — or `unclassifiable` for input that is not usable product feedback.

#### Scenario: Classifying a bug report

- **WHEN** a feedback item describes something broken or not working as expected
- **THEN** the item is classified as `bug`

#### Scenario: Classifying a feature request

- **WHEN** a feedback item asks for new or missing functionality
- **THEN** the item is classified as `feature-request`

#### Scenario: Classifying unclassifiable input

- **WHEN** a feedback item is spam, empty or nonsensical, off-topic, or otherwise not product feedback
- **THEN** the item is classified as `unclassifiable`

#### Scenario: Ambiguous item takes the most prominent category

- **WHEN** a feedback item could reasonably fit more than one category
- **THEN** the item is classified into the single most prominent category — the user's primary intent — and never into more than one

#### Scenario: Every item receives exactly one category

- **WHEN** the classifier returns results for a batch of items
- **THEN** each input item maps to exactly one result with a category drawn from the five allowed values

### Requirement: Sentiment and rationale

The system SHALL attach to each classified item a sentiment (`positive`, `neutral`, or `negative`) and a short rationale explaining the category assignment.

#### Scenario: Rationale accompanies each item

- **WHEN** an item is classified
- **THEN** the result includes a one-sentence rationale and a sentiment value from the allowed set

### Requirement: Structured, validated results

The system SHALL request results from the Claude API in a structured JSON shape and SHALL validate them before returning to the client, so that malformed or out-of-range values do not reach the UI.

#### Scenario: Valid structured response

- **WHEN** the Claude API returns a well-formed batch of classifications
- **THEN** the system validates each item against the allowed categories and sentiments and returns the validated list

#### Scenario: Malformed response

- **WHEN** the Claude API returns output that cannot be parsed or fails validation
- **THEN** the system returns an error result rather than passing unvalidated data to the UI

### Requirement: Classification failure handling

The system SHALL handle Claude API errors (missing key, rate limits, timeouts, network failures) gracefully and surface a clear error to the user without crashing.

#### Scenario: Missing API key

- **WHEN** the server has no `ANTHROPIC_API_KEY` configured and a classification is requested
- **THEN** the system responds with an error indicating the service is not configured

#### Scenario: Upstream error

- **WHEN** the Claude API call fails or times out
- **THEN** the system returns an error message and the UI invites the user to retry
