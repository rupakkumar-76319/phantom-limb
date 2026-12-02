# Sensors

All sensors run in the browser on the node phone. No data leaves the device except via the encrypted WebRTC data channel to the host dashboard.

## Camera

- **API**: `getUserMedia({ video: true })`
- **Resolution**: 640×480 by default, configurable
- **Facing mode**: `environment` (rear camera) by default
- **Frame rate**: capped at ~10 fps for ML inference; raw feed available via `getCameraStream()`
- **Privacy**: indicator dot is shown while active; live view auto-stops after 5 minutes of inactivity

## Microphone

- **API**: `getUserMedia({ audio: true })`
- **Sample rate**: 16 kHz (matches YAMNet audio classifier)
- **Buffer size**: 4096 samples (~256 ms)
- **Output**: RMS level + raw Float32Array per buffer

## Motion (accelerometer + gyroscope)

- **API**: `DeviceMotionEvent` + `DeviceOrientationEvent`
- **iOS 13+**: requests `DeviceMotionEvent.requestPermission()` automatically
- **Output**: ax, ay, az (m/s²) + alpha, beta, gamma (degrees)
- **Poll interval**: 100 ms by default

## Geolocation

- **API**: `navigator.geolocation.watchPosition()`
- **Accuracy**: high-accuracy mode by default
- **Output**: lat, lng, accuracy (m), altitude (m or null)

## Battery

- **API**: `navigator.getBattery()` (Chrome/Android; not available on iOS)
- **Output**: level (0–1), charging (bool), chargingTime, dischargingTime
- **Poll**: on change events + every 30 s fallback

## Privacy guarantee

- The kill switch (`PrivacyController.killSwitch()`) stops all sensors and purges all clips from IndexedDB in one call.
- No sensor data is ever sent to a server. It goes only via WebRTC data channel to the host peer.
- The signalling worker (`limb-signal`) sees only WebRTC SDP and ICE candidates — no media, no sensor data.
