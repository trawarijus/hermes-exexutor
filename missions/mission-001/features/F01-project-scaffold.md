# F01: Project scaffold — CLI entry point + directory structure

**Milestone:** M1 — Foundation
**Estimated worker time:** 15 minutes
**Depends on:** none

## Assertion IDs covered
- AS-001: CLI accepts a PR URL as the first positional argument
- AS-100: CLI supports --version flag
- AS-101: CLI supports --help flag
- AS-102: CLI exits with code 0 for --help and --version

## Draft scope
- Create `src/index.ts` as entry point
- Create `src/cli.ts` with Commander.js setup
- Create `src/types.ts` with shared TypeScript types
- Create `tests/cli.test.ts` with basic tests
- Wire up `--help`, `--version`, and positional PR URL argument
- Ensure `pnpm dev <pr-url>` works

## Files (approximate)
- `src/index.ts`
- `src/cli.ts`
- `src/types.ts`
- `tests/cli.test.ts`

---

## Clarified implementation

- **Pattern:** single CLI file (`cli.ts`) + thin entry (`index.ts`)
- **Data shape:** PR URL as string, parsed via Commander positional arg
- **State location:** in-memory only (CLI tool, no persistent state)
- **API contract:** `pr-check <pr-url> [options]`; exit codes: 0=pass, 1=fail
- **Failure handling:** Commander handles --help/--version; invalid URL → console.error + exit 1
- **Empty state:** no PR URL → Commander shows usage
- **Validation:** PR URL validated with simple regex: `https?://github\.com/.+/.+/pull/\d+`
- **Performance budget:** not a constraint
- **Access control:** N/A for scaffold
- **Touches:** only new files

### Follow-up decisions
- Commander.js configured with `.name('pr-check').description('...').version(...)`
- TypeScript interfaces exported from `types.ts`
- Vitest tests use `describe`/`it` blocks

## Definition of done

- **Primary success test:** `pnpm dev --help` prints help text and exits 0
- **Failure test:** `pnpm dev` (no args) prints usage and exits 1
- **Manual verification:** run `pnpm dev --version` and see version string
- **Side-effect verification:** no files modified outside src/ and tests/
- **Evidence artifact:** test output showing all tests pass
