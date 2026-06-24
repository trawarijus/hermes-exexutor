import type { CheckResult, Config, PRInfo } from '../types.js';

/**
 * Check that the PR body matches the configured prTemplate regex.
 *
 * - If no prTemplate is configured in the config, returns PASS with an info message.
 * - If the regex is invalid, the check is skipped with a warning status.
 * - Otherwise FAIL if body doesn't match, PASS if it does.
 */
export function checkPRTemplate(pr: PRInfo, config: Config): CheckResult {
  const pattern = config.prTemplate;

  if (!pattern) {
    return {
      name: 'PR Template',
      status: 'pass',
      message: 'No PR template configured — check skipped',
    };
  }

  let regex: RegExp;
  try {
    regex = new RegExp(pattern);
  } catch {
    return {
      name: 'PR Template',
      status: 'warning',
      message: `Invalid PR template regex pattern — check skipped`,
      details: pattern,
    };
  }

  const body = pr.body ?? '';

  if (!regex.test(body)) {
    return {
      name: 'PR Template',
      status: 'fail',
      message: 'PR body does not match the required template',
      details: `Expected pattern: ${pattern}`,
    };
  }

  return {
    name: 'PR Template',
    status: 'pass',
    message: 'PR body matches the required template',
  };
}
