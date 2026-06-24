# F02: Config file loader (`.prcheck.yml`)

**Milestone:** M1 — Foundation
**Estimated worker time:** 15 minutes
**Depends on:** F01

## Draft scope
- Parse `.prcheck.yml` from current directory (js-yaml)
- Support `--config <path>` override flag
- Define Config interface in types.ts
- Graceful fallback: warning if no config found, use defaults
- Tests for: found config, missing config, custom path, invalid YAML

## Clarified implementation

- **Pattern:** single `src/config.ts` module, sync load (CLI tool)
- **Data shape:** `Config { checks?, unwantedFiles?, commitTypes?, prTemplate?, rules?, waitForCi? }`
- **State location:** in-memory, loaded once at startup
- **API contract:** `loadConfig(path?: string): Config` — CLI `--config`
- **Failure handling:** missing file → console.warn + return defaults; invalid YAML → console.error + exit 1
- **Empty state:** no config → built-in defaults (strict: false, max-diff-lines: 500)
- **Validation:** js-yaml parse; schema validation via manual checks
- **Performance budget:** not a constraint
- **Access control:** N/A
- **Touches:** `src/config.ts`, `src/types.ts` (add Config), `src/cli.ts` (add --config option)

## Definition of done
- **Primary success test:** `loadConfig()` with `.prcheck.yml.example` returns valid config
- **Failure test:** `loadConfig("/nonexistent")` returns defaults with warning
- **Manual verification:** run `pnpm dev --config .prcheck.yml.example <url>`
- **Side-effect verification:** no files modified outside src/
- **Evidence artifact:** test output + typecheck clean
