---
inclusion: always
---
# Tech stack and constraints

- Language: TypeScript everywhere, strict mode. Node 22, npm workspaces (no pnpm, no yarn).
- Front end: Vite + vanilla TypeScript + lit-html for templating. No React. Keep bundles small for old phones.
- PWA: vite-plugin-pwa, installable, works offline after first load for the dashboard shell.
- Realtime: raw RTCPeerConnection (no simple-peer). Data channel for events, media tracks for optional live view.
- Signalling: Cloudflare Worker with a Durable Object per room (`packages/limb-signal`). Fallback dev server: Node `ws` in `tools/dev-signal`.
- TURN: free Cloudflare TURN or openrelay; configured through env, never hard-coded.
- On-device ML: MediaPipe Tasks Vision (pose landmarker, object detector) and Tasks Audio (audio classifier). Models load from CDN with a local cache.
- Alerts: in-app toast, webhook, Telegram (through the Kiro Crew bot). Clip = last 10 s from a ring buffer, WebM.
- Tests: vitest for units, fast-check for property-based tests, Playwright for one smoke test per app.
- Lint and format: eslint + prettier. `npm run check` runs typecheck, lint, tests and the secret scan.
- Deploy: Cloudflare Pages for the three static sites, Cloudflare Workers for signalling. Render is the fallback for the Node signal server.

## Hard constraints
- Old phones: target Chrome 90 / Safari 15. Avoid APIs newer than that without a feature check and a fallback.
- Frames never leave the phone unless the user enables live view for that session.
- No secrets in the repo. Env vars only. `.env` is gitignored, `.kiro/` is never gitignored.
- Each app may import only from `@phantom-limb/core` public API (`packages/limb-core/src/index.ts`). Deep imports are a build error.

## Commands
- `npm install` at root
- `npm run dev -w packages/limb-core` - template playground
- `npm run dev -w apps/night-nurse`, `npm run dev -w apps/watchtower`
- `npm run check` - everything the Stop hook runs
