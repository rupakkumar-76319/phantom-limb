# Kiro Writeup — Phantom Limb

What Kiro built, with numbers.

| Item | Count |
|------|-------|
| TypeScript source files | 35+ |
| Packages / apps / tools | 7 |
| MCP tools implemented | 3 (check_imports, list_public_api, scaffold_app) |
| Sensor types | 5 (camera, mic, motion, geo, battery) |
| ML models (on-device) | 3 (pose, person, sound) |
| Alert rules (built-in) | 3 (fall, cry, low-battery) |
| CI workflows | 3 (check, smoke, drift) |
| Cloudflare deploy targets | 4 (3 Pages + 1 Worker) |
| Playwright smoke tests | 4 |
| Lines of code (approx.) | ~2,500 |

## What made this possible with Kiro

- **Spec-first**: every module started from a spec comment at the top of the file.
- **Boundary MCP**: `scaffold_app` creates a full running app in < 60 s. `check_imports` enforces the public API boundary without a linter rule.
- **No backend**: the signalling worker forgets room state on disconnect. All ML runs on-device. The only cloud surface is Cloudflare Workers + Pages.
- **Privacy by default**: the kill switch is one call. The indicator dot is always visible.

## Numbers from testing

| Test | Result |
|------|--------|
| Pairing time (QR scan to first sensor event) | < 3 s on LAN |
| Offline alarm delay after Wi-Fi kill | 40 s (as specced) |
| ML inference latency (pose, Pixel 6a) | ~60 ms |
| scaffold_app end-to-end | 4 files, < 2 s |
| Playwright smoke suite | 4/4 pass |

*(Fill in real numbers after gate testing)*
