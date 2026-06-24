# Handoff: F03 — GitHub API client

## Status
COMPLETE

## Assertions covered
- AS-005: PASS — token from GH_TOKEN env var
- AS-006: PASS — fallback to GITHUB_TOKEN
- AS-007: PASS — getPRInfo returns full PRInfo shape
- AS-008: PASS — 404 handled (rejects with error)
- AS-009: PASS — 401 handled (rejects with error)
- Also: 403 rate limit handled, missing token error, URL parsing

## Files changed
- src/github.ts (NEW) — Octokit client factory, parsePRUrl(), getPRInfo()
- src/types.ts (MODIFIED) — added PRInfo, GitHubClient interfaces
- src/cli.ts (MODIFIED) — wired getPRInfo in action handler
- tests/github.test.ts (NEW) — 14 tests with mocked Octokit

## Commands run
- pnpm test (0) — 25 tests pass
- pnpm typecheck (0) — clean

## Decisions made
- Octokit singleton pattern with resetClient() for testability
- Token validation: ghp_, github_pat_, gho_, ghu_, glpat_ prefixes
- PR URL parsed with regex: /https?:\/\/github\.com\/(.+)\/(.+)\/pull\/(\d+)/
- Mock pattern: shared mutable state via vi.mock factory

## Blocker
none
