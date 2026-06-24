# Handoff: F02 — Config file loader

## Status
COMPLETE

## Assertions covered
- AS-015: PASS — loads config from `.prcheck.yml` with template rules
- AS-091: PASS — `--config <path>` override flag works
- AS-093: PASS — missing config file prints warning and uses defaults

## Files changed
- src/config.ts (NEW) — loadConfig(), deep merge with defaults
- src/types.ts (MODIFIED) — added Config, ConfigRule interfaces
- src/cli.ts (MODIFIED) — added --config option, calls loadConfig()
- tests/config.test.ts (NEW) — 5 unit tests
- tests/cli.test.ts (MODIFIED) — 2 new integration tests

## Commands run
- `pnpm test` (0) — 11 tests pass (6 CLI + 5 config)
- `pnpm typecheck` (0) — clean

## Decisions made
- js-yaml v5 for YAML parsing
- kebab-case keys in YAML auto-mapped to camelCase in Config interface
- Missing file = warning + defaults (not error)
- Invalid YAML = error + exit(1)

## Bug fix
- Found and fixed regex bug in src/cli.ts: `\.+` → `.+` in PR_URL_REGEX

## Out-of-scope work needed
- F03 will use Octokit for GitHub API (separate from config)
- F04 will wire output formatting

## Blocker
none

## Notes for the next worker
- Config lives in src/config.ts, loadConfig() is async-free
- Config interface in src/types.ts — extend with new fields as needed
