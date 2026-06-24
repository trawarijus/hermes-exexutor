import type { PRInfo, Config, CheckResult, CIStatus } from '../types.js';

const POLL_INTERVAL_MS = 2000;
const POLL_TIMEOUT_MS = 30000;
const MAX_RETRIES = Math.floor(POLL_TIMEOUT_MS / POLL_INTERVAL_MS);

/**
 * Check CI status for a given PR.
 *
 * - No CI configured (state === null) → WARNING
 * - CI still pending and config.waitForCi === false → WARNING
 * - CI still pending and config.waitForCi === true → poll every 2s (max 30s)
 * - All checks passed → PASS
 * - Any check failed → FAIL
 *
 * @param pr - The PR info object containing ciStatus
 * @param config - Configuration object with waitForCi flag
 * @param refreshCI - Optional async function to re-fetch CI status (used for polling)
 * @returns A CheckResult
 */
export async function checkCI(
  pr: PRInfo,
  config: Config,
  refreshCI?: () => Promise<CIStatus>,
): Promise<CheckResult> {
  let ciStatus = pr.ciStatus;

  // No CI configured
  if (ciStatus.state === null) {
    return {
      name: 'CI Status Check',
      status: 'warning',
      message: 'No CI results available',
    };
  }

  // CI still pending — optionally poll
  if (ciStatus.state === 'pending') {
    if (!config.waitForCi || !refreshCI) {
      return {
        name: 'CI Status Check',
        status: 'warning',
        message: 'CI still pending',
      };
    }

    // Poll loop
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      await sleep(POLL_INTERVAL_MS);
      try {
        ciStatus = await refreshCI();
      } catch {
        // If refresh fails, continue polling
        continue;
      }

      if (ciStatus.state === 'success' || ciStatus.state === 'failure') {
        break;
      }
    }

    if (ciStatus.state === 'pending' || ciStatus.state === null) {
      return {
        name: 'CI Status Check',
        status: 'warning',
        message: 'CI check timed out',
      };
    }
  }

  // Evaluate final state
  if (ciStatus.state === 'success') {
    return {
      name: 'CI Status Check',
      status: 'pass',
      message: `All ${ciStatus.checks.length} CI check(s) passed`,
    };
  }

  if (ciStatus.state === 'failure') {
    const failedChecks = ciStatus.checks
      .filter((c) => c.status === 'failure' || c.conclusion === 'failure')
      .map((c) => c.name);

    return {
      name: 'CI Status Check',
      status: 'fail',
      message: `CI check(s) failed: ${failedChecks.join(', ') || 'some checks failed'}`,
    };
  }

  // Fallback (shouldn't reach here)
  return {
    name: 'CI Status Check',
    status: 'warning',
    message: `Unexpected CI state: ${ciStatus.state}`,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
