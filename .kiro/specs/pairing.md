# Spec: Pairing

## Goal
Let a user pair a phone to the dashboard in one QR scan with no app install and no account.

## Acceptance criteria
- [ ] Dashboard generates a 6-char room code and QR on load
- [ ] Phone opens `/node?room=CODE&signal=URL`, connects within 3 s on LAN
- [ ] Dashboard shows "connected" pill on the node card
- [ ] Kill Wi-Fi for 40 s → dashboard shows "offline alarm"
- [ ] Reconnect → dashboard shows "reconnected"
- [ ] Manual code entry works as fallback to QR

## Implementation
- `packages/limb-core/src/pairing/`
- Signal: `packages/limb-signal/` (Cloudflare Worker + DO)
- Local signal: `tools/dev-signal/`
