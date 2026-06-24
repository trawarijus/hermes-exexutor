# F07: Unwanted Files check

**Milestone:** M2 — Core Checks
**Estimated worker time:** 15 min
**Depends on:** F03, F02

## Draft scope
- Check each file in PR diff against unwanted file patterns
- Default patterns: **/.DS_Store, **/node_modules/**, **/.env, **/*.log
- Patterns from config.unwantedFiles
- PASS if no matches, FAIL if any match

## Clarified implementation

- **Pattern:** `checkUnwantedFiles(pr: PRInfo, config: Config): CheckResult`
- **Data shape:** PRInfo.files = string[], Config.unwantedFiles = string[] (glob patterns)
- **Failure handling:** files empty → pass (nothing to check)
- **Validation:** simple glob match (minimatch or manual)
- **Performance budget:** <1ms
- **Touches:** src/checks/unwanted-files.ts, tests/

## Definition of done
- **Primary success:** test with matched/unmatched files
- **Failure test:** .env in diff → fail
- **Manual verification:** check output
- **Evidence:** test output
