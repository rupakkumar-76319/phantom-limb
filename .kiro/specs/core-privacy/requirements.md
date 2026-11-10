# Core: privacy controls

## Introduction
Privacy is a feature, not a setting buried in a menu. The skeleton enforces the rules in steering/security-privacy.md in code.

## Requirements

### Requirement 1
**User Story:** As a caregiver, I want proof that video stays on the phone, so that I can trust the monitor in a bedroom.

#### Acceptance Criteria
1. THE node SHALL show a persistent indicator: grey when only events leave the device, red when live view is streaming.
2. WHEN live view is enabled THEN it SHALL end automatically after 10 minutes unless renewed.
3. THE dashboard SHALL offer one-tap purge of all clips and SHALL purge clips older than the retention period on start (property test on retention logic).

### Requirement 2
**User Story:** As a caregiver, I want a kill switch, so that I can stop everything instantly.

#### Acceptance Criteria
1. WHEN the kill switch is pressed on either device THEN all sensors SHALL stop within 1 second and the room SHALL close.
