# Validation Contract — PR Quality Checker

_Contract version: 1.0_
_Generated: 2026-06-23_

> **IMMUTABLE after APPROVED** — new requirements get new AS-NNN IDs, existing assertions are never edited or deleted.

## Core checks

AS-001: CLI accepts a PR URL as the first positional argument.
AS-002: CLI returns exit code 0 when all checks pass.
AS-003: CLI returns exit code 1 when any check fails.
AS-004: CLI outputs JSON when `--json` flag is provided.
AS-005: CLI respects `GH_TOKEN` environment variable for authentication.
AS-006: CLI returns a useful error message when `GH_TOKEN` is not set.
AS-007: CLI returns a useful error message when the PR URL is malformed.
AS-008: CLI returns a useful error message when the PR is not found (404).
AS-009: CLI returns a useful error message on rate limiting (429).

## Check: PR Description

AS-010: Check detects a PR with no description body.
AS-011: Check detects a PR with a description of fewer than 10 characters.
AS-012: Check passes a PR with a well-formed description (over 10 chars).

## Check: PR Template Compliance

AS-013: Check detects a PR that does not follow the configured template format.
AS-014: Check passes a PR whose body matches the configured template.
AS-015: Check reads template rules from `.prcheck.yml` config file.

## Check: CI Status

AS-020: Check detects a PR where CI is still running (pending).
AS-021: Check detects a PR where CI has failed.
AS-022: Check passes a PR where all CI checks are passing.
AS-023: `--wait` flag causes the tool to poll and wait for CI to complete before reporting.

## Check: Unwanted Files

AS-030: Check detects `.DS_Store` files in the PR diff.
AS-031: Check detects `node_modules/` directory references in the PR diff.
AS-032: Check detects `.env` files in the PR diff.
AS-033: Check detects debug log files (`*.log`, `debug.log`) in the PR diff.
AS-034: Check passes when no unwanted files are present in the diff.
AS-035: Unwanted file patterns are configurable in `.prcheck.yml`.

## Check: Commit Message Format

AS-040: Check detects a commit that does not follow Conventional Commits format.
AS-041: Check detects a commit message shorter than 5 characters.
AS-042: Check passes when all commit messages follow Conventional Commits.
AS-043: Conventional Commits types checked: `feat`, `fix`, `chore`, `docs`, `style`, `refactor`, `perf`, `test`, `ci`, `build`.

## Check: Test Coverage

AS-050: Check can read coverage summary from a specified file path.
AS-051: Check FAILs when coverage is below the configured threshold.
AS-052: Check PASSES when coverage meets or exceeds the threshold.
AS-053: Coverage threshold is configurable in `.prcheck.yml` (default: 80%).
AS-054: Check gracefully handles missing coverage file (WARNING, not FAIL).

## Check: Diff Size

AS-060: Check FAILs when PR diff exceeds configured max lines (default: 500).
AS-061: Check PASSES when PR diff is within the configured limit.
AS-062: Max diff size is configurable in `.prcheck.yml`.

## Check: PR Author (custom rules)

AS-070: Check evaluates custom rules defined in `.prcheck.yml` under a `rules` section.
AS-071: Custom rules can reference any PR field (author, labels, branch name, etc).
AS-072: Custom rules evaluation produces a PASS/FAIL per rule.

## Output

AS-080: Default output is a human-readable summary with per-check status.
AS-081: JSON output (`--json`) contains: `{ checks: CheckResult[], passed: boolean, totalChecks: number, passedChecks: number }`.
AS-082: Each CheckResult has: `name`, `status` (pass/fail/warning/error), `message`, `details` (optional).

## Configuration

AS-090: Config file path defaults to `.prcheck.yml` in the current directory.
AS-091: Config can be overridden with `--config <path>` flag.
AS-092: Config supports all check thresholds and custom rules.
AS-093: CLI prints a warning when no config file is found and proceeds with defaults.

## Misc

AS-100: CLI supports `--version` flag that prints the current version.
AS-101: CLI supports `--help` flag that prints usage information.
AS-102: CLI exits with code 0 for `--help` and `--version`.
