# 👻 Phantom Limb

**Turn any idle phone into a smart sensor node — no app, no account.**

Phantom Limb is a browser-native system that lets you pair an old phone to a dashboard in one QR scan. The phone streams camera, microphone, motion, location and battery data over an encrypted WebRTC channel. On-device ML (MediaPipe) detects falls, person presence, and sounds like a baby cry. Apps built on the core library get all of this in under 60 seconds of scaffolding.

Built for **Kiroween 2026** — Skeleton Crew category.

---

## Demo URLs

| App | URL |
|-----|-----|
| Dashboard + playground | https://phantom-limb.pages.dev |
| Night Nurse | https://night-nurse.pages.dev |
| Watchtower | https://watchtower.pages.dev |
| Signalling worker | wss://limb-signal.\<account\>.workers.dev |

---

## Quick start (local dev)

```bash
npm install
npm run dev:signal   # start local relay on ws://localhost:8787
npm run dev:core     # start PWA on http://localhost:5173
```

Open `http://localhost:5173` on your laptop. Open `http://<your-lan-ip>:5173/node` on your phone. Scan the QR or type the code.

---

## Packages

| Package | What it does |
|---------|-------------|
| `packages/limb-signal` | Cloudflare Worker + Durable Objects WebRTC relay |
| `packages/limb-core` | PWA core: pairing, sensors, ML, alerts, privacy, UI |
| `tools/dev-signal` | Local WS relay for dev/testing |
| `tools/boundary-mcp` | MCP server: check_imports, list_public_api, scaffold_app |
| `apps/night-nurse` | Fall + cry monitor for a baby/patient room |
| `apps/watchtower` | Zone-based presence monitor with digest export |
| `crew/sentinel` | Kiro Crew bot: daily digest, nightly audit |

---

## What Kiro built

See [docs/KIRO-WRITEUP.md](KIRO-WRITEUP.md) for the full writeup with numbers.

---

## License

MIT
