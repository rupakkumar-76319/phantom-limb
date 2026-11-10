# Crew: Sentinel bot for digests and repo health

## Introduction
A Kiro Crew bot with scheduled jobs: send the Watchtower daily digest, audit dependencies, and summarise overnight alerts for the caregiver.

## Requirements

### Requirement 1
**User Story:** As a shop owner, I want the digest to arrive without me opening anything, so that the system feels alive.

#### Acceptance Criteria
1. THE bot SHALL have a scheduled job `daily-digest` that reads the dashboard export endpoint and posts to Telegram.
2. THE bot SHALL remember the owner's preferred digest time and language across sessions.

### Requirement 2
**User Story:** As the maintainer, I want the repo checked nightly, so that drift is caught early.

#### Acceptance Criteria
1. THE bot SHALL run `npm audit --omit=dev` and the headless Kiro CLI spec-drift check nightly and SHALL open a GitHub issue when either fails.
2. THE bot definition SHALL live in `crew/sentinel/` and SHALL be documented for the Best Kiro Crew App bonus.
