# My plan: Phantom Limb for Kiroween 2026

Owner: Rupak. Builder: Kiro. Deadline: Fri 4 Dec 2026, 2:00 PM PT (Sat 5 Dec, 3:30 AM IST). Submit by Thu 3 Dec night IST.

## 1. What gets built (the whole scope)

| # | Piece | Folder | Who builds | Phase |
|---|---|---|---|---|
| 1 | Signalling worker (room relay, forgets rooms) | packages/limb-signal | Kiro | 1 |
| 2 | Dev signalling server for local tests | tools/dev-signal | Kiro | 1 |
| 3 | Pairing: QR + 6-char code, WebRTC, reconnect, offline alarm | packages/limb-core/src/pairing | Kiro | 1 |
| 4 | Sensors: camera, mic, motion, geolocation, battery + registry | packages/limb-core/src/sensors | Kiro | 1 |
| 5 | Dashboard PWA shell, node cards, dark theme | packages/limb-core/src/ui | Kiro | 1 |
| 6 | Template playground page (pair a node, see raw events) | packages/limb-core/playground | Kiro | 1 |
| 7 | On-device ML: pose, person, sound detectors + scheduler | packages/limb-core/src/ml | Kiro | 2 |
| 8 | Alerts: event bus, rules, cooldown, channels, 10 s clip buffer | packages/limb-core/src/alerts | Kiro | 2 |
| 9 | Privacy: indicator, live-view auto-stop, purge, kill switch | packages/limb-core/src/privacy | Kiro | 2 |
| 10 | Boundary MCP server: check_imports, list_public_api, scaffold_app | tools/boundary-mcp | Kiro | 0 + 2 |
| 11 | App 1 Night Nurse: fall rule, cry rule, night mode, "I am on it" | apps/night-nurse | Kiro | 3 |
| 12 | App 2 Watchtower: zones, schedule, snapshots, digest export | apps/watchtower | Kiro | 3 |
| 13 | Crew Sentinel bot: daily digest, nightly audit, memory | crew/sentinel | Kiro | 4 |
| 14 | CI: check on push, Playwright smoke, nightly Kiro CLI drift job, deploy | .github/workflows | Kiro | 4 |
| 15 | Docs: README features, SENSORS, SPECS, KIRO-WRITEUP with numbers | docs/ | Kiro | every phase |
| 16 | Video, blog, social post, Devpost form | outside repo | Me | 5 |

Totals: 12 specs, 5 hooks, 3 agents, 1 MCP server, 1 Crew bot, 4 deployed sites, 1 video, 1 blog, 1 social post.

## 2. Where the demo lives

| What | Service | URL I will get | Cost |
|---|---|---|---|
| Dashboard + playground | Cloudflare Pages | phantom-limb.pages.dev | free |
| Night Nurse | Cloudflare Pages | night-nurse.pages.dev | free |
| Watchtower | Cloudflare Pages | watchtower.pages.dev | free |
| Signalling worker | Cloudflare Workers + Durable Objects | limb-signal.<account>.workers.dev | free |
| TURN (WebRTC relay) | Cloudflare Calls TURN | key goes in Cloudflare secrets | free tier |
| Digest channel | Telegram bot (via BotFather) | token in .env and Crew config | free |
| Code | GitHub, public, MIT | github.com/rupakkumar-76319/phantom-limb | free |
| Video | YouTube, public | added to Devpost | free |

Setup steps for me (one time, ~30 min):
1. Cloudflare: create account at dash.cloudflare.com, then in a terminal in the repo run `npx wrangler login` once. Kiro writes wrangler.toml and the deploy scripts; I only approve.
2. Cloudflare TURN: Dashboard > Calls > TURN keys > create. Paste the two values into `.env` (never commit).
3. Telegram: message @BotFather, `/newbot`, copy the token into `.env`. Message the bot once, then Kiro's script prints my chat id.
4. GitHub: create empty public repo `phantom-limb`, add it as remote, push.

## 3. My tasks by date (tick as done)

### Nov 11-12 (Phase 0: bootstrap)
- [x] Kiro IDE + Crew installed, signed in, project open
- [x] Devpost draft created and mostly filled
- [ ] Credit form submitted (forms.gle link on Resources tab) and confirmation email received
- [ ] Kiro CLI in WSL: `! wsl -d Ubuntu -- bash /tmp/kiro-install.sh`
- [ ] GitHub repo created, 3 commits pushed
- [ ] Paste kickoff prompt into Kiro (template-keeper agent, from PLAN.md)
- [ ] GATE 0: `npm run check` green, hooks fire, MCP tools listed. Reply `#master-plan GATE 0 passed. Continue with Phase 1.`

