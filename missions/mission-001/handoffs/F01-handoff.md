# Handoff: F01 — Project scaffold

## Status
COMPLETE

## Assertions covered
- AS-001: PASS — `pr-check <url>` accepts valid GitHub PR URL
- AS-100: PASS — `--version` prints "0.1.0"
- AS-101: PASS — `--help` prints usage with pr-check, positionals, options
- AS-102: PASS — both `--help` and `--version` exit with code 0

## Files changed
- src/index.ts (NEW)
- src/cli.ts (NEW)
- src/types.ts (NEW)
- tests/cli.test.ts (NEW)
- tsconfig.json (MODIFIED — added `types: ["node"]`)

## Commands run
- `pnpm test` (0) — 4/4 tests pass
- `pnpm typecheck` (0) — clean

## Decisions made
- Commander.js v15 with positional argument for PR URL
- PR URL validated with regex before processing
- `runCLI()` exported separately for testability
- CheckResult interface with optional `details?` field
- `tsconfig.json` needed `"types": ["node"]` for `process.exit` types

## Out-of-scope work needed
- F02 should load PR URL from CLI and pass to GitHub client
- F03 should use Octokit to fetch PR data from the validated URL

## Blockers
none

## Notes for the next worker
- CLI entry is in `src/index.ts` (shebang + import)
- Commander program lives in `src/cli.ts` — extend by adding new commands/options
- Types are in `src/types.ts` — add new types there
- All new checks follow the pattern: create check file in `src/checks/`, register in `src/cli.ts`
