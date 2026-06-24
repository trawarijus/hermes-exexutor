import type { CheckResult, Config, PRInfo } from '../types.js';

/**
 * Check that the PR body exists and is at least 10 characters long.
 *
 * @returns PASS if body is non-null and length >= 10, FAIL otherwise.
 */
export function checkPRDescription(pr: PRInfo, _config: Config): CheckResult {
  if (pr.body === null) {
    return {
      name: 'PR Description',
      status: 'fail',
      message: 'No description provided',
    };
  }

  if (pr.body.length < 10) {
    return {
      name: 'PR Description',
      status: 'fail',
      message: `Description is too short (${pr.body.length} chars, minimum 10)`,
    };
  }

  return {
    name: 'PR Description',
    status: 'pass',
    message: `Description is ${pr.body.length} characters (min 10)`,
  };
}
