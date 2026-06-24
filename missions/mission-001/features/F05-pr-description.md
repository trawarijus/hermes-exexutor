# F05: PR Description + Template check

**Milestone:** M2 — Core Checks
**Estimated worker time:** 30 min
**Depends on:** F03, F02

## Draft scope
- `src/checks/pr-description.ts`: check that PR body exists and is ≥10 chars
- `src/checks/pr-template.ts`: check that PR body matches pr-template regex from config
- Register in check registry, add to CLI output
- Tests: empty body, short body, valid body, template match/mismatch

## Clarified implementation

- **Pattern:** each check is a function: `(pr: PRInfo, config: Config) => CheckResult`
- **Data shape:** PRInfo.body (string | null), Config.prTemplate (string = regex pattern)
- **Failure handling:** body is null → warning "No description provided"; template regex invalid → skip template check
- **Empty state:** body = null → fail; body = "" → fail
- **Validation:** description length > 10 chars = pass; template match via RegExp
- **Performance budget:** <5ms per check
- **Touches:** src/checks/pr-description.ts, src/checks/pr-template.ts, tests/

## Definition of done
- **Primary success:** unit tests for both checks with various inputs
- **Failure test:** null body → fail, short body → fail
- **Manual verification:** run with mock PR data
- **Evidence:** test output
