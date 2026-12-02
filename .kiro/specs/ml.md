# Spec: On-device ML

## Goal
Detect falls, person presence, and notable sounds on the phone, with no server round-trip.

## Acceptance criteria
- [ ] Lie down in front of the phone → `isDown: true` within 2 s
- [ ] Stand up → `isDown: false` within 2 s
- [ ] Person walks into frame → `PersonResult.present: true`
- [ ] Play baby cry audio → `SoundResult.label` contains "cry"
- [ ] Inference does not exceed 100 ms per frame budget (10 fps max)

## Implementation
- `packages/limb-core/src/ml/`
- MediaPipe Pose Landmarker Lite, EfficientDet Lite0, YAMNet
- All models load from CDN; no local model files needed
