---
inclusion: manual
---
# MASTER PLAN - Phantom Limb for Kiroween 2026

You (Kiro) are the builder. The human (Rupak) is the product owner, phone tester and video presenter. Follow this plan in order.
Never skip a gate. At every gate write a short status to `docs/STATUS.md` (date, what works, what is blocked, credits used so far) and stop for the human.

## Ground rules (apply to every phase)
1. Read `.kiro/steering/*.md` first. They win over anything in this file if they conflict.
2. Work spec by spec: open `.kiro/specs/<name>/requirements.md`, generate `design.md`, generate `tasks.md`, then execute tasks top to bottom. Do not start code without a tasks.md.
3. Use agent `template-keeper` for `core-*`, `tools-*`, `ops-*` specs. Use agent `app-builder` for `app-*` and `crew-*` specs. Call `boundary-reviewer` before marking any task done.
4. Every rule, buffer, lifecycle or geometry function gets a fast-check property test. Every spec ends with `npm run check` green.
5. Commit after each completed task: `feat(<area>): <task title>`. No AI co-author lines. Never `git push` yourself; the human pushes.
6. After each spec, add one row with a real number to `docs/KIRO-WRITEUP.md` (tasks run, tests added, bugs caught by hooks or PBT, minutes saved).
7. Credits: budget is 4,000 total. Target per phase is listed. If a phase passes 130 percent of its budget, stop, write STATUS.md and ask.
8. No secrets in files. Hosting keys and Telegram tokens go in `.env` or Cloudflare secrets only.
9. If something is impossible on the phone or in the browser, do not fake it in the demo. Write the limitation in `docs/LIMITS.md` and choose the nearest honest fallback.

## Phase 0 - Bootstrap (Nov 11-12, budget 150 credits)
- Create the npm workspace: `packages/limb-core`, `packages/limb-signal`, `apps/night-nurse`, `apps/watchtower`, `tools/boundary-mcp`, `tools/dev-signal` with package.json, tsconfig (strict, project references), eslint, prettier, vitest, fast-check, Playwright config.
- `packages/limb-core/src/index.ts` exports an empty typed API with JSDoc placeholders for: createSession, SensorModule, registry, Detector, LimbEvent, AlertRule, AlertChannel, clipBuffer, shell, privacy.
- Make `npm run check` pass on the empty skeleton. Make every hook in `.kiro/hooks` run without error (create missing files the hooks reference).
- Build `tools/boundary-mcp/server.mjs` with `check_imports` and `list_public_api` (scaffold_app later), then flip `disabled` to false in `.kiro/settings/mcp.json` and verify the tools appear.
GATE 0: `npm run check` green, hooks fire, MCP tools listed. Human creates GitHub repo and pushes. Human confirms Kiro credits arrived.

## Phase 1 - Core wave 1: connect a phone (Nov 13-16, budget 900 credits)
Specs in order: `core-signalling`, `core-pairing`, `core-sensors`, `core-dashboard-shell`.
- Signalling: Cloudflare Worker + Durable Object, plus `tools/dev-signal` Node ws with the same protocol and a shared protocol test.
- Pairing: QR (use `qrcode` lib) and 6-char code, RTCPeerConnection data channel, reconnect with backoff, offline alarm after 30 s, buffered resend. Property tests on code lifecycle and buffer dedupe.
- Sensors: camera, microphone, motion, geolocation, battery modules; registry; permission flow by app manifest.
- Shell: PWA, node cards, slots, dark theme tokens, Lighthouse accessibility 90+.
- Template playground page at `packages/limb-core/playground/` that pairs a node and shows raw events.
GATE 1: human opens the playground on a laptop and on a real phone over mobile data, pairs with QR, sees battery and motion events live, kills Wi-Fi for 40 s and sees the offline alarm then recovery. Human records a 20 s screen clip for the video.