### Nov 13-16 (Phase 1: connect a phone)
- [ ] Cloudflare account + wrangler login + TURN keys
- [ ] Test on real phone over mobile data: scan QR, see battery and motion events, kill Wi-Fi 40 s, see offline alarm then recovery
- [ ] Record 20 s screen clip of pairing (phone + laptop side by side)
- [ ] GATE 1 reply to Kiro

### Nov 17-20 (Phase 2: detect and alert)
- [ ] Test: lie down in front of the phone, alert with clip appears on dashboard within 2 s
- [ ] Test: `scaffold_app demo-app` creates a running app in under 60 s
- [ ] Record 20 s clip of the fall alert
- [ ] GATE 2 reply to Kiro

### Nov 21-24 (Phase 3: two apps)
- [ ] Telegram bot token created
- [ ] Deploy three sites + worker (approve Kiro's deploy commands)
- [ ] Test Night Nurse with a family member, Watchtower at the door, both on public URLs
- [ ] Record clips of both apps
- [ ] Decide: optional second entry (Costume Contest) only if this gate is on time
- [ ] GATE 3 reply to Kiro

### Nov 25-30 (Phase 4: Crew, CI, polish)
- [ ] Confirm digest arrives on Telegram at the set time
- [ ] Ask one friend to pair a phone with zero help; note where they got stuck; give to Kiro
- [ ] Draft the blog post from docs/BLOG.md on dev.to (save as draft)
- [ ] Fill LinkedIn, student email, year and degree in the Devpost student bonus field
- [ ] GATE 4 reply to Kiro

### Dec 1-3 (Phase 5: submission)
- [ ] Dec 1: redeem Kiro credits if not yet redeemed (deadline Dec 4, request deadline Dec 1 noon PT)
- [ ] Dec 1: record the video with Windows Snipping Tool (Win+Shift+R), edit in Clipchamp, under 2:55, upload to YouTube PUBLIC
- [ ] Dec 2: publish blog on dev.to (mention Kiroween 2026), post on X or LinkedIn starting with #KiroweenHackathon26
- [ ] Dec 2: Devpost: paste GitHub URL, demo URL, video URL, blog URL, social URL; answer Kiroween 2025 question; tick remaining checkbox
- [ ] Dec 3: open every URL in a private window on phone and laptop; watch the video once; click Submit
- [ ] Dec 4: do nothing to the repo, video or sites until winners are announced (Feb 3 2027)

## 4. What I check at every gate (5 minutes)
1. `docs/STATUS.md` has today's row with credits used.
2. `npm run check` is green.
3. `git log` shows one commit per task, no AI co-author lines.
4. `docs/KIRO-WRITEUP.md` gained at least one row with a number.
5. Credits used so far is under the phase budget (150 / 900 / 900 / 900 / 700 / 300).

## 5. Video plan (under 3 minutes)
| Time | Shot | Line |
|---|---|---|
| 0:00-0:20 | old phone in a drawer, then a worried face | "Every home has a phone in a drawer. Every home has someone worth watching." |
| 0:20-0:45 | phone scans QR, dashboard shows node | pairing in one scan, no app, no account |
| 0:45-1:20 | Night Nurse: person lies down, alert + clip | fall detected on the phone, only the clip left it |
| 1:20-1:50 | Watchtower: draw zone, walk in, Telegram digest | zones, schedule, morning digest from a Crew bot |
| 1:50-2:15 | terminal: scaffold_app creates a third app | the skeleton makes apps in 60 seconds |
| 2:15-2:50 | .kiro folder tour: specs, hooks, agents, PBT numbers | what Kiro did, with counts |
| 2:50-2:58 | both apps side by side, URL on screen | "Phantom Limb. Your old phone, back on duty." |

## 6. Prizes I am entering
Skeleton Crew category, Best Student Project: Skeleton Crew, Best Kiro Crew App, Bonus Blog, Social Blitz, Best Demo (automatic), Ghost of Kiroween Past only if I registered in 2025.

## 7. If I fall behind
Follow the cuts in `.kiro/steering/master-plan.md` ("If behind schedule"). Never cut the video or the write-up. A finished small thing beats an unfinished big thing.
