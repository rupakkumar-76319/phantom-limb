# Core: dashboard PWA shell and haunted theme

## Introduction
The dashboard is an installable PWA that shows every paired node, its status and alerts, with a dark theme that stays readable.

## Requirements

### Requirement 1
**User Story:** As a caregiver, I want one screen with all my nodes, so that I can glance and know everything is fine.

#### Acceptance Criteria
1. THE shell SHALL render a grid of node cards with status, last event, battery and a mute control.
2. THE shell SHALL be installable as a PWA and SHALL load its last known state offline.
3. THE shell SHALL pass Lighthouse accessibility 90+ with the dark theme.

### Requirement 2
**User Story:** As a developer, I want the shell as a slot-based layout, so that apps add their own panels.

#### Acceptance Criteria
1. THE shell SHALL expose named slots `header`, `nodes`, `timeline`, `settings` that apps fill with lit-html templates.
2. THE theme SHALL be CSS custom properties in `ui/theme.css` with light and dark values; apps may override tokens only.
