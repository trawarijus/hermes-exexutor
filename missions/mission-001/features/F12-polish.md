# F12: README, --help, --version, CI setup

**Milestone:** M4 — Polish
**Estimated worker time:** 15 min
**Depends on:** F01-F11

## Draft scope
- Write README.md with: description, install, usage, examples, all checks explained
- Update --help output (već radi iz Commander)
- Add GitHub Actions CI workflow (.github/workflows/ci.yml)
- Ensure --version returns correct version from package.json

## Clarified implementation
- **Pattern:** dokumentacija + CI config
- **Touches:** README.md (NEW), .github/workflows/ci.yml (NEW), package.json
