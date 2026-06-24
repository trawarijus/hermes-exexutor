# Tech Decisions — PR Quality Checker

## Stack
- **Runtime:** Node.js 22 LTS <!-- verified: https://nodejs.org/en/about/previous-releases as of 2026-06-23 -->
- **Language:** TypeScript 5.x (strict mode)
- **Package manager:** pnpm <!-- verified: https://pnpm.io/installation as of 2026-06-23 -->

## Libraries used
- **CLI framework:** Commander.js ^15.0 <!-- verified: pnpm installed 15.0.0 as of 2026-06-23; npmjs shows 13.1.0 -->
- **GitHub API client:** Octokit (GitHub SDK) ^22.0 <!-- verified: https://github.com/octokit/octokit.js as of 2026-06-23 -->
- **Config parser:** js-yaml ^5.1 <!-- verified: https://www.npmjs.com/package/js-yaml as of 2026-06-23 -->
- **Testing:** Vitest ^4.1 <!-- verified: https://vitest.dev/guide/ as of 2026-06-23 -->
- **TypeScript:** ^6.0 <!-- verified: pnpm add output as of 2026-06-23 -->

## Libraries explicitly avoided
- axios (using Octokit which wraps fetch natively)
- jest (Vitest is faster and TS-native)

## File layout
```
pr-quality-checker/
├── .prcheck.yml.example
├── src/
│   ├── index.ts              # Entry point
│   ├── cli.ts                # Commander setup
│   ├── config.ts             # Config loader
│   ├── github.ts             # Octokit client + auth
│   ├── checks/
│   │   ├── registry.ts       # Check registration
│   │   ├── pr-description.ts
│   │   ├── pr-template.ts
│   │   ├── ci-status.ts
│   │   ├── unwanted-files.ts
│   │   ├── commit-messages.ts
│   │   ├── diff-size.ts
│   │   ├── test-coverage.ts
│   │   └── custom-rules.ts
│   ├── formatters/
│   │   ├── json.ts
│   │   └── human.ts
│   └── types.ts              # Shared types
├── tests/
│   ├── *.test.ts
│   └── fixtures/
├── package.json
├── tsconfig.json
├── pnpm-lock.yaml
└── README.md
```

## External services needed
- **GitHub API** (REST v3 via Octokit) — MCP not needed, SDK is sufficient
- No database, no external auth provider

## How to run the app
```bash
pnpm build
node dist/index.js <pr-url>
# or via tsx during development:
pnpm tsx src/index.ts <pr-url>
```

## How to run tests
```bash
pnpm test
```

## How to run linter
```bash
pnpm lint
```

## How to run type-check
```bash
pnpm typecheck
```

## Conventions
- Commit messages: Conventional Commits (`feat:`, `fix:`, `chore:`, etc.)
- Branch naming: `feat/<feature-name>`, `fix/<bug-name>`
- TS strict mode enabled
- 80%+ test coverage target
- ESLint + Prettier for code style
