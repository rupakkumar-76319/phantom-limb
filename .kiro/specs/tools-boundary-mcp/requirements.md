# Tooling: boundary validator MCP server

## Introduction
A local MCP server that gives Kiro three tools for keeping the skeleton honest: check imports, list the public API, scaffold a new app.

## Requirements

### Requirement 1
**User Story:** As the template keeper, I want Kiro to see boundary violations as data, so that reviews are mechanical.

#### Acceptance Criteria
1. THE MCP server SHALL expose `check_imports(path)` returning every import in `apps/**` that does not resolve to `@phantom-limb/core`.
2. THE MCP server SHALL expose `list_public_api()` returning exported symbols from `packages/limb-core/src/index.ts` with their JSDoc summary.
3. THE MCP server SHALL expose `scaffold_app(name, sensors[])` that creates `apps/<name>` from the template with a manifest and a passing smoke test.
4. THE server SHALL run with `node tools/boundary-mcp/server.mjs` over stdio and SHALL be registered in `.kiro/settings/mcp.json`.
