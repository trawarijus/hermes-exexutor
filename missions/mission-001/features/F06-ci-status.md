# F06: CI Status check + --wait polling

**Milestone:** M2 — Core Checks
**Estimated worker time:** 30 min
**Depends on:** F03

## Draft scope
- Check CI status from PRInfo.ciStatus
- If CI still running and --wait flag → poll every 5s for up to 2min
- PASS if all CI checks pass, FAIL if any fail
- WARNING if CI results unavailable (no CI configured)

## Clarified implementation

- **Pattern:** `checkCI(pr: PRInfo, config: Config): Promise<CheckResult>`
- **Data shape:** PRInfo.ciStatus = { state: 'success'|'failure'|'pending'|null, checks: CheckRun[] }
- **Failure handling:** no CI → warning; CI pending + no --wait → warning; CI pending + --wait → poll
- **Validation:** all success = pass; any failure = fail
- **Performance budget:** <5s with --wait, <100ms without
- **Touches:** src/checks/ci-status.ts, src/cli.ts (--wait flag), tests/

## Definition of done
- **Primary success:** unit tests with mock CI states
- **Failure test:** CI failure → fail
- **Manual verification:** not possible without real PR
- **Evidence:** test output
