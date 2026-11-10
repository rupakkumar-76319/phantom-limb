# Core: pairing and realtime session

## Introduction
A node phone and a dashboard must connect in under 30 seconds with a QR code or 6-character room code, over WebRTC, and survive network hiccups.

## Requirements

### Requirement 1
**User Story:** As a caregiver, I want to pair my old phone with my dashboard by scanning a QR code, so that setup needs no typing.

#### Acceptance Criteria
1. WHEN the dashboard creates a room THEN the system SHALL display a QR code and a 6-character code that expire after 120 seconds.
2. WHEN a node scans a valid QR THEN the system SHALL establish a WebRTC data channel within 10 seconds on a typical 4G connection.
3. IF a code is reused after first successful pairing THEN the system SHALL reject it and show a new-code prompt.
4. WHILE paired, the dashboard SHALL show node battery, connection quality and last-seen time, refreshed at least every 5 seconds.

### Requirement 2
**User Story:** As a caregiver, I want the connection to recover by itself, so that a Wi-Fi blip does not silence my monitor.

#### Acceptance Criteria
1. WHEN the data channel closes unexpectedly THEN the node SHALL retry with exponential backoff (1, 2, 4, 8, 16 s) for at least 10 minutes.
2. IF the node is unreachable for 30 seconds THEN the dashboard SHALL raise a `node.offline` alert through the alert bus.
3. WHEN the node reconnects THEN the system SHALL resend any events buffered while offline, oldest first, without duplicates.

### Requirement 3
**User Story:** As a developer, I want pairing as one importable module, so that any app gets it with one call.

#### Acceptance Criteria
1. THE core SHALL export `createSession({ role, signalUrl })` returning typed events `paired`, `event`, `closed`.
2. THE pairing code lifecycle (issue, consume, expire) SHALL be covered by property-based tests over random sequences of actions.
