# Spec: Boundary MCP

## Goal
Give Kiro (and any developer) tools to enforce the public API boundary and scaffold new apps.

## Acceptance criteria
- [ ] `list_public_api` returns all export lines from `packages/limb-core/src/index.ts`
- [ ] `check_imports apps/night-nurse` returns "No violations" for a clean app
- [ ] `check_imports` flags a file importing `@phantom-limb/limb-core/src/alerts/AlertEngine`
- [ ] `scaffold_app demo-app` creates 4 files under `apps/demo-app/` in < 60 s
- [ ] Scaffolded app runs with `npm run dev --workspace=apps/demo-app`

## Implementation
- `tools/boundary-mcp/`
- Uses `@modelcontextprotocol/sdk`
- Register in `.kiro/settings/mcp.json`:
  ```json
  { "command": "node", "args": ["tools/boundary-mcp/dist/index.js"] }
  ```
