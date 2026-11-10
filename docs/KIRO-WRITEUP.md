# How Kiro built Phantom Limb

Fill every row with a measured effect. Numbers beat adjectives.

| Kiro feature | How we used it | Why it mattered (measured) |
|---|---|---|
| Steering (6 docs) | product, tech, structure, security-privacy, kiro-workflow always on; submission manual | |
| Specs (12) | EARS requirements written first; Kiro drafted design + tasks; tasks run in waves | |
| Hooks (5) | test-on-save, register-sensor, spec-to-readme, ship-check (Stop), session-brief (SessionStart) | |
| Custom agents (3) | template-keeper and app-builder with fs_write deny lists; boundary-reviewer read-only sub-agent | |
| MCP (custom) | boundary-validator: check_imports, list_public_api, scaffold_app | |
| Property-based testing | fast-check on alert rules, ring buffer, pairing codes, registry, zones | |
| Powers | (list powers used, e.g. Cloudflare, Playwright) | |
| Kiro CLI headless | nightly spec-drift job in GitHub Actions | |
| Kiro Crew | Sentinel bot: daily digest, nightly audit, memory of owner preferences | |
| IDE vs CLI vs Crew | (what differed) | |

## Spec vs vibe
(two paragraphs with one concrete example of each)

## What Kiro caught
(bugs found by hooks, PBT or the reviewer, with dates)
