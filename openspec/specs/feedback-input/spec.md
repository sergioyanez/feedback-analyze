# feedback-input

## Purpose

Accept bulk feedback from the user, one item per line, enforce input size limits, and manage submission state during classification.

## Requirements

### Requirement: Bulk feedback submission

The system SHALL provide a text input where a user can paste multiple feedback items at once, with one item per line, and submit them all for classification in a single action.

#### Scenario: Submitting multiple items

- **WHEN** a user pastes three non-empty lines of feedback and submits
- **THEN** the system treats each line as a separate feedback item and sends three items for classification

#### Scenario: Blank lines are ignored

- **WHEN** the submitted text contains blank lines or lines that are only whitespace
- **THEN** the system discards those lines and only classifies the non-empty items

#### Scenario: Empty submission

- **WHEN** a user submits with no non-empty lines
- **THEN** the system does not start classification and shows a message prompting the user to enter feedback

### Requirement: Input size limits

The system SHALL cap the number of items accepted in a single submission to protect against oversized requests, and SHALL inform the user when the cap is exceeded.

#### Scenario: Exceeding the item cap

- **WHEN** a user submits more items than the configured maximum (e.g. 100)
- **THEN** the system rejects the submission and tells the user the maximum number of items allowed

### Requirement: Submission feedback state

The system SHALL indicate when classification is in progress and prevent duplicate concurrent submissions.

#### Scenario: In-progress indication

- **WHEN** classification has been requested and has not yet returned
- **THEN** the system shows a loading state and disables the submit action until the request completes or fails
