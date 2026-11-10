# App 2: Watchtower (motion-zone camera with daily digest)

## Introduction
Watchtower points an old phone at a doorstep, counter or storeroom. The owner draws zones, gets person-in-zone alerts, and receives a daily digest from the Kiro Crew bot.

## Requirements

### Requirement 1
**User Story:** As a shop owner, I want alerts only when someone enters the zone I drew, so that passers-by do not spam me.

#### Acceptance Criteria
1. THE app SHALL let the user draw up to 4 polygon zones on a still frame from the node and store them per node.
2. WHEN the object detector reports a person whose bounding box centre is inside an armed zone THEN the app SHALL fire `zone.entered` with a clip.
3. THE point-in-polygon and zone arming logic SHALL be covered by property-based tests.

### Requirement 2
**User Story:** As a shop owner, I want a schedule, so that daytime customers do not trigger alerts.

#### Acceptance Criteria
1. THE app SHALL arm and disarm zones on a weekly schedule set in the dashboard.
2. WHILE disarmed, events SHALL still be counted for the digest but SHALL not alert.

### Requirement 3
**User Story:** As a shop owner, I want a short morning summary, so that I know what happened overnight.

#### Acceptance Criteria
1. WHEN the Crew bot job runs at the configured time THEN it SHALL post a digest with counts per zone, busiest hour and up to 3 snapshots to Telegram.
2. THE app SHALL use the camera, motion and battery sensors from the core and SHALL add no new sensor code.
