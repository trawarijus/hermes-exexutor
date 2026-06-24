# F09: Diff Size check

**Milestone:** M3 — Advanced Checks
**Estimated worker time:** 15 min
**Depends on:** F03, F02

## Draft scope
- Check total lines changed in PR against max (config.maxDiffLines, default 500)
- PASS if within limit, FAIL if exceeds
- Report: "Diff: N lines (max: M)"

## Clarified implementation
- **Pattern:** `checkDiffSize(pr: PRInfo, config: Config): CheckResult`
- **Data shape:** PRInfo has totalDiffLines?: number (izračunato iz files)
- **Validation:** totalDiffLines > config.maxDiffLines → FAIL
- **Touches:** src/checks/diff-size.ts, src/checks/index.ts, src/cli.ts, tests/
