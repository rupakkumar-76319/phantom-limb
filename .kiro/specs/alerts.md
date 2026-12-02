# Spec: Alerts

## Goal
Fire alerts within 2 s of a trigger event, with a 10-second clip, respecting per-rule cooldowns.

## Acceptance criteria
- [ ] Fall rule fires within 2 s of `isDown: true`
- [ ] Clip is a WebM Blob covering the 10 s before the event
- [ ] Dashboard shows alert banner with download link
- [ ] 30 s cooldown prevents repeated fall alerts
- [ ] Battery rule fires when level < 15%
- [ ] Telegram channel posts message (once token is set)

## Implementation
- `packages/limb-core/src/alerts/`
