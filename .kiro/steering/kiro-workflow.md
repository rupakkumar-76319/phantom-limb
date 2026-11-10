---
inclusion: always
---
# How we build this with Kiro

- Spec first. Every feature starts as `.kiro/specs/<name>/requirements.md` in EARS form, then Kiro drafts `design.md` and `tasks.md`, then tasks are executed one at a time.
- Two agents, strict boundary:
  - `template-keeper` edits only `packages/**` and `tools/**`. It refuses app-specific logic and points to a spec instead.
  - `app-builder` edits only `apps/**` and `crew/**`. It imports only from `@phantom-limb/core`. If the core lacks something it writes a spec request in `docs/CORE-REQUESTS.md`.
  - `boundary-reviewer` is a read-only sub-agent that reviews diffs for boundary, privacy and test coverage before a task is marked done.
- Property-based tests are mandatory for: alert rules, clip ring buffer, pairing code lifecycle, sensor registry, event schema. Use fast-check. Name the property in the test title.
- Hooks do the chores: tests on save, sensor registration, README sync from specs, full check on agent stop.
- Keep `docs/KIRO-WRITEUP.md` current: whenever a hook, spec, agent, MCP tool or property test is added, append one row with a measured effect (time saved, bug caught).
- Commit after every completed task with a message `feat(<area>): <task>` and no AI co-author trailer.
- Prefer the Auto model for routine tasks; use the stronger model only for design.md drafting and hard bugs. Credits are limited to 4,000.
