# Spec: Sensors

## Goal
Stream 5 sensor types from the phone to the host over WebRTC.

## Acceptance criteria
- [ ] Camera: frames arrive at host, ImageBitmap usable
- [ ] Mic: RMS and buffer arrive at host
- [ ] Motion: ax/ay/az + alpha/beta/gamma, 100 ms interval
- [ ] Battery: level + charging state, fires on change
- [ ] Geo: lat/lng/accuracy, high-accuracy mode
- [ ] Privacy indicator dot visible while any sensor is active
- [ ] Kill switch stops all sensors and purges clips

## Implementation
- `packages/limb-core/src/sensors/`
- `packages/limb-core/src/privacy/`
