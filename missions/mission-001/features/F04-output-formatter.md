# F04: JSON + human output formatter

**Milestone:** M1 — Foundation
**Estimated worker time:** 15 minutes
**Depends on:** F01

## Draft scope
- Format check results for human-readable stdout (colored, per-check)
- Format check results as JSON (`--json` flag)
- Define `CheckResult[]` array format
- `--json` flag in CLI: `pr-check <url> --json`
- Tests for both output formats

## Clarified implementation

- **Pattern:** `src/formatters/human.ts` + `src/formatters/json.ts`, formatter registry
- **Data shape:** Input = `CheckResult[]`; Output = string (stdout)
- **State location:** N/A (pure formatting functions)
- **API contract:** `formatHuman(results: CheckResult[]): string` + `formatJson(results: CheckResult[]): string`
- **Failure handling:** N/A (pure formatting, no failures)
- **Empty state:** empty results array → "No checks configured" (human) / `[]` (JSON)
- **Validation:** N/A
- **Performance budget:** N/A
- **Access control:** N/A
- **Touches:** `src/formatters/human.ts`, `src/formatters/json.ts`, `src/cli.ts` (add --json flag), `src/index.ts` (wire output)

## Definition of done
- **Primary success test:** formatJson returns valid JSON
- **Failure test:** formatHuman with empty array returns "No checks"
- **Manual verification:** run `pnpm dev <url> --json`
- **Side-effect verification:** no files modified outside src/
- **Evidence artifact:** test output
