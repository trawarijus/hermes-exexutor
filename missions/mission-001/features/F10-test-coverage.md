# F10: Test Coverage check

**Milestone:** M3 — Advanced Checks
**Estimated worker time:** 15 min
**Depends on:** F03, F02

## Draft scope
- Read coverage from coverage/coverage-summary.json
- Compare against config.coverageThreshold (default 80%)
- PASS if meets threshold, FAIL if below
- Graceful if no coverage file exists (WARNING)

## Clarified implementation
- **Pattern:** `checkTestCoverage(pr: PRInfo, config: Config): CheckResult`
- **Data shape:** čita fajl, ne zavisi od PRInfo
- **Validation:** threshold check, files exists check
- **Touches:** src/checks/test-coverage.ts, src/checks/index.ts, src/cli.ts, tests/
