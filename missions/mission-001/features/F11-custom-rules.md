# F11: Custom rules engine

**Milestone:** M3 — Advanced Checks
**Estimated worker time:** 30 min
**Depends on:** F02, F04

## Draft scope
- Evaluate custom rules from config.rules[]
- Each rule: { name, description, check: "branch.base != 'main'", severity: 'warning'|'fail' }
- Evaluate expression against PRInfo fields
- PASS/WARNING/FAIL per rule

## Clarified implementation
- **Pattern:** `checkCustomRules(pr: PRInfo, config: Config): CheckResult`
- **Validation:** evaluate simple expressions, report per-rule results
- **Touches:** src/checks/custom-rules.ts, src/checks/index.ts, src/cli.ts, tests/
