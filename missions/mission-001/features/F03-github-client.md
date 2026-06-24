# F03: GitHub API client (Octokit) + auth

**Milestone:** M1 — Foundation
**Estimated worker time:** 30 minutes
**Depends on:** F01

## Draft scope
- Initialize Octokit with `GH_TOKEN` env var (or `GITHUB_TOKEN`)
- Fetch PR metadata from URL (parse owner/repo/number from URL)
- Return PR data: title, body, files changed, commits, CI status, author
- Error handling: 404 → console.error, 401 → bad token, rate limit → retry
- Tests with mocked Octokit (vitest.mock)

## Clarified implementation

- **Pattern:** `src/github.ts` module, Octokit singleton, `createGitHubClient(token?: string)`
- **Data shape:** `PRInfo { owner, repo, number, title, body, author, files, commitMessages, ciStatus }`
- **State location:** in-memory, Octokit instance created once
- **API contract:** `createClient(token?) → GitHubClient` then `client.getPRInfo(url) → PRInfo`
- **Failure handling:** 401 → console.error("Invalid/expired GitHub token"); 404 → console.error("PR not found"); rate limit → retry with delay
- **Empty state:** N/A (PR must exist or error)
- **Validation:** token format validated (starts with ghp_ or github_pat_)
- **Performance budget:** respect GitHub API rate limits
- **Access control:** token-based, scoped to repo
- **Touches:** `src/github.ts`, `src/types.ts` (add PRInfo, GitHubClient), `src/cli.ts` (wire to PR URL)

## Definition of done
- **Primary success test:** mock Octokit returns PR data, parsed correctly
- **Failure test:** mock Octokit throws 404 → graceful error message
- **Manual verification:** can't test without real token (skip for CI)
- **Side-effect verification:** no files modified outside src/
- **Evidence artifact:** test output showing mock tests pass
