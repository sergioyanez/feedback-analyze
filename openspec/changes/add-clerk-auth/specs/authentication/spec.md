## ADDED Requirements

### Requirement: Public landing page

The system SHALL serve a public landing page at `/` that is reachable without a session and offers a call-to-action to sign in.

#### Scenario: Unauthenticated visitor reaches the landing page

- **WHEN** a visitor with no active session navigates to `/`
- **THEN** the landing page is rendered without redirecting to sign-in
- **AND** a visible call-to-action leads to the sign-in flow

#### Scenario: Authenticated user on the landing page can reach the tool

- **WHEN** a signed-in user is on `/`
- **THEN** a path to the protected feedback tool at `/app` is available

### Requirement: Protected feedback tool

The system SHALL host the feedback tool at `/app` and require an authenticated session to access it.

#### Scenario: Unauthenticated access to the tool is blocked

- **WHEN** a visitor with no active session requests `/app`
- **THEN** the system redirects them to the sign-in flow instead of rendering the tool

#### Scenario: Authenticated access renders the tool

- **WHEN** a signed-in user requests `/app`
- **THEN** the feedback board is rendered with its existing behavior unchanged

### Requirement: Sign-in and sign-up flows

The system SHALL provide dedicated sign-in and sign-up routes using Clerk's embedded components, publicly reachable without a prior session.

#### Scenario: Visitor signs in

- **WHEN** an unauthenticated visitor navigates to `/sign-in`
- **THEN** the Clerk sign-in component is rendered
- **AND** after a successful sign-in the user is redirected to `/app`

#### Scenario: Visitor signs up

- **WHEN** an unauthenticated visitor navigates to `/sign-up`
- **THEN** the Clerk sign-up component is rendered

### Requirement: Protected classification API

The system SHALL require an authenticated session for `POST /api/classify` and reject unauthenticated requests without invoking classification.

#### Scenario: Unauthenticated classification request is rejected

- **WHEN** a request is made to `POST /api/classify` without a valid session
- **THEN** the system responds with HTTP 401
- **AND** no call to the classification provider is made

#### Scenario: Authenticated classification request proceeds

- **WHEN** a signed-in user submits a valid request to `POST /api/classify`
- **THEN** the request is processed using the existing classification contract

### Requirement: Session sign-out

The system SHALL give signed-in users a way to sign out from within the protected tool.

#### Scenario: User signs out

- **WHEN** a signed-in user activates the sign-out control on `/app`
- **THEN** the session is terminated
- **AND** subsequent requests to `/app` redirect to the sign-in flow
