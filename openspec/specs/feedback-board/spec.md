# feedback-board

## Purpose

Display classified feedback items as cards, let the user filter by category, show per-category counts, and present appropriate empty and result states.

## Requirements

### Requirement: Feedback cards

The system SHALL display each classified feedback item as a card showing the original text, its category, its sentiment, and its rationale.

#### Scenario: Rendering a classified item

- **WHEN** classification results are available
- **THEN** each item is rendered as a card displaying its original text, category label, sentiment, and rationale

#### Scenario: Category is visually distinct

- **WHEN** cards of different categories are shown together
- **THEN** each category is visually distinguishable (e.g. via label color or badge)

### Requirement: Filter by category

The system SHALL let the user filter the visible cards by category, showing only items in the selected category or all items when no filter is active.

#### Scenario: Selecting a category filter

- **WHEN** the user selects the `bug` filter
- **THEN** only cards classified as `bug` remain visible

#### Scenario: Clearing the filter

- **WHEN** the user clears the active filter
- **THEN** all classified cards are shown again

### Requirement: Category counts

The system SHALL display the number of items in each category so the user sees the distribution of feedback at a glance.

#### Scenario: Counts reflect results

- **WHEN** a batch of items has been classified
- **THEN** each category filter shows the count of items assigned to it, and the counts sum to the total number of classified items

### Requirement: Empty and result states

The system SHALL show an appropriate message when there are no results yet and when a filter matches no cards.

#### Scenario: No results yet

- **WHEN** no feedback has been classified in the session
- **THEN** the board shows an empty state prompting the user to submit feedback

#### Scenario: Filter matches nothing

- **WHEN** the active category filter matches zero classified items
- **THEN** the board shows a message that no items match the current filter
