---
inclusion: always
---
# Repository structure

```
phantom-limb/
  packages/limb-core/        the skeleton (published as @phantom-limb/core inside the workspace)
    src/index.ts             PUBLIC API. Apps import only from here.
    src/pairing/             QR + room code + WebRTC session
    src/sensors/             one file per sensor module, registered in sensors/registry.ts
    src/ml/                  detectors (pose, person, sound), frame scheduler
    src/alerts/              event bus, rules, channels, clip ring buffer
    src/ui/                  dashboard shell, node card, haunted theme tokens
    src/privacy/             consent, retention, kill switch
    test/                    vitest + fast-check
  packages/limb-signal/      Cloudflare Worker signalling (Durable Objects)
  apps/night-nurse/          app 1
  apps/watchtower/           app 2
  tools/boundary-mcp/        local MCP server that checks the import boundary and lists the public API
  tools/dev-signal/          Node ws signalling for local dev
  crew/sentinel/             Kiro Crew bot definition and scheduled jobs
  docs/                      KIRO-WRITEUP.md, DEVPOST.md, screenshots
  .kiro/                     steering, specs, hooks, agents, settings (committed, never ignored)
```

## Conventions
- One sensor = one file `src/sensors/<name>.ts` exporting `const <name>Sensor: SensorModule`. Adding a file must also add it to `registry.ts`, `docs/SENSORS.md`, and a property test. The `register-sensor` hook does this.
- Detectors emit `LimbEvent { type, confidence, at, nodeId, payload }`. Alert rules consume events; they never read raw frames.
- Apps are thin: `apps/<app>/src/main.ts` composes core modules and adds app-specific rules and UI. If an app needs a new capability, add it to the core first through a spec.
- File names kebab-case, exported symbols camelCase, types PascalCase.
