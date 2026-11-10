# Ops: CI with Kiro CLI headless

## Introduction
GitHub Actions runs the full check on every push and a nightly Kiro CLI headless job that compares specs with code.

## Requirements

### Requirement 1
**User Story:** As the maintainer, I want every push verified, so that the demo never breaks before the deadline.

#### Acceptance Criteria
1. THE workflow SHALL run `npm ci`, `npm run check` and the two Playwright smoke tests on every push and pull request.
2. THE nightly workflow SHALL run Kiro CLI in headless mode with the prompt in `tools/ci/spec-drift.md` and SHALL fail if it reports unimplemented acceptance criteria.
3. THE workflow SHALL deploy to Cloudflare Pages on push to `main` when secrets are present and SHALL skip deploy otherwise.
