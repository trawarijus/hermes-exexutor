import type { CheckResult, Config, PRInfo } from '../types.js';

const DEFAULT_MAX_DIFF_LINES = 500;

/**
 * Check the total diff size of a PR against a configured limit.
 *
 * Uses PRInfo.totalDiffLines (computed from file additions + deletions).
 * Falls back to config.checks['max-diff-lines'] (default: 500).
 *
 * @returns PASS if totalDiffLines <= limit, FAIL if exceeds, WARNING if unavailable.
 */
export function checkDiffSize(pr: PRInfo, config: Config): CheckResult {
  const maxDiffLines = config.checks?.['max-diff-lines'] ?? DEFAULT_MAX_DIFF_LINES;

  if (pr.totalDiffLines === undefined || pr.totalDiffLines === null) {
    return {
      name: 'Diff Size',
      status: 'warning',
      message: 'No diff size data available',
    };
  }

  if (pr.totalDiffLines > maxDiffLines) {
    return {
      name: 'Diff Size',
      status: 'fail',
      message: `Diff too large: ${pr.totalDiffLines} lines (max: ${maxDiffLines})`,
    };
  }

  return {
    name: 'Diff Size',
    status: 'pass',
    message: `Diff size: ${pr.totalDiffLines} lines (limit: ${maxDiffLines})`,
  };
}
