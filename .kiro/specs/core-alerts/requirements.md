# Core: event bus, alert rules, channels and clips

## Introduction
Events become alerts through rules. Alerts reach the caregiver through in-app, webhook and Telegram channels, with a short clip when video is involved.

## Requirements

### Requirement 1
**User Story:** As a caregiver, I want an alert with a 10-second clip when something happens, so that I can judge it without watching live video.

#### Acceptance Criteria
1. THE node SHALL keep a ring buffer of the last 10 seconds of video and SHALL attach it to alerts whose rule sets `clip: true`.
2. THE ring buffer SHALL never hold more than 10 seconds plus one keyframe interval (property test over random frame timings).
3. WHEN an alert fires THEN the dashboard SHALL show it within 2 seconds and play a sound unless muted.

### Requirement 2
**User Story:** As a caregiver, I do not want the same alert ten times, so that I trust the alerts.

#### Acceptance Criteria
1. THE rule engine SHALL deduplicate alerts of the same type from the same node within a configurable cooldown (default 60 s) (property test).
2. THE rule engine SHALL never fire an alert without at least one triggering event (property test).

### Requirement 3
**User Story:** As a developer, I want channels as plugins, so that apps add Telegram or a webhook with one line.

#### Acceptance Criteria
1. THE core SHALL define `AlertChannel { id, send(alert) }` with in-app, webhook and crew-telegram implementations.
2. IF a channel fails THEN the system SHALL retry three times and then record `alert.undelivered` without blocking other channels.
