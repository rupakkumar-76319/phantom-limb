# App 1: Night Nurse (fall and cry monitor)

## Introduction
Night Nurse watches an elder or a baby in another room using an old phone on a shelf. It raises a fall alert from pose changes and a cry alert from audio classification.

## Requirements

### Requirement 1
**User Story:** As a caregiver, I want to know within seconds if my father falls, so that I can reach him fast.

#### Acceptance Criteria
1. WHEN the pose detector reports torso angle change from upright to horizontal within 1.5 s followed by 5 s of stillness THEN the app SHALL fire `fall.suspected` with a clip.
2. THE fall rule SHALL be a pure function over an event window and SHALL be covered by property-based tests (no fall without a horizontal pose; no alert from a single frame).
3. WHEN the caregiver taps `I am on it` THEN the app SHALL silence repeats for 10 minutes and log the response time.

### Requirement 2
**User Story:** As a parent, I want a cry alert that does not fire on every noise, so that I can sleep.

#### Acceptance Criteria
1. WHEN the audio classifier reports `crying, sobbing` above 0.6 confidence for 3 consecutive seconds THEN the app SHALL fire `cry.detected`.
2. THE app SHALL offer a sensitivity slider (low, medium, high) mapped to confidence and duration thresholds.

### Requirement 3
**User Story:** As a caregiver, I want a night mode, so that the phone does not light up the room.

#### Acceptance Criteria
1. WHEN night mode is on THEN the node screen SHALL dim to black with only the privacy indicator visible and detection SHALL continue.
2. THE app SHALL use only the camera, microphone and battery sensors from the core.
