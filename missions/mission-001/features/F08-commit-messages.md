# F08: Commit Message (Conventional Commits) check

**Milestone:** M2 — Core Checks
**Estimated worker time:** 30 min
**Depends on:** F03, F02

## Draft scope
- Check every commit message in PR against Conventional Commits
- Validate: type(scope?): description format
- Types from config.commitTypes
- PASS if all commits are valid, FAIL if any invalid
- WARNING if no commits to check

## Clarified implementation

- **Pattern:** `checkCommitMessages(pr: PRInfo, config: Config): CheckResult`
- **Data shape:** PRInfo.commitMessages = string[], Config.commitTypes = string[]
- **Regex:** `/^(type)(\(.+\))?: .+$/` where type ∈ commitTypes
- **Failure handling:** no commits → pass (edge case); empty message → fail
- **Validation:** each commit checked against regex
- **Performance budget:** <1ms
- **Touches:** src/checks/commit-messages.ts, tests/

## Definition of done
- **Primary success:** test with valid conventional commits
- **Failure test:** invalid commit → fail
- **Manual verification:** check output
- **Evidence:** test output
