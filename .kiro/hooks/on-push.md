# Hook: on-push

**Trigger**: every `git push`

**Action**:
1. Run `npm run check` (typecheck + lint)
2. If it fails, block the push and show the error
3. Add a row to `docs/STATUS.md` with today's date and "check passed"

**Note**: this is a documentation hook. Wire it to the CI `check.yml` workflow via GitHub Actions.
