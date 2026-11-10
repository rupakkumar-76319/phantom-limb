# Core: signalling worker

## Introduction
A tiny Cloudflare Worker with a Durable Object per room relays WebRTC offers, answers and ICE candidates. It stores nothing after the room closes.

## Requirements

### Requirement 1
**User Story:** As an operator, I want signalling that is free to run and stateless after use, so that hosting costs nothing.

#### Acceptance Criteria
1. THE worker SHALL accept WebSocket connections at `/room/:code` and relay JSON messages between at most two peers.
2. WHEN both peers disconnect THEN the Durable Object SHALL delete its state within 60 seconds.
3. THE worker SHALL reject codes that are not exactly 6 uppercase alphanumerics (property test on the validator).
4. THE repo SHALL also provide `tools/dev-signal` (Node ws) with the same protocol for local development and tests.