## Phase 2 - Core wave 2: detect and alert (Nov 17-20, budget 900 credits)
Specs in order: `core-ondevice-ml`, `core-alerts`, `core-privacy`, finish `tools-boundary-mcp` (`scaffold_app`).
- MediaPipe pose landmarker, object detector (person only), audio classifier, with the frame scheduler and throttling event.
- Event bus, rules with cooldown dedupe, channels (in-app, webhook, crew-telegram stub), 10 s clip ring buffer attached to alerts.
- Privacy indicator, live view opt-in with 10 min auto-stop, retention purge, kill switch.
- `scaffold_app(name, sensors[])` must create a running app with a passing smoke test in under 60 s.
GATE 2: on the phone, a person lying down in front of the camera fires an event with a clip visible on the dashboard within 2 s. `scaffold_app demo-app` works. Human records 20 s clip.

## Phase 3 - The two apps (Nov 21-24, budget 900 credits)
Specs: `app-night-nurse` then `app-watchtower`. Use `scaffold_app` to create both; this is the Skeleton Crew proof.
- Night Nurse: fall rule (pure function + PBT), cry rule, sensitivity slider, night mode, "I am on it" button, response-time log.
- Watchtower: zone drawing (up to 4 polygons), point-in-polygon with PBT, arm/disarm schedule, snapshot timeline, digest export endpoint.
- Deploy all three sites to Cloudflare Pages and the worker to Cloudflare Workers (human supplies account; you write `wrangler.toml` and the deploy script).
GATE 3: both apps live on public URLs. Human tests Night Nurse with a family member and Watchtower at the door. Human records clips.

## Phase 4 - Crew, CI, polish (Nov 25-30, budget 700 credits)
Specs: `crew-sentinel-bot`, `ops-ci-headless`.
- Crew bot in `crew/sentinel/`: daily digest job to Telegram, nightly audit job, memory of digest time and language. Document it for the Best Kiro Crew App bonus.
- GitHub Actions: check on push, Playwright smoke per app, nightly Kiro CLI headless spec-drift job, Pages deploy when secrets exist.
- Polish: onboarding in three screens, haunted theme pass, empty states, error copy in plain words, Lighthouse 90+ on all four pages.
- Fill README Features table, `docs/SENSORS.md`, `docs/SPECS.md`, and every row in `docs/KIRO-WRITEUP.md` with numbers.
GATE 4: a stranger pairs a phone and gets an alert without help. Digest arrives on Telegram at the set time. CI green.

## Phase 5 - Submission (Dec 1-3, budget 300 credits)
- Dec 1: feature freeze. Generate `docs/VIDEO-SCRIPT.md` from `docs/DEVPOST.md` timing, under 2:50 of narration at 150 words per minute. Human records the video and uploads to YouTube public.
- Write the Devpost text from `docs/DEVPOST.md` and `docs/KIRO-WRITEUP.md`: features, how Kiro was used, what we learned. Plain words, no buzzwords. The tagline stays one human sentence.
- Draft the dev.to blog post (`docs/BLOG.md`) and the social post starting with `#KiroweenHackathon26`.
- Final check against `.kiro/steering/submission.md`: two app folders, MIT visible, `/.kiro` committed, URLs work in a private window, video under 3 min, bonuses ticked.
GATE 5: human submits on Devpost by Dec 3 night IST. Dec 4 is buffer only.

## If behind schedule
- Behind at GATE 1: drop geolocation and motion sensors to stubs; keep camera, microphone, battery.
- Behind at GATE 2: drop the audio classifier; Night Nurse ships fall detection only.
- Behind at GATE 3: Watchtower ships zones and alerts without the schedule; the digest becomes a manual button.
- Behind at GATE 4: skip the Crew bot and the Crew bonus; keep CI minimal (check on push only). Never skip the write-up or the video.

## What the human does (not Kiro)
Accounts (GitHub, Cloudflare, Telegram bot), pushing to GitHub, testing on the real phone at every gate, recording the video, posting blog and social, clicking Submit on Devpost.
