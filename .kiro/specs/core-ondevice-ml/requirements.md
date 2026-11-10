# Core: on-device detection pipeline

## Introduction
Detectors run on the phone and turn frames or audio into events. A scheduler keeps the frame rate within the phone budget.

## Requirements

### Requirement 1
**User Story:** As a developer, I want pluggable detectors, so that an app can combine pose, person and sound detection.

#### Acceptance Criteria
1. THE core SHALL define `Detector { id, inputs, load(), run(sample) -> LimbEvent[] }` with MediaPipe pose landmarker, object detector (person) and audio classifier implementations.
2. WHEN a detector exceeds its frame budget three times in a row THEN the scheduler SHALL halve its sample rate and emit `ml.throttled`.
3. THE pipeline SHALL work on a 2018 mid-range Android phone at 5 frames per second or more for one detector.

### Requirement 2
**User Story:** As a caregiver, I want detection to keep working offline, so that a dead Wi-Fi does not blind the monitor.

#### Acceptance Criteria
1. WHEN models are first loaded THEN the node SHALL cache them in the Cache API for offline reuse.
2. IF the network is unavailable THEN detection SHALL continue and events SHALL be buffered for later delivery.
