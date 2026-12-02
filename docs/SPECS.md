# Specs

## Pairing

- Room codes are 6 characters from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (no 0/O/1/I ambiguity).
- A room holds at most 2 peers (1 host + 1 node per room code).
- The signalling worker forgets room state as soon as all peers disconnect.
- Reconnect: exponential backoff starting at 500 ms, max 15 s.
- Offline alarm: fires 40 seconds after a node goes silent.

## WebRTC

- ICE server: `stun:stun.cloudflare.com:3478` (always).
- TURN: Cloudflare Calls TURN (optional; set `TURN_KEY_ID` and `TURN_KEY_API_TOKEN` in `.env`).
- Data channel: `ordered: true`, label `phantom`.
- All sensor and ML events are JSON-serialized and sent over the data channel. No media tracks.

## ML

- **Pose detector**: MediaPipe Pose Landmarker Lite (float16). "Down" = vertical range of key landmarks < 60% of horizontal range.
- **Person detector**: MediaPipe EfficientDet Lite0. Threshold: 0.5 confidence.
- **Sound classifier**: MediaPipe YAMNet. 16 kHz, 4096-sample buffers. Reports only "interesting" classes (baby cry, glass, speech, alarm, etc.).
- Inference budget: max 10 fps (100 ms between frames).

## Alerts

- Each rule has a per-rule cooldown (default: fall=30s, cry=60s, battery=5min, zones=30s).
- Clip buffer: 10 seconds of camera frames at 5 fps, rendered to WebM on alert.
- Channels: `dashboard` (UI banner) and `telegram` (bot message).

## Boundary MCP

- `scaffold_app` creates a runnable app in < 60 seconds.
- `check_imports` flags any `from '@phantom-limb/limb-core/src/...'` or `../../` imports.
- `list_public_api` reads `packages/limb-core/src/index.ts` and returns all export lines.

## Privacy

- Indicator dot: fixed top-right, green, visible whenever any sensor is active.
- Live view auto-stop: camera stream stops after 5 minutes of no interaction.
- Kill switch: `PrivacyController.killSwitch()` stops all sensors + purges IndexedDB in one call.
- No data stored server-side. No accounts. No tracking.
