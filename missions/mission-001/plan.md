# Plan — PR Quality Checker

_Milestones: 4 | Features: 12 | Assertions: 40 (AS-001 through AS-102)_

## Milestone M1 — Foundation (core structure)

| ID | Feature | Time | Depends on | Status |
|----|---------|------|------------|--------|
| F01 | Project scaffold + CLI entry point | 15min | none | [COMPLETE] ✅ |
| F02 | Config file loader (`.prcheck.yml`) | 15min | F01 | [COMPLETE] ✅ |
| F03 | GitHub API client (Octokit) + auth | 30min | F01 | [COMPLETE] ✅ |
| F04 | JSON + human output formatter | 15min | F01 | [COMPLETE] ✅ |

## Milestone M2 — Core Checks

| ID | Feature | Time | Depends on | Status |
|----|---------|------|------------|--------|
| F05 | PR Description + Template check | 30min | F03, F02 | [CLARIFIED] 🔄 |
| F06 | CI Status check + --wait polling | 30min | F03 | [COMPLETE] ✅ |
| F07 | Unwanted Files check | 15min | F03, F02 | [COMPLETE] ✅ |
| F08 | Commit Message (Conventional Commits) check | 30min | F03 | [COMPLETE] ✅ |

## Milestone M3 — Advanced Checks

| ID | Feature | Time | Depends on | Status |
|----|---------|------|------------|--------|
| F09 | Diff Size check | 15min | F03, F02 | [COMPLETE] ✅ |
| F10 | Test Coverage check | 15min | F03, F02 | [COMPLETE] ✅ |
| F11 | Custom rules engine | 30min | F02, F04 | [COMPLETE] ✅ |

## Milestone M4 — Polish

| ID | Feature | Time | Depends on | Status |
|----|---------|------|------------|--------|
|| F12 | README, --help, --version, CI setup | 15min | F01-F11 | [COMPLETE] ✅ |
