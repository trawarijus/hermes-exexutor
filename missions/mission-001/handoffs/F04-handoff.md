# Handoff: F04 — Output formatters

## Status
COMPLETE

## Assertions covered
- AS-004: PASS — --json flag outputs valid JSON
- AS-080: PASS — human-readable summary with per-check status
- AS-081: PASS — JSON contains { checks, passed, totalChecks, passedChecks }
- AS-082: PASS — each CheckResult has name, status, message, details?

## Files changed
- src/formatters/human.ts (NEW) — formatHuman() with ✅/❌/⚠️ icons
- src/formatters/json.ts (NEW) — formatJson() returning structured JSON
- src/cli.ts (MODIFIED) — --json flag, buildMockChecks(), parseAsync()
- tests/formatters/human.test.ts (NEW) — 6 tests
- tests/formatters/json.test.ts (NEW) — 7 tests

## Commands run
- pnpm test (0) — 38 tests pass (5 test files)
- pnpm build (0) — clean TypeScript build

## Decisions made
- Human format: colored icons + section headers per check
- JSON: passed = vacuous truth (empty → true)
- parseAsync() needed for async getPRInfo

## Blocker
none
