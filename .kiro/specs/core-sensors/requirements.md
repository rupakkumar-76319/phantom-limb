# Core: sensor module registry

## Introduction
Phones differ. The skeleton detects what a phone can do, asks permission once per capability, and exposes every sensor through one interface.

## Requirements

### Requirement 1
**User Story:** As a developer, I want to add a sensor by adding one file, so that the skeleton stays lean.

#### Acceptance Criteria
1. THE core SHALL define `SensorModule { id, label, probe(), start(cb), stop() }` and a `registry.ts` that lists all modules.
2. WHEN a new file is added under `src/sensors/` THEN the register-sensor hook SHALL add it to the registry, docs/SENSORS.md and a property test.
3. THE registry SHALL never contain two modules with the same id (property test).

### Requirement 2
**User Story:** As a caregiver, I want the phone to ask for only the permissions the app needs, so that setup feels safe.

#### Acceptance Criteria
1. WHEN an app starts THEN the node SHALL request permissions only for sensors the app declared in its manifest.
2. IF a permission is denied THEN the node SHALL show which features are disabled and continue with the rest.
3. THE node SHALL ship modules for camera, microphone, motion (accelerometer), geolocation and battery in v1.
